/**
 * Host half of the Homebody University bundle.
 *
 * It owns the durable study database on the local machine, a small HTTP face
 * for the browser page, and two helpers that need the Host: web syllabus
 * discovery and book text extraction. The browser half never writes the DSH
 * profile; it only talks to this service.
 */
import { promises as fs, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'
import { inflateRawSync } from 'node:zlib'
import { lookup } from 'node:dns/promises'
import { fileURLToPath } from 'node:url'
import { TtsService } from './tts.js'
import { createLlm, LlmUnavailableError } from './src/host/llm.js'
import { createTutorService, fallbackScene } from './src/host/tutor.js'
import { createAssessmentService, AssessmentError, publicItem, publicSession } from './src/host/assessment.js'

export const inject = ['webServer']

export const ROUTE_PREFIX = '/homebody-university/api'
const MAX_JSON_BYTES = 12 * 1024 * 1024
const MAX_BOOK_BYTES = 24 * 1024 * 1024
const MAX_FETCH_BYTES = 1_500_000
const PUBLIC_USER_AGENT = 'Homebody-University/2.0 (+local DSH plugin)'
const PLUGIN_DIR = path.dirname(fileURLToPath(import.meta.url))
const API_VERSION = 1
const STARTED_AT = new Date().toISOString()
/**
 * Capture the version when this Host process boots. Reading package.json on
 * every request made an un-restarted old Host claim the newly installed
 * version, which hid the real cause of missing routes. A process can only
 * run the code it loaded at startup.
 */
const LOADED_VERSION = (() => {
  try { return JSON.parse(readFileSync(path.join(PLUGIN_DIR, 'package.json'), 'utf8')).version || 'unknown' }
  catch { return 'unknown' }
})()
function pluginVersion() { return LOADED_VERSION }

/** Resolve the durable database directory without touching the DSH profile. */
function databaseRoot() {
  const explicit = process.env.DSH_HOMEBODY_UNIVERSITY_DIR
  if (explicit && explicit.trim()) return path.resolve(explicit)
  const home = process.env.DSH_HOME || path.join(homedir(), '.dsh')
  return path.join(home, 'homebody-university')
}

function text(value) {
  return typeof value === 'string' ? value : ''
}

function jsonResponse(res, status, value) {
  const body = JSON.stringify(value)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

function audioResponse(res, body) {
  res.writeHead(200, {
    'content-type': 'audio/wav',
    'cache-control': 'public, max-age=3600',
    'content-length': body.length,
    'x-content-type-options': 'nosniff',
  })
  res.end(body)
}

function attachmentResponse(res, filename, value) {
  const body = JSON.stringify(value, null, 2)
  res.writeHead(200, {
    'content-type': 'application/json; charset=utf-8',
    'content-disposition': 'attachment; filename="' + filename + '"',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

async function readBody(req, limit = MAX_JSON_BYTES) {
  const length = Number(req.headers['content-length'] || 0)
  if (Number.isFinite(length) && length > limit) throw new Error('请求内容过大')
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > limit) throw new Error('请求内容过大')
    chunks.push(chunk)
  }
  if (total === 0) return null
  return Buffer.concat(chunks).toString('utf8')
}

async function readJson(req, limit = MAX_JSON_BYTES) {
  const raw = await readBody(req, limit)
  if (raw === null) return null
  try { return JSON.parse(raw) } catch { throw new Error('请求内容不是合法 JSON') }
}

/* ------------------------------------------------------------------ */
/* Server-sent events                                                  */
/* ------------------------------------------------------------------ */

function sseOpen(res) {
  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache, no-store, must-revalidate',
    connection: 'keep-alive',
    'x-accel-buffering': 'no',
    'x-content-type-options': 'nosniff',
  })
  if (typeof res.flushHeaders === 'function') res.flushHeaders()
  res.write(': open\n\n')
}

function sseSend(res, event, data) {
  if (res.writableEnded || res.destroyed) return
  try {
    res.write('event: ' + event + '\ndata: ' + JSON.stringify(data) + '\n\n')
  } catch { /* the peer went away mid-stream */ }
}

function sseEnd(res) {
  if (!res.writableEnded && !res.destroyed) {
    try { res.end() } catch { /* already closed */ }
  }
}

function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}

function statusOf(error) {
  if (error instanceof AssessmentError) return error.status || 400
  if (error instanceof LlmUnavailableError) return 503
  return 400
}

class LearningStore {
  constructor(root) {
    this.root = root
    this.stateFile = path.join(root, 'state.json')
    this.booksDir = path.join(root, 'books')
    this.assessmentsDir = path.join(root, 'assessments')
    this.queue = Promise.resolve()
  }

  async init() {
    await fs.mkdir(this.booksDir, { recursive: true })
    await fs.mkdir(this.assessmentsDir, { recursive: true })
  }

  enqueue(work) {
    const run = this.queue.then(work, work)
    this.queue = run.catch(() => undefined)
    return run
  }

  async readState() {
    try {
      const raw = await fs.readFile(this.stateFile, 'utf8')
      const parsed = JSON.parse(raw)
      return { state: parsed.state ?? null, updatedAt: parsed.updatedAt ?? null }
    } catch (error) {
      if (error && error.code === 'ENOENT') return { state: null, updatedAt: null }
      throw error
    }
  }

