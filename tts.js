/**
 * Local neural text-to-speech for the listening exercises.
 *
 * Two installable engines run as loopback-only helper processes and share the
 * same Host routes:
 *  - Supertonic 3 (Supertone, ONNX, 99M) — newest, 44.1kHz, very fast on CPU.
 *  - Kokoro-82M (hexgrad, ONNX int8) — light, natural, Apache 2.0.
 * When neither is installed the page falls back to the system Web Speech voice.
 *
 * Installations live under `<data root>/tts/`, are started on demand, and are
 * never required for the plugin to work.
 */
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { existsSync } from 'node:fs'
import { promises as fs } from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const CACHE_LIMIT = 40
const DEFAULT_KOKORO_VOICE = 'af_heart'
const DEFAULT_SUPERTONIC_VOICE = 'F1'

const KOKORO_VOICES = [
  { id: 'af_heart', name: 'Heart · 美式女声（自然）' },
  { id: 'af_bella', name: 'Bella · 美式女声（明亮）' },
  { id: 'af_nicole', name: 'Nicole · 美式女声（轻声）' },
  { id: 'am_michael', name: 'Michael · 美式男声' },
  { id: 'bf_emma', name: 'Emma · 英式女声' },
  { id: 'bm_george', name: 'George · 英式男声' },
]

const SUPERTONIC_VOICES = [
  { id: 'F1', name: 'F1 · 女声（清晰）' },
  { id: 'F2', name: 'F2 · 女声（柔和）' },
  { id: 'F3', name: 'F3 · 女声（明亮）' },
  { id: 'F4', name: 'F4 · 女声（沉稳）' },
  { id: 'F5', name: 'F5 · 女声（播报）' },
  { id: 'M1', name: 'M1 · 男声（清晰）' },
  { id: 'M2', name: 'M2 · 男声（低沉）' },
  { id: 'M3', name: 'M3 · 男声（明亮）' },
  { id: 'M4', name: 'M4 · 男声（沉稳）' },
  { id: 'M5', name: 'M5 · 男声（播报）' },
]

export const TTS_MODELS = [
  {
    id: 'supertonic-3',
    name: 'Supertonic 3',
    vendor: 'Supertone',
    params: '99M',
    license: 'MIT / OpenRAIL-M',
    size: '约 500 MB（含运行环境）',
    tagline: '最新一代端侧语音模型：44.1kHz、语调自然、CPU 实时，支持 31 种语言',
    recommended: true,
    voices: SUPERTONIC_VOICES,
  },
  {
    id: 'kokoro-82m',
    name: 'Kokoro-82M',
    vendor: 'hexgrad',
    params: '82M',
    license: 'Apache-2.0',
    size: '约 300 MB（含运行环境）',
    tagline: '轻量自然、启动快，CPU 实时，适合低配机器',
    recommended: false,
    voices: KOKORO_VOICES,
  },
  {
    id: 'system',
    name: '系统语音',
    vendor: '操作系统',
    params: '—',
    license: '随系统',
    size: '无需下载',
    tagline: '零安装的兜底方案，音质取决于系统语音；机械感较强',
    recommended: false,
    voices: [],
  },
]

const KOKORO_FILES = {
  model: 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx',
  voices: 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin',
}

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
          reject(new Error(body.toString('utf8').slice(0, 400) || ('TTS HTTP ' + response.statusCode)))
          return
        }
        resolve(body)
      })
    })
    request.on('timeout', () => request.destroy(new Error('语音生成超时')))
    request.on('error', reject)
  })
}

async function postJson(port, pathname, payload, timeoutMs = 180000) {
  const response = await fetch('http://127.0.0.1:' + port + pathname, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!response.ok) {
    const text = await response.text().catch(() => '')
    throw new Error(text.slice(0, 400) || ('语音服务返回 HTTP ' + response.statusCode))
  }
  return Buffer.from(await response.arrayBuffer())
}

