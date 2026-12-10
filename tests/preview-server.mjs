import http from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' }
http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost')
    const file = url.pathname === '/' || url.pathname === '/tests/preview.html' ? path.join(root, 'tests/preview.html') : path.join(root, decodeURIComponent(url.pathname))
    if (!file.startsWith(root)) throw new Error('outside')
    const data = await readFile(file)
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' })
    res.end(data)
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found')
  }
}).listen(4180, '127.0.0.1', () => console.log('http://127.0.0.1:4180/tests/preview.html'))