  async writeState(state) {
    return this.enqueue(async () => {
      await fs.mkdir(this.root, { recursive: true })
      const payload = JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), state })
      const temporary = this.stateFile + '.tmp-' + process.pid + '-' + Date.now()
      await fs.writeFile(temporary, payload, 'utf8')
      await fs.rename(temporary, this.stateFile)
      return payload.length
    })
  }

  bookPath(id) {
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw new Error('书籍编号不合法')
    return path.join(this.booksDir, id + '.json')
  }

  async listBooks() {
    let names = []
    try { names = await fs.readdir(this.booksDir) } catch (error) { if (error.code !== 'ENOENT') throw error }
    const books = []
    for (const name of names) {
      if (!name.endsWith('.json')) continue
      try {
        const parsed = JSON.parse(await fs.readFile(path.join(this.booksDir, name), 'utf8'))
        books.push(summarizeBook(parsed))
      } catch { /* skip a damaged record rather than taking the library down */ }
    }
    books.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    return books
  }

  async getBook(id) {
    const raw = await fs.readFile(this.bookPath(id), 'utf8')
    return JSON.parse(raw)
  }

  async saveBook(book) {
    if (book === null || typeof book !== 'object') throw new Error('书籍数据不合法')
    const id = text(book.id)
    this.bookPath(id)
    if (!text(book.text)) throw new Error('书籍正文为空')
    if (Buffer.byteLength(book.text) > MAX_BOOK_BYTES) throw new Error('书籍正文超过 24MB 限制')
    return this.enqueue(async () => {
      await fs.mkdir(this.booksDir, { recursive: true })
      const target = this.bookPath(id)
      const record = {
        id,
        title: text(book.title) || '未命名书籍',
        author: text(book.author),
        format: text(book.format) || 'text',
        subject: text(book.subject),
        createdAt: text(book.createdAt) || new Date().toISOString(),
        text: book.text,
        chapters: Array.isArray(book.chapters) ? book.chapters : [],
      }
      const temporary = target + '.tmp-' + process.pid + '-' + Date.now()
      await fs.writeFile(temporary, JSON.stringify(record), 'utf8')
      await fs.rename(temporary, target)
      return summarizeBook(record)
    })
  }

  async deleteBook(id) {
    try { await fs.unlink(this.bookPath(id)); return true } catch (error) {
      if (error.code === 'ENOENT') return false
      throw error
    }
  }

  assessmentPath(id) {
    if (!/^asm_[a-zA-Z0-9]{4,40}$/.test(String(id || ''))) throw new Error('测评编号不合法')
    return path.join(this.assessmentsDir, id + '.json')
  }

  async readAssessment(id) {
    try {
      return JSON.parse(await fs.readFile(this.assessmentPath(id), 'utf8'))
    } catch (error) {
      if (error && error.code === 'ENOENT') return null
      throw error
    }
  }

  async saveAssessment(session) {
    if (!session || typeof session !== 'object') throw new Error('测评数据不合法')
    const target = this.assessmentPath(session.id)
    return this.enqueue(async () => {
      await fs.mkdir(this.assessmentsDir, { recursive: true })
      const temporary = target + '.tmp-' + process.pid + '-' + Date.now()
      await fs.writeFile(temporary, JSON.stringify(session), 'utf8')
      await fs.rename(temporary, target)
      await this.pruneAssessments(40)
      return Buffer.byteLength(JSON.stringify(session))
    })
  }

  async pruneAssessments(keep = 40) {
    let names = []
    try { names = await fs.readdir(this.assessmentsDir) } catch (error) { if (error.code !== 'ENOENT') return }
    const files = names.filter(name => name.endsWith('.json'))
    if (files.length <= keep) return
    const stamped = []
    for (const name of files) {
      const full = path.join(this.assessmentsDir, name)
      try { stamped.push({ full, at: (await fs.stat(full)).mtimeMs }) } catch { /* ignore */ }
    }
    stamped.sort((a, b) => b.at - a.at)
    for (const entry of stamped.slice(keep)) await fs.unlink(entry.full).catch(() => undefined)
  }

  async exportAll() {
    const { state, updatedAt } = await this.readState()
    const books = []
    let names = []
    try { names = await fs.readdir(this.booksDir) } catch (error) { if (error.code !== 'ENOENT') throw error }
    for (const name of names) {
      if (!name.endsWith('.json')) continue
      try { books.push(JSON.parse(await fs.readFile(path.join(this.booksDir, name), 'utf8'))) } catch { /* ignore */ }
    }
    return {
      product: 'dsh-homebody-university',
      version: 1,
      exportedAt: new Date().toISOString(),
      updatedAt,
      state,
      books,
    }
  }

  async importAll(data) {
    if (data === null || typeof data !== 'object') throw new Error('备份数据不合法')
    if (data.product !== undefined && data.product !== 'dsh-homebody-university') throw new Error('这不是家里蹲大学的备份文件')
    if (!('state' in data)) throw new Error('备份缺少学习数据')
    const books = Array.isArray(data.books) ? data.books : []
    return this.enqueue(async () => {
      await this.init()
      if (data.state !== null && typeof data.state === 'object') {
        const payload = JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), state: data.state })
        const temporary = this.stateFile + '.tmp-' + process.pid + '-' + Date.now()
        await fs.writeFile(temporary, payload, 'utf8')
        await fs.rename(temporary, this.stateFile)
      }
      const existing = await fs.readdir(this.booksDir).catch(() => [])
      for (const name of existing) {
        if (name.endsWith('.json')) await fs.unlink(path.join(this.booksDir, name)).catch(() => undefined)
      }
      for (const book of books) {
        if (book && typeof book.id === 'string' && typeof book.text === 'string') {
          await fs.writeFile(this.bookPath(book.id), JSON.stringify(book), 'utf8')
        }
      }
      return { books: books.length }
    })
  }
}

function summarizeBook(book) {
  return {
    id: book.id,
    title: book.title,
    author: book.author || '',
    format: book.format || 'text',
    subject: book.subject || '',
    createdAt: book.createdAt,
    chars: typeof book.text === 'string' ? book.text.length : 0,
    chapters: Array.isArray(book.chapters) ? book.chapters : [],
  }
}

/* ------------------------------------------------------------------ */
/* Book extraction                                                     */
/* ------------------------------------------------------------------ */

function decodeEntities(value) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number(number)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
}

function stripHtml(value) {
  return decodeEntities(value
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|section|article|h[1-6]|li|tr|blockquote)>/gi, '\n')
    .replace(/<[^>]+>/g, ' '))
    .replace(/\r/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function readZip(buffer) {
  let end = -1
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) { end = i; break }
  }
  if (end < 0) throw new Error('无法读取压缩包目录')
  const count = buffer.readUInt16LE(end + 10)
  const directoryOffset = buffer.readUInt32LE(end + 16)
  const entries = new Map()
  let cursor = directoryOffset
  let total = 0
  for (let index = 0; index < count; index++) {
    if (buffer.readUInt32LE(cursor) !== 0x02014b50) break
    const method = buffer.readUInt16LE(cursor + 10)
    const compressedSize = buffer.readUInt32LE(cursor + 20)
    const uncompressedSize = buffer.readUInt32LE(cursor + 24)
    const nameLength = buffer.readUInt16LE(cursor + 28)
    const extraLength = buffer.readUInt16LE(cursor + 30)
    const commentLength = buffer.readUInt16LE(cursor + 32)
    const localOffset = buffer.readUInt32LE(cursor + 42)
    const name = buffer.subarray(cursor + 46, cursor + 46 + nameLength).toString('utf8')
    total += uncompressedSize
    if (total > 80 * 1024 * 1024) throw new Error('书籍解压后超过 80MB 限制')
    const localNameLength = buffer.readUInt16LE(localOffset + 26)
    const localExtraLength = buffer.readUInt16LE(localOffset + 28)
    const dataStart = localOffset + 30 + localNameLength + localExtraLength
    const compressed = buffer.subarray(dataStart, dataStart + compressedSize)
    let data
    if (method === 0) data = compressed
    else if (method === 8) data = inflateRawSync(compressed)
    else continue
    entries.set(name.replace(/\\/g, '/'), data)
    cursor += 46 + nameLength + extraLength + commentLength
  }
  return entries
}