async function ping(port, pathname, timeoutMs = 3000) {
  try {
    const response = await fetch('http://127.0.0.1:' + port + pathname, { signal: AbortSignal.timeout(timeoutMs) })
    return response.ok
  } catch { return false }
}

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: { ...process.env, ...(options.env || {}) },
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let stdout = ''
    let stderr = ''
    const timer = options.timeoutMs ? setTimeout(() => {
      try { child.kill('SIGKILL') } catch { /* noop */ }
    }, options.timeoutMs) : null
    const onData = (chunk, target) => {
      const text = String(chunk || '')
      if (target === 'out') stdout += text
      else stderr += text
      if (options.onLine) {
        for (const line of text.split(/\r?\n/)) {
          const clean = line.trim()
          if (clean) options.onLine(clean)
        }
      }
    }
    child.stdout?.on('data', chunk => onData(chunk, 'out'))
    child.stderr?.on('data', chunk => onData(chunk, 'err'))
    child.on('error', error => { if (timer) clearTimeout(timer); reject(error) })
    child.on('exit', (code) => {
      if (timer) clearTimeout(timer)
      if (code === 0) resolve({ code, stdout, stderr })
      else reject(new Error((stderr || stdout || ('命令退出码 ' + code)).slice(-500)))
    })
  })
}

async function downloadFile(url, destination, onProgress) {
  const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15 * 60 * 1000) })
  if (!response.ok || !response.body) throw new Error('下载失败：HTTP ' + response.status)
  const total = Number(response.headers.get('content-length')) || 0
  const handle = await fs.open(destination + '.part', 'w')
  let received = 0
  try {
    for await (const chunk of response.body) {
      await handle.write(chunk)
      received += chunk.length
      if (onProgress) onProgress(total ? Math.min(1, received / total) : 0)
    }
  } finally {
    await handle.close()
  }
  await fs.rename(destination + '.part', destination)
  return received
}

function pythonCommand() {
  if (process.env.DSH_HOMEBODY_PYTHON && existsSync(process.env.DSH_HOMEBODY_PYTHON)) return process.env.DSH_HOMEBODY_PYTHON
  return process.platform === 'win32' ? 'python' : 'python3'
}

function venvPython(venvDir) {
  return process.platform === 'win32'
    ? path.join(venvDir, 'Scripts', 'python.exe')
    : path.join(venvDir, 'bin', 'python')
}

function venvBin(venvDir, name) {
  return process.platform === 'win32'
    ? path.join(venvDir, 'Scripts', name + '.exe')
    : path.join(venvDir, 'bin', name)
}

export class TtsService {
  constructor(root, pluginDir) {
    this.root = root
    this.pluginDir = pluginDir
    this.serverScript = path.join(pluginDir, 'tts_server.py')
    this.ttsRoot = path.join(root, 'tts')
    this.settingsFile = path.join(this.ttsRoot, 'settings.json')
    this.kokoroDir = path.join(this.ttsRoot, 'kokoro-onnx')
    this.kokoroModel = path.join(this.kokoroDir, 'kokoro-v1.0.int8.onnx')
    this.kokoroVoices = path.join(this.kokoroDir, 'voices-v1.0.bin')
    this.kokoroVenv = path.join(this.ttsRoot, 'venv')
    this.supertonicVenv = path.join(this.ttsRoot, 'supertonic-venv')
    this.servers = new Map()
    this.starting = new Map()
    this.cache = new Map()
    this.selection = { model: 'system', voice: null }
    this.install = { state: 'idle', model: null, step: '', message: '', progress: 0, startedAt: null, error: null }
    this.ready = this.loadSettings()
  }

  /* ---------------------------------------------------------------- */
  /* Settings + catalog                                                */
  /* ---------------------------------------------------------------- */

  async loadSettings() {
    let stored = null
    try {
      stored = JSON.parse(await fs.readFile(this.settingsFile, 'utf8'))
    } catch { /* first run */ }
    if (stored && typeof stored.model === 'string') {
      this.selection = { model: stored.model, voice: stored.voice || null }
      if (!this.installed(this.selection.model)) {
        const fallback = TTS_MODELS.find(model => model.id !== 'system' && this.installed(model.id))
        this.selection = { model: fallback ? fallback.id : 'system', voice: fallback ? this.defaultVoice(fallback.id) : null }
      }
    } else {
      // First run: prefer an installed neural model over the system voice.
      const best = TTS_MODELS.find(model => model.id !== 'system' && this.installed(model.id))
      this.selection = best
        ? { model: best.id, voice: this.defaultVoice(best.id) }
        : { model: 'system', voice: null }
    }
    if (!this.selection.voice) this.selection.voice = this.defaultVoice(this.selection.model)
    return this.selection
  }

