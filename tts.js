/**
 * Local Kokoro-82M text-to-speech bridge.
 *
 * The model itself runs in a persistent Python helper (tts_server.py) because
 * loading a 92 MB ONNX model on each sentence would add seconds to every play.
 * The helper is loopback-only and this module proxies WAV bytes to the page.
 */
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import http from 'node:http'
import path from 'node:path'

const DEFAULT_VOICE = 'af_heart'
const CACHE_LIMIT = 40

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.unref()
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      const port = typeof address === 'object' && address ? address.port : 0
      server.close(() => resolve(port))
    })
  })
}

function requestBuffer(port, pathname, timeoutMs = 180000) {
  return new Promise((resolve, reject) => {
    const request = http.get({ host: '127.0.0.1', port, path: pathname, timeout: timeoutMs }, (response) => {
      const chunks = []
      response.on('data', chunk => chunks.push(chunk))
      response.on('end', () => {
        const body = Buffer.concat(chunks)
        if (response.statusCode !== 200) {
          reject(new Error(body.toString('utf8').slice(0, 300) || ('TTS HTTP ' + response.statusCode)))
          return
        }
        resolve(body)
      })
    })
    request.on('timeout', () => request.destroy(new Error('TTS 生成超时')))
    request.on('error', reject)
  })
}

export class TtsService {
  constructor(root, pluginDir) {
    this.root = root
    this.pluginDir = pluginDir
    this.serverScript = path.join(pluginDir, 'tts_server.py')
    this.modelDir = path.join(root, 'tts', 'kokoro-onnx')
    this.modelFile = path.join(this.modelDir, 'kokoro-v1.0.int8.onnx')
    this.voicesFile = path.join(this.modelDir, 'voices-v1.0.bin')
    this.python = process.platform === 'win32'
      ? path.join(root, 'tts', 'venv', 'Scripts', 'python.exe')
      : path.join(root, 'tts', 'venv', 'bin', 'python')
    this.child = null
    this.port = 0
    this.starting = null
    this.cache = new Map()
  }

  installed() {
    return existsSync(this.serverScript) && existsSync(this.modelFile) && existsSync(this.voicesFile) && existsSync(this.python)
  }

  status() {
    return {
      available: this.installed(),
      running: Boolean(this.child && this.port),
      starting: Boolean(this.starting),
      model: 'Kokoro-82M',
      voice: DEFAULT_VOICE,
      voices: [
        { id: 'af_heart', name: 'Heart · 美式女声（自然）' },
        { id: 'af_bella', name: 'Bella · 美式女声（明亮）' },
        { id: 'af_nicole', name: 'Nicole · 美式女声（轻声）' },
        { id: 'am_michael', name: 'Michael · 美式男声' },
        { id: 'bf_emma', name: 'Emma · 英式女声' },
        { id: 'bm_george', name: 'George · 英式男声' },
      ],
    }
  }

  async ensure() {
    if (this.child && this.port) return this.port
    if (this.starting) return this.starting
    if (!this.installed()) throw new Error('本地 Kokoro 语音模型尚未安装')
    this.starting = (async () => {
      const port = await freePort()
      const child = spawn(this.python, ['-u', this.serverScript, '--port', String(port), '--model', this.modelFile, '--voices', this.voicesFile], {
        cwd: this.pluginDir,
        windowsHide: true,
        stdio: ['ignore', 'ignore', 'pipe'],
      })
      child.on('exit', () => {
        if (this.child === child) {
          this.child = null
          this.port = 0
        }
      })
      child.stderr?.on('data', chunk => {
        const message = String(chunk || '').trim()
        if (message) console.warn('[homebody-university] tts helper:', message.slice(0, 500))
      })
      this.child = child
      this.port = port
      const deadline = Date.now() + 45000
      let lastError = null
      while (Date.now() < deadline) {
        try {
          const health = await requestBuffer(port, '/health', 3000)
          if (health.length) return port
        } catch (error) {
          lastError = error
          if (!this.child) break
          await new Promise(resolve => setTimeout(resolve, 400))
        }
      }
      this.stop()
      throw lastError || new Error('本地语音服务启动超时')
    })()
    try { return await this.starting } finally { this.starting = null }
  }

  async synthesize(text, options = {}) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 2000)
    if (!clean) throw new Error('没有可朗读的文字')
    const voice = /^[a-z]{2}_[a-z]+$/.test(options.voice || '') ? options.voice : DEFAULT_VOICE
    const speed = Math.max(0.6, Math.min(1.3, Number(options.speed) || 0.92))
    const key = voice + '|' + speed + '|' + clean
    if (this.cache.has(key)) return this.cache.get(key)
    const port = await this.ensure()
    const query = new URLSearchParams({ text: clean, voice, speed: String(speed) })
    const wav = await requestBuffer(port, '/tts?' + query.toString())
    this.cache.set(key, wav)
    if (this.cache.size > CACHE_LIMIT) this.cache.delete(this.cache.keys().next().value)
    return wav
  }

  stop() {
    const child = this.child
    this.child = null
    this.port = 0
    if (child) {
      try { child.kill() } catch { /* noop */ }
    }
  }
}