function docxText(buffer) {
  const entries = readZip(buffer)
  const document = entries.get('word/document.xml')
  if (!document) throw new Error('这个 DOCX 不包含正文文档')
  const xml = document.toString('utf8')
    .replace(/<w:tab\/>/g, '\t')
    .replace(/<w:br\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n\n')
  return stripHtml(xml)
}

function epubText(buffer) {
  const entries = readZip(buffer)
  const container = entries.get('META-INF/container.xml')?.toString('utf8') || ''
  const rootMatch = container.match(/full-path\s*=\s*"([^"]+)"/i)
  let opfPath = rootMatch?.[1]
  if (!opfPath) opfPath = [...entries.keys()].find(name => name.toLowerCase().endsWith('.opf'))
  if (!opfPath) throw new Error('这个 EPUB 不包含 OPF 目录')
  const base = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : ''
  const opf = entries.get(opfPath)?.toString('utf8') || ''
  const manifest = new Map()
  for (const match of opf.matchAll(/<item\b[^>]*>/gi)) {
    const tag = match[0]
    const id = tag.match(/\bid\s*=\s*"([^"]+)"/i)?.[1]
    const href = tag.match(/\bhref\s*=\s*"([^"]+)"/i)?.[1]
    if (id && href) manifest.set(id, decodeEntities(href))
  }
  const spine = []
  for (const match of opf.matchAll(/<itemref\b[^>]*\bidref\s*=\s*"([^"]+)"/gi)) {
    const href = manifest.get(match[1])
    if (href) spine.push(base + href)
  }
  const parts = []
  for (const href of spine.slice(0, 120)) {
    const data = entries.get(decodeURIComponent(href)) || entries.get(href)
    if (!data) continue
    const piece = stripHtml(data.toString('utf8'))
    if (piece) parts.push(piece)
    if (parts.join('\n\n').length > 2_000_000) break
  }
  if (parts.length === 0) throw new Error('这个 EPUB 没有可读取的章节')
  return parts.join('\n\n')
}

function plainText(buffer, filename) {
  const lower = filename.toLowerCase()
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return stripHtml(buffer.toString('utf8'))
  return buffer.toString('utf8').replace(/\r\n/g, '\n').replace(/^\uFEFF/, '').trim()
}

function extractBook(filename, buffer) {
  const lower = filename.toLowerCase()
  if (lower.endsWith('.pdf')) {
    throw new Error('PDF 需要版式解析，当前版本尚未内置 PDF 文本提取。请上传 TXT、MD、DOCX 或 EPUB，或把 PDF 正文粘贴为文本。')
  }
  if (lower.endsWith('.docx')) return { text: docxText(buffer), format: 'docx' }
  if (lower.endsWith('.epub')) return { text: epubText(buffer), format: 'epub' }
  if (/\.(txt|md|markdown|csv|json|html?|xml)$/i.test(lower)) return { text: plainText(buffer, filename), format: 'text' }
  if (buffer.subarray(0, 2).toString('utf8') === 'PK') return { text: docxText(buffer), format: 'docx' }
  return { text: plainText(buffer, filename), format: 'text' }
}

function chapterize(value) {
  const lines = value.split(/\n+/).map(line => line.trim()).filter(Boolean)
  const chapters = []
  let current = { title: '开篇', body: [] }
  const heading = /^(第[一二三四五六七八九十百千0-9]+[章节篇卷]|chapter\s+\d+|chapter\s+[ivxlcdm]+|\d{1,2}[\.、]\s*\S+|#{1,3}\s+\S+)/i
  for (const line of lines) {
    if (line.length <= 80 && heading.test(line)) {
      if (current.body.join('').length > 20) chapters.push(current)
      current = { title: line.replace(/^#{1,3}\s*/, '').slice(0, 60), body: [] }
    } else {
      current.body.push(line)
    }
  }
  if (current.body.join('').length > 20) chapters.push(current)
  if (chapters.length === 0) {
    const paragraphs = lines
    let chunk = []
    for (const paragraph of paragraphs) {
      chunk.push(paragraph)
      if (chunk.join('\n').length > 2600) {
        chapters.push({ title: '阅读单元 ' + (chapters.length + 1), body: chunk })
        chunk = []
      }
    }
    if (chunk.length) chapters.push({ title: '阅读单元 ' + (chapters.length + 1), body: chunk })
  }
  return chapters.slice(0, 24).map(chapter => ({
    title: chapter.title,
    chars: chapter.body.join('\n').length,
    excerpt: chapter.body.join('\n').slice(0, 240),
  }))
}

/* ------------------------------------------------------------------ */
/* Web syllabus and URL reading                                        */
/* ------------------------------------------------------------------ */

const SUBJECT_QUERIES = {
  english: '英语 语法 口语 学习 方法',
  math: '数学 代数 函数 几何',
  programming: '程序设计 Python 编程 入门',
  physics: '物理学 力学 电磁学',
  chemistry: '化学 反应 元素',
  chinese: '语文 阅读 写作',
  biology: '生物学 细胞 遗传',
  history: '历史 中国古代史 世界史',
  geography: '地理 自然地理 人文地理',
}

async function fetchWithLimit(url, limit = MAX_FETCH_BYTES, web) {
  // The DSH web service routes through the deployment proxy and system
  // resolver; a raw fetch from the Electron Node process can hang in a
  // proxied environment, which is why outline retrieval always failed.
  if (web && typeof web.fetch === 'function') {
    const result = await web.fetch({ url })
    if (result.statusCode < 200 || result.statusCode >= 300) throw new Error('网页返回 HTTP ' + result.statusCode)
    return { url: result.url || url, text: result.body?.content || '' }
  }
  const response = await fetch(url, {
    headers: { 'user-agent': PUBLIC_USER_AGENT, accept: 'text/html,application/json,text/plain;q=0.9,*/*;q=0.5' },
    redirect: 'manual',
    signal: AbortSignal.timeout(15_000),
  })
  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get('location')
    if (!location) throw new Error('网页返回了空重定向')
    return { redirect: new URL(location, url).href }
  }
  if (!response.ok) throw new Error('网页返回 HTTP ' + response.status)
  const declared = Number(response.headers.get('content-length') || 0)
  if (declared > limit) throw new Error('网页内容超过读取上限')
  const reader = response.body?.getReader()
  if (!reader) return { url, text: '' }
  const chunks = []
  let total = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > limit) { await reader.cancel().catch(() => undefined); throw new Error('网页内容超过读取上限') }
    chunks.push(Buffer.from(value))
  }
  return { url, text: Buffer.concat(chunks).toString('utf8') }
}