  async saveSettings() {
    await fs.mkdir(this.ttsRoot, { recursive: true })
    await fs.writeFile(this.settingsFile, JSON.stringify(this.selection, null, 2), 'utf8')
  }

  defaultVoice(modelId) {
    if (modelId === 'supertonic-3') return DEFAULT_SUPERTONIC_VOICE
    if (modelId === 'kokoro-82m') return DEFAULT_KOKORO_VOICE
    return null
  }

  voicesFor(modelId) {
    const model = TTS_MODELS.find(entry => entry.id === modelId)
    return model ? model.voices : []
  }

  installed(modelId) {
    if (modelId === 'system') return true
    if (modelId === 'kokoro-82m') {
      return Boolean(this.serverScript && existsSync(this.serverScript))
        && existsSync(this.kokoroModel) && existsSync(this.kokoroVoices)
        && existsSync(venvPython(this.kokoroVenv))
    }
    if (modelId === 'supertonic-3') {
      return existsSync(venvPython(this.supertonicVenv)) && existsSync(venvBin(this.supertonicVenv, 'supertonic'))
    }
    return false
  }

  async catalog() {
    await this.ready
    return {
      selected: { ...this.selection },
      models: TTS_MODELS.map(model => ({
        id: model.id,
        name: model.name,
        vendor: model.vendor,
        params: model.params,
        license: model.license,
        size: model.size,
        tagline: model.tagline,
        recommended: model.recommended,
        voices: model.voices,
        installed: this.installed(model.id),
      })),
      install: { ...this.install },
      running: Boolean(this.servers.get(this.selection.model)),
    }
  }

  async status() {
    await this.ready
    const modelId = this.selection.model
    const server = this.servers.get(modelId)
    return {
      available: modelId !== 'system' && this.installed(modelId),
      running: Boolean(server),
      starting: this.starting.has(modelId),
      model: (TTS_MODELS.find(entry => entry.id === modelId) || {}).name || 'system',
      modelId,
      voice: this.selection.voice,
      voices: this.voicesFor(modelId),
      installed: this.installed(modelId),
      install: { ...this.install },
    }
  }

  async select(modelId, voice) {
    const model = TTS_MODELS.find(entry => entry.id === modelId)
    if (!model) throw new Error('未知的语音模型')
    if (!this.installed(modelId)) throw new Error('这个模型还没有安装')
    const allowed = model.voices.some(item => item.id === voice)
    this.selection = { model: modelId, voice: allowed ? voice : this.defaultVoice(modelId) }
    await this.saveSettings()
    for (const [id, entry] of this.servers) {
      if (id !== modelId) {
        try { entry.child.kill() } catch { /* noop */ }
        this.servers.delete(id)
      }
    }
    return await this.status()
  }

  /* ---------------------------------------------------------------- */
  /* Install                                                           */
  /* ---------------------------------------------------------------- */

  updateInstall(patch) {
    this.install = { ...this.install, ...patch }
  }

  async installModel(modelId) {
    if (this.install.state === 'running') throw new Error('已有语音安装任务在进行，请稍候')
    if (modelId === 'system') throw new Error('系统语音不需要下载')
    if (this.installed(modelId)) {
      await this.select(modelId)
      this.install = { state: 'done', model: modelId, step: 'done', message: '已经安装好了', progress: 1, startedAt: Date.now(), error: null }
      return await this.catalog()
    }
    this.install = { state: 'running', model: modelId, step: 'prepare', message: '准备中…', progress: 0.02, startedAt: Date.now(), error: null }
    try {
      if (modelId === 'supertonic-3') await this.installSupertonic()
      else if (modelId === 'kokoro-82m') await this.installKokoro()
      else throw new Error('未知的语音模型')
      this.updateInstall({ progress: 0.98, step: 'activate', message: '启用模型…' })
      await this.select(modelId)
      this.updateInstall({ state: 'done', step: 'done', message: '安装完成，已启用', progress: 1 })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      this.updateInstall({ state: 'error', step: 'error', message: '安装失败：' + message, error: message })
      throw error
    }
    return await this.catalog()
  }

