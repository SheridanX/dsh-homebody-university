import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { deflateRawSync } from 'node:zlib'
import { testing } from '../index.js'

const { LearningStore, extractBook, chapterize, stripHtml, isPrivateHostname } = testing

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function zip(files) {
  const locals = []
  const centrals = []
  let offset = 0
  for (const [name, text] of Object.entries(files)) {
    const data = Buffer.from(text, 'utf8')
    const compressed = deflateRawSync(data)
    const nameBuffer = Buffer.from(name, 'utf8')
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0, 6)
    local.writeUInt16LE(8, 8)
    local.writeUInt32LE(crc32(data), 14)
    local.writeUInt32LE(compressed.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(nameBuffer.length, 26)
    local.writeUInt16LE(0, 28)
    locals.push(local, nameBuffer, compressed)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0, 8)
    central.writeUInt16LE(8, 10)
    central.writeUInt32LE(crc32(data), 16)
    central.writeUInt32LE(compressed.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(nameBuffer.length, 28)
    central.writeUInt16LE(0, 30)
    central.writeUInt16LE(0, 32)
    central.writeUInt16LE(0, 34)
    central.writeUInt16LE(0, 36)
    central.writeUInt32LE(0, 38)
    central.writeUInt32LE(offset, 42)
    centrals.push(central, nameBuffer)
    offset += local.length + nameBuffer.length + compressed.length
  }
  const directory = Buffer.concat(centrals)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(0, 4)
  eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(centrals.length / 2, 8)
  eocd.writeUInt16LE(centrals.length / 2, 10)
  eocd.writeUInt32LE(directory.length, 12)
  eocd.writeUInt32LE(offset, 16)
  eocd.writeUInt16LE(0, 20)
  return Buffer.concat([...locals, directory, eocd])
}

test('docx text extraction reads document.xml', () => {
  const buffer = zip({
    '[Content_Types].xml': '<?xml version="1.0"?><Types/>',
    'word/document.xml': '<w:document><w:body><w:p><w:r><w:t>第一章 开始</w:t></w:r></w:p><w:p><w:r><w:t>这是正文，包含一个概念。</w:t></w:r></w:p></w:body></w:document>',
  })
  const extracted = extractBook('sample.docx', buffer)
  assert.equal(extracted.format, 'docx')
  assert.match(extracted.text, /第一章 开始/)
  assert.match(extracted.text, /这是正文/)
  const chapters = chapterize(extracted.text)
  assert.ok(chapters.length >= 1)
})

test('html stripping keeps readable text and drops scripts', () => {
  const value = stripHtml('<html><script>alert(1)</script><style>p{}</style><h1>标题</h1><p>正文 &amp; 说明</p></html>')
  assert.match(value, /标题/)
  assert.match(value, /正文 & 说明/)
  assert.ok(!value.includes('alert'))
})

test('private hosts are rejected', () => {
  assert.equal(isPrivateHostname('127.0.0.1'), true)
  assert.equal(isPrivateHostname('192.168.1.2'), true)
  assert.equal(isPrivateHostname('example.com'), false)
})

test('store persists state, books, export and import', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'homebody-test-'))
  try {
    const store = new LearningStore(dir)
    await store.init()
    const state = { version: 1, students: [{ id: 's1', name: '测试', profile: {}, stats: {} }], courses: [], lessons: [], attempts: [], events: [] }
    await store.writeState(state)
    const read = await store.readState()
    assert.equal(read.state.students[0].name, '测试')
    const summary = await store.saveBook({ id: 'b1', title: '一本测试书', text: '正文'.repeat(50), createdAt: new Date().toISOString(), chapters: [{ title: '一', chars: 10, excerpt: '正文' }] })
    assert.equal(summary.id, 'b1')
    assert.equal((await store.listBooks()).length, 1)
    assert.equal((await store.getBook('b1')).title, '一本测试书')
    const exported = await store.exportAll()
    assert.equal(exported.product, 'dsh-homebody-university')
    assert.equal(exported.books.length, 1)
    await store.deleteBook('b1')
    assert.equal((await store.listBooks()).length, 0)
    await store.importAll(exported)
    assert.equal((await store.listBooks()).length, 1)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('host HTTP face serves health, state and books', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'homebody-http-'))
  process.env.DSH_HOMEBODY_UNIVERSITY_DIR = dir
  try {
    let handler
    const ctx = {
      effect(fn) { fn(); return () => {} },
      webServer: { register(route) { handler = route.handler; return () => {} } },
    }
    const { apply } = await import('../index.js')
    apply(ctx)
    assert.ok(handler)
    const call = async (method, url, body) => {
      const payload = body === undefined ? '' : JSON.stringify(body)
      const req = {
        method,
        url,
        headers: { 'content-length': String(Buffer.byteLength(payload)), 'content-type': 'application/json' },
        async *[Symbol.asyncIterator]() { if (payload) yield Buffer.from(payload) },
      }
      const response = { status: 0, headers: {}, body: '', headersSent: false, writeHead(status, headers) { this.status = status; this.headers = headers; this.headersSent = true }, end(chunk) { this.body += chunk || '' }, destroy() {} }
      await handler(req, response)
      return { status: response.status, body: response.body ? JSON.parse(response.body) : null }
    }
    const health = await call('GET', '/homebody-university/api/health')
    assert.equal(health.status, 200)
    assert.equal(health.body.ok, true)
    const state = { version: 1, students: [], courses: [], lessons: [], attempts: [], events: [] }
    const put = await call('PUT', '/homebody-university/api/state', { state })
    assert.equal(put.body.ok, true)
    const read = await call('GET', '/homebody-university/api/state')
    assert.deepEqual(read.body.state, state)
  } finally {
    delete process.env.DSH_HOMEBODY_UNIVERSITY_DIR
    await rm(dir, { recursive: true, force: true })
  }
})