function isPrivateHostname(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return true
  if (host === '::1' || host === '0.0.0.0' || host.startsWith('::ffff:')) return true
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host)) return true
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return true
  if (/^169\.254\./.test(host) || /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(host)) return true
  if (host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80')) return true
  return false
}

async function assertPublicUrl(value) {
  let parsed
  try { parsed = new URL(value) } catch { throw new Error('链接格式不正确') }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('只支持 http/https 链接')
  if (isPrivateHostname(parsed.hostname)) throw new Error('出于安全考虑，不能读取本机或内网地址')
  const addresses = await lookup(parsed.hostname, { all: true }).catch(() => [])
  for (const item of addresses) {
    if (isPrivateHostname(item.address)) throw new Error('这个域名指向内网地址，已阻止读取')
  }
  return parsed
}

async function fetchPublicText(url, web, depth = 0) {
  await assertPublicUrl(url)
  if (depth > 3) throw new Error('重定向次数过多')
  const result = await fetchWithLimit(url, MAX_FETCH_BYTES, web)
  if (result.redirect) return fetchPublicText(result.redirect, web, depth + 1)
  return { url: result.url || url, text: stripHtml(result.text) }
}

function wikiSections(extract) {
  const sections = []
  const lines = String(extract).split('\n')
  let current = { title: '概述', lines: [] }
  for (const line of lines) {
    const match = line.match(/^={2,4}\s*(.+?)\s*={2,4}$/)
    if (match) {
      if (current.lines.join('').trim()) sections.push({ title: current.title, text: current.lines.join('\n').trim().slice(0, 1200) })
      current = { title: match[1], lines: [] }
    } else current.lines.push(line)
  }
  if (current.lines.join('').trim()) sections.push({ title: current.title, text: current.lines.join('\n').trim().slice(0, 1200) })
  return sections.slice(0, 6)
}


/**
 * Search-backed outline discovery. The deployment's web service routes through
 * its configured provider, so this works where a raw Electron fetch cannot.
 * Search snippets are enough to build a reference outline and avoid a fetch
 * that may be blocked or slow.
 */
async function searchSyllabus(subject, level, goal, web) {
  if (!web || typeof web.search !== 'function') return []
  const base = SUBJECT_QUERIES[subject] || subject
  const query = [base, level, goal, '学习大纲 课程大纲'].filter(Boolean).join(' ')
  for (const request of [
    { query, maxResults: 6, llmProvider: 'deepseek-account' },
    { query, maxResults: 6 },
  ]) {
    try {
      const result = await web.search(request)
      const sources = Array.isArray(result?.sources) ? result.sources : []
      if (sources.length === 0) continue
      return sources.filter(source => source && source.url).map(source => ({
        title: source.title || source.url,
        url: source.url,
        language: 'web',
        extract: String(source.summary || source.snippet || result.answer || '').slice(0, 3000),
        sections: [],
        source: 'search',
      }))
    } catch { /* try the next route, then the Wikipedia fallback */ }
  }
  return []
}

async function wikipediaSyllabus(subject, level, goal, web) {
  const queries = [
    [SUBJECT_QUERIES[subject] || subject, goal].filter(Boolean).join(' '),
    SUBJECT_QUERIES[subject] || subject,
  ]
  for (const language of ['zh', 'en']) {
    for (const query of queries) {
      const endpoint = new URL('https://' + language + '.wikipedia.org/w/api.php')
      endpoint.searchParams.set('action', 'query')
      endpoint.searchParams.set('format', 'json')
      endpoint.searchParams.set('prop', 'extracts')
      endpoint.searchParams.set('explaintext', '1')
      endpoint.searchParams.set('exintro', '0')
      endpoint.searchParams.set('redirects', '1')
      endpoint.searchParams.set('generator', 'search')
      endpoint.searchParams.set('gsrsearch', query)
      endpoint.searchParams.set('gsrlimit', '3')
      endpoint.searchParams.set('origin', '*')
      let data
      try {
        const fetched = await fetchWithLimit(endpoint.href, MAX_FETCH_BYTES, web)
        if (fetched.redirect) continue
        data = JSON.parse(fetched.text)
      } catch { continue }
      const pages = Object.values(data?.query?.pages || {})
        .filter(page => page && page.extract)
        .sort((a, b) => (a.index || 99) - (b.index || 99))
      if (pages.length === 0) continue
      return pages.map(page => ({
        title: page.title,
        url: 'https://' + language + '.wikipedia.org/wiki/' + encodeURIComponent(page.title.replace(/ /g, '_')),
        language,
        extract: String(page.extract).slice(0, 5000),
        sections: wikiSections(page.extract),
      }))
    }
  }
  return []
}

const CURATED_RESOURCES = {
  english: [
    { title: 'British Council · English levels', url: 'https://www.britishcouncil.org/english/levels' },
    { title: 'Cambridge English · CEFR', url: 'https://www.cambridgeenglish.org/exams-and-tests/cefr/' },
  ],
  math: [{ title: 'Khan Academy · Math', url: 'https://www.khanacademy.org/math' }],
  programming: [{ title: 'Python Tutorial', url: 'https://docs.python.org/3/tutorial/' }],
  physics: [{ title: 'Khan Academy · Physics', url: 'https://www.khanacademy.org/science/physics' }],
  chemistry: [{ title: 'Khan Academy · Chemistry', url: 'https://www.khanacademy.org/science/chemistry' }],
  chinese: [{ title: '中国大学 MOOC · 文学', url: 'https://www.icourse163.org/' }],
  biology: [{ title: 'Khan Academy · Biology', url: 'https://www.khanacademy.org/science/biology' }],
  history: [{ title: 'Khan Academy · World history', url: 'https://www.khanacademy.org/humanities/world-history' }],
  geography: [{ title: 'Khan Academy · Geography', url: 'https://www.khanacademy.org/humanities/geography' }],
}