  async ensureVenv(venvDir, onStep) {
    if (existsSync(venvPython(venvDir))) return venvPython(venvDir)
    onStep('prepare', '创建 Python 运行环境…', 0.05)
    await fs.mkdir(path.dirname(venvDir), { recursive: true })
    await run(pythonCommand(), ['-m', 'venv', venvDir], { timeoutMs: 300000 })
    return venvPython(venvDir)
  }

  async installSupertonic() {
    const python = await this.ensureVenv(this.supertonicVenv, (step, message, progress) => this.updateInstall({ step, message, progress }))
    this.updateInstall({ step: 'pip', message: '安装 Supertonic 运行库…', progress: 0.12 })
    await run(python, ['-m', 'pip', 'install', '-U', 'pip'], { timeoutMs: 600000, onLine: line => this.updateInstall({ message: '安装运行库：' + line.slice(0, 120) }) })
    this.updateInstall({ message: '安装 Supertonic 运行库（onnxruntime、soundfile 等）…', progress: 0.18 })
    await run(python, ['-m', 'pip', 'install', '-U', 'supertonic[serve]'], {
      timeoutMs: 900000,
      onLine: line => this.updateInstall({ message: '安装运行库：' + line.slice(0, 120) }),
    })
    this.updateInstall({ step: 'model', message: '下载语音模型（约 400 MB，只需一次）…', progress: 0.45 })
    const cli = venvBin(this.supertonicVenv, 'supertonic')
    await run(cli, ['download'], {
      timeoutMs: 20 * 60 * 1000,
      env: { HF_HUB_DISABLE_PROGRESS_BARS: '1' },
      onLine: line => {
        const percent = /(\d{1,3})%/.exec(line)
        if (percent) this.updateInstall({ progress: Math.min(0.9, 0.45 + Number(percent[1]) / 100 * 0.4), message: '下载语音模型：' + percent[1] + '%' })
      },
    })
    this.updateInstall({ step: 'warmup', message: '预热模型…', progress: 0.92 })
    const sample = path.join(this.ttsRoot, 'warmup.wav')
    await run(cli, ['tts', 'Hello, this is a voice check.', '-o', sample, '--voice', DEFAULT_SUPERTONIC_VOICE, '--steps', '6'], { timeoutMs: 600000 })
    await fs.unlink(sample).catch(() => undefined)
  }

  async installKokoro() {
    const python = await this.ensureVenv(this.kokoroVenv, (step, message, progress) => this.updateInstall({ step, message, progress }))
    this.updateInstall({ step: 'pip', message: '安装 Kokoro 运行库…', progress: 0.15 })
    await run(python, ['-m', 'pip', 'install', '-U', 'pip'], { timeoutMs: 600000 })
    await run(python, ['-m', 'pip', 'install', '-U', 'kokoro-onnx', 'soundfile'], {
      timeoutMs: 900000,
      onLine: line => this.updateInstall({ message: '安装运行库：' + line.slice(0, 120) }),
    })
    await fs.mkdir(this.kokoroDir, { recursive: true })
    this.updateInstall({ step: 'model', message: '下载 Kokoro 模型（约 120 MB）…', progress: 0.5 })
    await downloadFile(KOKORO_FILES.model, this.kokoroModel, ratio => this.updateInstall({ progress: 0.5 + ratio * 0.2, message: '下载模型：' + Math.round(ratio * 100) + '%' }))
    this.updateInstall({ message: '下载发音库…', progress: 0.75 })
    await downloadFile(KOKORO_FILES.voices, this.kokoroVoices, ratio => this.updateInstall({ progress: 0.75 + ratio * 0.15, message: '下载发音库：' + Math.round(ratio * 100) + '%' }))
  }

