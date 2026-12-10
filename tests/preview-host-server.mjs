import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { mkdtemp } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { testing } from '../index.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dir = await mkdtemp(path.join(os.tmpdir(), 'homebody-preview-'))
process.env.DSH_HOMEBODY_UNIVERSITY_DIR = dir
const store = new testing.LearningStore(dir)
await store.init()
const ttsRoot = process.env.DSH_TTS_HOME || path.join(os.homedir(), '.dsh', 'homebody-university')
const tts = new testing.TtsService(ttsRoot, root)
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' }
http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost')
    if (url.pathname.startsWith('/homebody-university/api')) {
      await testing.handleApi(req, res, store, undefined, tts)
      return
    }
    const file = url.pathname === '/' || url.pathname === '/tests/preview.html' ? path.join(root, 'tests/preview.html') : path.join(root, decodeURIComponent(url.pathname))
    if (!file.startsWith(root)) throw new Error('outside')
    const data = await readFile(file)
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' })
    res.end(data)
  } catch (error) {
    if (!res.headersSent) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found') }
  }
}).listen(4181, '127.0.0.1', () => console.log('http://127.0.0.1:4181/tests/preview.html', dir))