/* ------------------------------------------------------------------ */
/* HTTP face                                                           */
/* ------------------------------------------------------------------ */

function routeOf(pathname) {
  if (!pathname.startsWith(ROUTE_PREFIX)) return null
  return pathname.slice(ROUTE_PREFIX.length) || '/'
}

function requireAssessment(deps) {
  if (!deps || !deps.assessment) {
    const error = new Error('AI 测评服务没有启用：请确认插件在当前 DSH 中完整加载')
    error.status = 503
    throw error
  }
  return deps.assessment
}

/* ------------------------------------------------------------------ */
/* Lesson tutor                                                        */
/* ------------------------------------------------------------------ */

const TUTOR_SYSTEM = [
  '你是「家里蹲大学」的课程导师，面对一位正在自学的中文母语学生。你正在和这位学生一对一聊天，陪他把这一课真正搞懂，而不是丢给他一份答案。',
  '规则：',
  '- 先接住学生的话：他哪里卡住、怎么想的。可以用一句“我猜你是卡在……”开头，再给直觉、例子或步骤。',
  '- 以给定的大纲、本课知识点和网络资料为依据；资料里没有的事实不要编造，不确定就直说。可以引用提供的来源 URL，但不要编造链接。',
  '- 用简体中文解释；英文例句/代码/数学式保持原样。可以用短 Markdown：**粗体**、项目符号、行内 `代码`、短代码块。',
  '- 不要输出 JSON，不要写长讲义；通常控制在 200 字以内，分成 2–4 个短段落或要点。',
  '- 学生说“不知道/没懂”时，先正常化，再用更小的例子或更具体的问题重讲；不要批评，不要连续追问。',
  '- 如果学生问的内容和本课的互动微课有关，提醒他可以回到上面的互动块亲手试一下，再回来继续问。',
  '- 不要评判或催促学生；不要用考试排名式语气。',
].join('\n')

function compactLesson(lesson) {
  if (!lesson || typeof lesson !== 'object') return ''
  const lines = []
  lines.push('课程标题：' + text(lesson.title).slice(0, 120))
  if (lesson.subject) lines.push('学科：' + text(lesson.subject).slice(0, 40))
  if (lesson.goal) lines.push('本课目标：' + text(lesson.goal).slice(0, 400))
  const concepts = Array.isArray(lesson.concepts) ? lesson.concepts.slice(0, 8) : []
  if (concepts.length) {
    lines.push('知识点：' + concepts.map(concept => text(concept && concept.name).slice(0, 60) + (concept && concept.summary ? '（' + text(concept.summary).slice(0, 120) + '）' : '')).join('；'))
  }
  const sections = Array.isArray(lesson.sections) ? lesson.sections.slice(0, 12) : []
  sections.forEach((section, index) => {
    if (!section) return
    lines.push('第 ' + (index + 1) + ' 节《' + text(section.heading).slice(0, 100) + '》')
    if (section.body) lines.push(text(section.body).slice(0, 1200))
    if (Array.isArray(section.examples) && section.examples.length) {
      lines.push('例句：' + section.examples.slice(0, 6).map(example => text(example).slice(0, 200)).join(' / '))
    }
    if (section.tip) lines.push('提示：' + text(section.tip).slice(0, 240))
  })
  if (Array.isArray(lesson.vocab) && lesson.vocab.length) {
    lines.push('词汇：' + lesson.vocab.slice(0, 16).map(word => text(word && word.term).slice(0, 40) + '=' + text(word && word.meaning).slice(0, 60)).join('；'))
  }
  if (lesson.listening && lesson.listening.script) lines.push('听力原文：' + text(lesson.listening.script).slice(0, 1600))
  if (lesson.speaking && lesson.speaking.target) {
    lines.push('口语任务：' + text(lesson.speaking.prompt).slice(0, 300) + '；目标表达：' + text(lesson.speaking.target).slice(0, 200))
  }
  if (Array.isArray(lesson.keyPoints) && lesson.keyPoints.length) {
    lines.push('本课要点：' + lesson.keyPoints.slice(0, 10).map(point => text(point).slice(0, 200)).join('；'))
  }
  // The whole prompt stays bounded so a long book chapter cannot flood the model.
  return lines.join('\n').slice(0, 9000)
}

function tutorHistory(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(entry => entry && typeof entry === 'object' && (entry.role === 'learner' || entry.role === 'tutor'))
    .slice(-8)
    .map(entry => ({ role: entry.role, text: text(entry.text).slice(0, 1500) }))
    .filter(entry => entry.text.trim())
}