  /* ---------------------------------------------------------------- */
  /* Engines                                                           */
  /* ---------------------------------------------------------------- */

  async ensure() {
    await this.ready
    const modelId = this.selection.model
    if (modelId === 'system') throw new Error('当前使用系统语音，还没有启用本地模型')
    if (!this.installed(modelId)) throw new Error('本地语音模型还没有安装')
    const running = this.servers.get(modelId)
    if (running) return running.port
    if (this.starting.has(modelId)) return this.starting.get(modelId)
    const start = (async () => {
      const port = await freePort()
      const entry = modelId === 'supertonic-3'
        ? await this.startSupertonic(port)
        : await this.startKokoro(port)
      this.servers.set(modelId, entry)
      return port
    })()
    this.starting.set(modelId, start)
    try { return await start } finally { this.starting.delete(modelId) }
  }

  async startSupertonic(port) {
    const cli = venvBin(this.supertonicVenv, 'supertonic')
    const child = spawn(cli, ['serve', '--host', '127.0.0.1', '--port', String(port)], {
      cwd: this.pluginDir,
      windowsHide: true,
      stdio: ['ignore', 'ignore', 'pipe'],
    })
    child.stderr?.on('data', chunk => console.warn('[homebody-university] supertonic:', String(chunk).slice(0, 500)))
    const deadline = Date.now() + 180000
    while (Date.now() < deadline) {
      if (await ping(port, '/v1/styles')) return { child, port }
      if (child.exitCode !== null) break
      await new Promise(resolve => setTimeout(resolve, 500))
    }
    try { child.kill() } catch { /* noop */ }
    throw new Error('Supertonic 语音服务启动超时')
  }

  async startKokoro(port) {
    const python = venvPython(this.kokoroVenv)
    const child = spawn(python, ['-u', this.serverScript, '--port', String(port), '--model', this.kokoroModel, '--voices', this.kokoroVoices], {
      cwd: this.pluginDir,
      windowsHide: true,
      stdio: ['ignore', 'ignore', 'pipe'],
    })
    child.stderr?.on('data', chunk => console.warn('[homebody-university] tts helper:', String(chunk).slice(0, 500)))
    const deadline = Date.now() + 45000
    while (Date.now() < deadline) {
      if (await ping(port, '/health')) return { child, port }
      if (child.exitCode !== null) break
      await new Promise(resolve => setTimeout(resolve, 400))
    }
    try { child.kill() } catch { /* noop */ }
    throw new Error('Kokoro 语音服务启动超时')
  }

  async synthesize(text, options = {}) {
    await this.ready
    const modelId = this.selection.model
    if (modelId === 'system') throw new Error('当前使用系统语音，还没有启用本地模型')
    const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 2000)
    if (!clean) throw new Error('没有可朗读的文字')
    const voices = this.voicesFor(modelId)
    const requested = options.voice && voices.some(voice => voice.id === options.voice) ? options.voice : this.selection.voice
    const voice = requested || this.defaultVoice(modelId)
    const speed = modelId === 'supertonic-3'
      ? Math.max(0.7, Math.min(1.6, Number(options.speed) || 1.0))
      : Math.max(0.6, Math.min(1.3, Number(options.speed) || 0.92))
    const key = modelId + '|' + voice + '|' + speed + '|' + clean
    if (this.cache.has(key)) return this.cache.get(key)
    const port = await this.ensure()
    let wav
    if (modelId === 'supertonic-3') {
      wav = await postJson(port, '/v1/tts', {
        text: clean,
        voice,
        lang: 'en',
        steps: 8,
        speed,
        response_format: 'wav',
      }, 240000)
    } else {
      const query = new URLSearchParams({ text: clean, voice, speed: String(speed) })
      wav = await requestBuffer(port, '/tts?' + query.toString())
    }
    this.cache.set(key, wav)
    if (this.cache.size > CACHE_LIMIT) this.cache.delete(this.cache.keys().next().value)
    return wav
  }

  stop() {
    for (const entry of this.servers.values()) {
      try { entry.child.kill() } catch { /* noop */ }
    }
    this.servers.clear()
  }
}