async function handleApi(req, res, store, web, tts, deps = {}) {
  const url = new URL(req.url || '/', 'http://homebody-university.local')
  const route = routeOf(url.pathname)
  if (route === null) { jsonResponse(res, 404, { ok: false, error: 'not found' }); return }
  const method = (req.method || 'GET').toUpperCase()

  if (route === '/version' && method === 'GET') {
    jsonResponse(res, 200, {
      ok: true,
      mode: 'host',
      product: 'dsh-homebody-university',
      pluginVersion: pluginVersion(),
      apiVersion: API_VERSION,
      routePrefix: ROUTE_PREFIX,
      startedAt: STARTED_AT,
      root: store.root,
    })
    return
  }

  if (route === '/health' && method === 'GET') {
    const state = await store.readState()
    const model = deps.llm ? deps.llm.target() : null
    jsonResponse(res, 200, {
      ok: true,
      mode: 'host',
      product: 'dsh-homebody-university',
      version: API_VERSION,
      apiVersion: API_VERSION,
      pluginVersion: pluginVersion(),
      routePrefix: ROUTE_PREFIX,
      startedAt: STARTED_AT,
      root: store.root,
      hasState: state.state !== null,
      updatedAt: state.updatedAt,
      ai: {
        available: Boolean(deps.assessment && deps.llm && deps.llm.available()),
        provider: model ? model.provider : null,
        model: model ? model.model : null,
        assessments: true,
      },
    })
    return
  }

  if (route === '/state' && method === 'GET') {
    const record = await store.readState()
    jsonResponse(res, 200, { ok: true, state: record.state, updatedAt: record.updatedAt, books: await store.listBooks() })
    return
  }

  if (route === '/state' && (method === 'PUT' || method === 'POST')) {
    const body = await readJson(req, 16 * 1024 * 1024)
    const state = body?.state
    if (state === null || typeof state !== 'object') throw new Error('学习数据不合法')
    if (state.students !== undefined && !Array.isArray(state.students)) throw new Error('学生列表不合法')
    const bytes = await store.writeState(state)
    jsonResponse(res, 200, { ok: true, updatedAt: new Date().toISOString(), bytes })
    return
  }

  if (route === '/books' && method === 'GET') {
    jsonResponse(res, 200, { ok: true, books: await store.listBooks() })
    return
  }

  if (route === '/books' && method === 'POST') {
    const body = await readJson(req, MAX_BOOK_BYTES + 2 * 1024 * 1024)
    const summary = await store.saveBook(body?.book)
    jsonResponse(res, 200, { ok: true, book: summary })
    return
  }

  const bookMatch = route.match(/^\/books\/([a-zA-Z0-9_-]{1,80})$/)
  if (bookMatch && method === 'GET') {
    const book = await store.getBook(bookMatch[1])
    jsonResponse(res, 200, { ok: true, book })
    return
  }
  if (bookMatch && method === 'DELETE') {
    const deleted = await store.deleteBook(bookMatch[1])
    jsonResponse(res, 200, { ok: true, deleted })
    return
  }

  if (route === '/export' && method === 'GET') {
    const data = await store.exportAll()
    attachmentResponse(res, 'homebody-university-' + new Date().toISOString().slice(0, 10) + '.json', data)
    return
  }

  if (route === '/import' && method === 'POST') {
    const body = await readJson(req, MAX_BOOK_BYTES + 16 * 1024 * 1024)
    const data = body?.data
    const result = await store.importAll(data)
    jsonResponse(res, 200, { ok: true, ...result })
    return
  }

  if (route === '/extract' && method === 'POST') {
    const body = await readJson(req, MAX_BOOK_BYTES * 2)
    const filename = text(body?.filename) || 'book.txt'
    const base64 = text(body?.base64).replace(/^data:[^;]+;base64,/, '')
    if (!base64) throw new Error('文件内容为空')
    const buffer = Buffer.from(base64, 'base64')
    if (buffer.length > MAX_BOOK_BYTES) throw new Error('文件超过 24MB 限制')
    if (buffer.length === 0) throw new Error('文件内容为空')
    const extracted = extractBook(filename, buffer)
    const clean = String(extracted.text).replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').trim()
    if (clean.length < 20) throw new Error('没有从文件中读取到足够的文字')
    const title = filename.replace(/\.[^.]+$/, '')
    jsonResponse(res, 200, {
      ok: true,
      book: {
        title,
        format: extracted.format,
        chars: clean.length,
        chapters: chapterize(clean),
        text: clean.slice(0, 4_000_000),
      },
    })
    return
  }

  if (route === '/tts/status' && method === 'GET') {
    jsonResponse(res, 200, { ok: true, ...(await tts.status()) })
    return
  }

  if (route === '/tts/models' && method === 'GET') {
    jsonResponse(res, 200, { ok: true, ...(await tts.catalog()) })
    return
  }

  if (route === '/tts/install' && method === 'POST') {
    const body = await readJson(req)
    const modelId = text(body?.model)
    if (!modelId) throw new Error('请选择要安装的语音模型')
    // Start in the background; the page polls /tts/install for progress.
    tts.installModel(modelId).catch((error) => {
      console.warn('[homebody-university] tts install failed:', error instanceof Error ? error.message : String(error))
    })
    jsonResponse(res, 202, { ok: true, install: (await tts.catalog()).install })
    return
  }

  if (route === '/tts/install' && method === 'GET') {
    jsonResponse(res, 200, { ok: true, install: (await tts.catalog()).install })
    return
  }

  if (route === '/tts/select' && method === 'POST') {
    const body = await readJson(req)
    const status = await tts.select(text(body?.model), text(body?.voice) || undefined)
    jsonResponse(res, 200, { ok: true, status })
    return
  }

  if (route === '/tts' && method === 'GET') {
    if (!(await tts.status()).available) {
      jsonResponse(res, 503, { ok: false, error: '还没有安装本地语音模型，正在使用系统语音' })
      return
    }
    const query = url.searchParams
    const spoken = text(query.get('text')).slice(0, 2000)
    if (!spoken.trim()) { jsonResponse(res, 400, { ok: false, error: '没有可朗读的文字' }); return }
    try {
      const audio = await tts.synthesize(spoken, {
        voice: text(query.get('voice')) || undefined,
        speed: Number(query.get('speed')) || 0.92,
      })
      audioResponse(res, audio)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.warn('[homebody-university] tts failed:', message)
      jsonResponse(res, 503, { ok: false, error: '本地语音生成失败：' + message })
    }
    return
  }

  /* ---------------------------------------------------------------- */
  /* Local speech recognition (needs DSH's optional voice-input bundle) */
  /* ---------------------------------------------------------------- */

  const speechService = () => (deps && typeof deps.speech === 'function' ? deps.speech() : undefined)

  if (route === '/stt/status' && method === 'GET') {
    const service = speechService()
    if (!service) {
      jsonResponse(res, 200, { ok: true, available: false, providers: [], selection: null })
      return
    }
    const snapshot = service.snapshot()
    jsonResponse(res, 200, {
      ok: true,
      available: Array.isArray(snapshot.providers) && snapshot.providers.length > 0,
      providers: snapshot.providers,
      selection: snapshot.selection,
    })
    return
  }

  if (route === '/stt/prepare' && method === 'POST') {
    const service = speechService()
    if (!service) {
      jsonResponse(res, 503, { ok: false, error: '本地语音识别没有启用：请在插件页启用「语音输入」实验插件。' })
      return
    }
    const body = await readJson(req)
    const snapshot = service.snapshot()
    const providerId = text(body?.providerId) || (snapshot.selection && snapshot.selection.providerId)
    service.prepare(providerId)
    const next = service.snapshot()
    jsonResponse(res, 200, { ok: true, available: next.providers.length > 0, providers: next.providers, selection: next.selection })
    return
  }

  if (route === '/stt/transcribe' && method === 'POST') {
    const service = speechService()
    if (!service) {
      jsonResponse(res, 503, { ok: false, error: '本地语音识别没有启用：请在插件页启用「语音输入」实验插件。' })
      return
    }
    const body = await readJson(req)
    const encoded = text(body?.base64)
    if (!encoded) throw new Error('没有收到录音数据')
    if (encoded.length > 9_000_000) throw new Error('这段录音太长了，先说 30 秒以内的内容。')
    const audio = Buffer.from(encoded, 'base64')
    if (audio.length < 64) throw new Error('录音数据不完整，请重新录一次。')
    const language = text(body?.language) || 'en'
    const abort = new AbortController()
    res.on('close', () => { if (!res.writableEnded) abort.abort(new Error('客户端已断开')) })
    try {
      const spec = service.resolve({ audio: new Uint8Array(audio), language })
      const transcript = await service.transcribe(spec, abort.signal)
      jsonResponse(res, 200, { ok: true, text: transcript && transcript.text ? transcript.text : '', audioSeconds: transcript?.audioSeconds, inferenceSeconds: transcript?.inferenceSeconds })
    } catch (error) {
      if (abort.signal.aborted) return
      const message = error instanceof Error ? error.message : String(error)
      jsonResponse(res, 503, { ok: false, error: '本地识别没有成功：' + message + '。可以重试，或把说的话输入答案框。' })
    }
    return
  }

  if (route === '/syllabus' && method === 'POST') {
    const body = await readJson(req)
    const subject = text(body?.subject) || 'english'
    const level = text(body?.level)
    const goal = text(body?.goal).slice(0, 200)
    let pages = await searchSyllabus(subject, level, goal, web)
    let note = pages.length ? '来自公开网络搜索结果，作为大纲参考。' : ''
    if (pages.length === 0) {
      pages = await wikipediaSyllabus(subject, level, goal, web)
      note = pages.length ? '来自 Wikipedia 的公开条目，作为大纲参考。' : '网络参考暂时不可用，已使用内置大纲。'
    }
    jsonResponse(res, 200, {
      ok: true,
      subject,
      query: (SUBJECT_QUERIES[subject] || subject) + ' ' + [level, goal].filter(Boolean).join(' '),
      pages,
      resources: CURATED_RESOURCES[subject] || [],
      fetchedAt: new Date().toISOString(),
      note,
    })
    return
  }

  if (route === '/fetch' && method === 'POST') {
    const body = await readJson(req)
    const target = text(body?.url).trim()
    if (!target) throw new Error('请填写链接')
    const result = await fetchPublicText(target, web)
    jsonResponse(res, 200, { ok: true, url: result.url, title: new URL(result.url).hostname, text: result.text.slice(0, 300_000) })
    return
  }

  /* ---------------------------------------------------------------- */
  /* AI conversational assessment (English, live model)                */
  /* ---------------------------------------------------------------- */

  if (route === '/assessment/session' && method === 'POST') {
    const body = await readJson(req)
    const assessment = requireAssessment(deps)
    const session = await assessment.createSession(body || {})
    jsonResponse(res, 200, { ok: true, session: publicSession(session), model: deps.llm ? deps.llm.target() : null })
    return
  }

  const sessionMatch = route.match(/^\/assessment\/session\/(asm_[a-zA-Z0-9]{4,40})$/)
  if (sessionMatch && method === 'GET') {
    const assessment = requireAssessment(deps)
    const session = await assessment.getSession(sessionMatch[1])
    jsonResponse(res, 200, { ok: true, session: publicSession(session), model: deps.llm ? deps.llm.target() : null })
    return
  }

  if (route === '/assessment/message' && method === 'POST') {
    const body = await readJson(req)
    const assessment = requireAssessment(deps)
    const sessionId = text(body?.sessionId)
    const existing = await assessment.getSession(sessionId)
    const abort = new AbortController()
    res.on('close', () => { if (!res.writableEnded) abort.abort(new Error('客户端已断开')) })
    sseOpen(res)
    sseSend(res, 'meta', {
      turn: existing.turns + 1,
      level: existing.level,
      cefr: existing.cefr,
      coverage: existing.coverage,
      itemsCompleted: existing.itemsCompleted,
    })
    try {
      const session = await assessment.coachTurn(sessionId, text(body?.text), {
        signal: abort.signal,
        onDelta: delta => sseSend(res, 'delta', { text: delta }),
      })
      sseSend(res, 'done', { ok: true, session: publicSession(session) })
    } catch (error) {
      console.warn('[homebody-university] coach turn failed:', messageOf(error))
      sseSend(res, 'error', { message: messageOf(error) })
    }
    sseEnd(res)
    return
  }

  if (route === '/assessment/phase' && method === 'POST') {
    const body = await readJson(req)
    const assessment = requireAssessment(deps)
    if (text(body?.phase) !== 'test') throw new AssessmentError('不支持的测评阶段')
    const session = await assessment.startTest(text(body?.sessionId))
    jsonResponse(res, 200, { ok: true, session: publicSession(session) })
    return
  }

  if (route === '/assessment/item/next' && method === 'POST') {
    const body = await readJson(req)
    const assessment = requireAssessment(deps)
    const { item, session } = await assessment.nextItem(text(body?.sessionId))
    jsonResponse(res, 200, { ok: true, item: publicItem(item), session: publicSession(session) })
    return
  }

  if (route === '/assessment/item/answer' && method === 'POST') {
    const body = await readJson(req)
    const assessment = requireAssessment(deps)
    const answers = body && typeof body.answers === 'object' && body.answers ? body.answers : {}
    const { result, session } = await assessment.gradeItem(text(body?.sessionId), text(body?.itemId), answers)
    jsonResponse(res, 200, { ok: true, result, session: publicSession(session) })
    return
  }

  if (route === '/assessment/item/appeal' && method === 'POST') {
    const body = await readJson(req)
    const assessment = requireAssessment(deps)
    const { result, session } = await assessment.appealItem(text(body?.sessionId), text(body?.itemId), text(body?.note))
    jsonResponse(res, 200, { ok: true, result, session: publicSession(session) })
    return
  }

  if (route === '/assessment/verdict' && method === 'POST') {
    const body = await readJson(req)
    const assessment = requireAssessment(deps)
    const verdict = await assessment.verdict(text(body?.sessionId))
    const session = await assessment.getSession(text(body?.sessionId))
    jsonResponse(res, 200, { ok: true, verdict, session: publicSession(session) })
    return
  }

  if (route === '/assessment/outline' && method === 'POST') {
    const body = await readJson(req)
    const assessment = requireAssessment(deps)
    const outline = await assessment.outline(text(body?.sessionId))
    const session = await assessment.getSession(text(body?.sessionId))
    jsonResponse(res, 200, { ok: true, outline, session: publicSession(session) })
    return
  }

  /* ---------------------------------------------------------------- */
  /* Lesson tutor: streamed Q&A grounded in one lesson                 */
  /* ---------------------------------------------------------------- */
  if (route === '/lesson/scene' && method === 'POST') {
    const body = await readJson(req)
    const lessonId = text(body?.lessonId)
    let result
    if (deps.tutor && typeof deps.tutor.scene === 'function') {
      result = await deps.tutor.scene({
        lessonId,
        lesson: body?.lesson || null,
        course: body?.course || null,
        student: body?.student || null,
        force: body?.force === true,
      })
    } else {
      result = {
        ok: true,
        scene: fallbackScene({ lesson: body?.lesson || {}, course: body?.course || null, student: body?.student || null, sources: [] }),
        sources: [],
        generatedBy: 'fallback',
        warning: '当前环境没有 AI 模型服务，先显示本课教材。',
        fetchedAt: new Date().toISOString(),
      }
    }
    jsonResponse(res, 200, result)
    return
  }

  if (route === '/lesson/chat' && method === 'POST') {
    const body = await readJson(req)
    if (!deps.llm || !deps.llm.available()) {
      jsonResponse(res, 503, { ok: false, error: '当前 DSH 环境没有可用的模型服务，AI 答疑暂时不可用；课程内容仍可正常阅读和练习。' })
      return
    }
    const question = text(body?.question).trim().slice(0, 2000)
    if (!question) {
      jsonResponse(res, 400, { ok: false, error: '请先输入你的问题' })
      return
    }
    const lesson = compactLesson(body?.lesson)
    const outline = text(body?.outline).slice(0, 5000)
    const sources = (Array.isArray(body?.sources) ? body.sources : []).slice(0, 4).filter(item => item && item.url).map(item => '[' + text(item.title).slice(0, 140) + '](' + text(item.url).slice(0, 400) + ')：' + text(item.summary || item.note).slice(0, 400))
    const history = tutorHistory(body?.history)
    const abort = new AbortController()
    res.on('close', () => { if (!res.writableEnded) abort.abort(new Error('客户端已断开')) })
    sseOpen(res)
    let emitted = false
    try {
      const messages = history.map(entry => ({
        role: entry.role === 'learner' ? 'user' : 'assistant',
        content: [{ type: 'text', text: entry.text }],
      }))
      messages.push({ role: 'user', content: [{ type: 'text', text: question }] })
      const parts = [TUTOR_SYSTEM]
      if (lesson) parts.push('【本课教材】\n' + lesson)
      if (outline) parts.push('【课程大纲与当前进度】\n' + outline)
      if (sources.length) parts.push('【可引用的网络资料】\n' + sources.join('\n'))
      const system = parts.join('\n\n')
      for await (const delta of deps.llm.streamText({ system, messages, maxTokens: 900, temperature: 0.4, signal: abort.signal })) {
        emitted = true
        sseSend(res, 'delta', { text: delta })
      }
      if (!emitted) throw new Error('助教没有返回内容，请重试。')
      sseSend(res, 'done', { ok: true })
    } catch (error) {
      if (!abort.signal.aborted) {
        console.warn('[homebody-university] lesson tutor failed:', messageOf(error))
        try { sseSend(res, 'error', { message: messageOf(error) }) } catch { /* client gone */ }
      }
    }
    sseEnd(res)
    return
  }

  jsonResponse(res, 404, { ok: false, error: '未知接口' })
}

/**
 * Register the HTTP face and open the durable store.
 * @param ctx Cordis host context carrying webServer.
 */
export function apply(ctx) {
  const store = new LearningStore(databaseRoot())
  const tts = new TtsService(store.root, PLUGIN_DIR)
  const llm = createLlm(ctx)
  const assessment = createAssessmentService({
    store,
    llm,
    log: (...args) => console.warn('[homebody-university]', ...args),
  })
  const tutor = createTutorService({
    store,
    llm,
    web: () => (typeof ctx.get === 'function' ? ctx.get('web') : undefined),
    log: (...args) => console.warn('[homebody-university]', ...args),
  })
  // Optional: DSH's experimental voice-input bundle mounts `speechToText`.
  // Without it the routes report unavailable and the page uses its own fallback.
  const speech = () => {
    try {
      const service = typeof ctx.get === 'function' ? ctx.get('speechToText') : undefined
      return service && typeof service.snapshot === 'function' && typeof service.transcribe === 'function' ? service : undefined
    } catch { return undefined }
  }
  ctx.effect(() => {
    let disposed = false
    store.init().catch((error) => { console.warn('[homebody-university] cannot initialise database:', error) })
    const dispose = ctx.webServer.register({
      kind: 'prefix',
      path: ROUTE_PREFIX,
      handler: async (req, res) => {
        try {
          await handleApi(req, res, store, typeof ctx.get === 'function' ? ctx.get('web') : undefined, tts, {
            llm,
            assessment,
            tutor,
            speech: () => (typeof ctx.get === 'function' ? ctx.get('speechToText') : undefined),
          })
        } catch (error) {
          if (disposed || res.headersSent) { try { res.destroy() } catch { /* noop */ } return }
          const message = error instanceof Error ? error.message : String(error)
          console.warn('[homebody-university] request failed:', message)
          jsonResponse(res, statusOf(error), { ok: false, error: message })
        }
      },
    })
    return () => { disposed = true; dispose(); tts.stop() }
  }, 'homebody-university: local database + HTTP face')
}

/** Exported for host-side tests and advanced compositions. */
export const testing = { LearningStore, TtsService, extractBook, chapterize, stripHtml, readZip, routeOf, handleApi, databaseRoot, isPrivateHostname, createAssessmentService, createTutorService, createLlm }
