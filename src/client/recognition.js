/**
 * Browser speech recognition, with the desktop-shell reality baked in.
 *
 * The Web Speech API in Chromium sends audio to an online recognizer. Inside
 * the DSH desktop shell that service is often unreachable, and the API surfaces
 * the failure as `network` — a dead end that used to render as
 * "语音识别暂时不可用: network". Callers get a normalized error here and switch
 * to recording plus a typed transcript, which always works offline.
 */

const MESSAGES = {
  network: '语音识别服务连不上（network）。已切换为录音：先录下你的回答，再把说的话输入答案框即可评分。',
  'not-allowed': '麦克风权限被拒绝，请在系统或浏览器设置里允许麦克风后重试。',
  'service-not-allowed': '当前环境不允许使用语音识别，可以改用录音或直接输入。',
  'audio-capture': '没有找到可用的麦克风，请检查设备后重试。',
  'no-speech': '没有听到声音，再点一次试试。',
  'bad-grammar': '识别服务暂时出错，请重试或直接输入。',
  language: '识别服务不支持这个语言，可以改用录音或直接输入。',
  aborted: '',
  'start-failed': '无法启动语音识别，可以改用录音或直接输入。',
  unsupported: '当前环境没有语音识别服务，可以改用录音或直接输入。',
  'network-online': '语音识别服务暂时不可用，请稍后重试。',
}

export function recognitionSupported() {
  return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
}

export function recordingSupported() {
  return typeof navigator !== 'undefined'
    && Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
    && typeof MediaRecorder !== 'undefined'
}

/**
 * @param {unknown} event SpeechRecognitionErrorEvent or a thrown error.
 * @returns {{code: string, message: string, permission: boolean, fallback: 'record'|'retry'|'none'}}
 */
export function describeRecognitionError(event) {
  const raw = event && typeof event === 'object' ? event : {}
  const code = String(raw.error || raw.code || 'unknown')
  const message = MESSAGES[code] || ('语音识别没有成功（' + code + '）。可以改用录音或直接输入。')
  const fallback = code === 'network' || code === 'service-not-allowed' || code === 'unsupported' || code === 'audio-capture' || code === 'start-failed'
    ? 'record'
    : code === 'aborted'
      ? 'none'
      : 'retry'
  return { code, message, permission: code === 'not-allowed' || code === 'service-not-allowed', fallback }
}

/**
 * Start one recognition attempt.
 *
 * @param {{lang?: string, onTranscript?: (text: string) => void, onState?: (state: 'listening'|'idle') => void, onError?: (info: ReturnType<typeof describeRecognitionError>) => void, onEnd?: () => void}} options
 * @returns {{stop: () => void, abort: () => void}}
 */
export function startRecognition(options = {}) {
  const noop = { stop() {}, abort() {} }
  if (!recognitionSupported()) {
    const info = describeRecognitionError({ code: 'unsupported' })
    options.onError?.(info)
    return noop
  }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const recognition = new Recognition()
  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    options.onState?.('idle')
    options.onEnd?.()
  }
  recognition.lang = options.lang || 'en-US'
  recognition.interimResults = true
  recognition.continuous = false
  recognition.maxAlternatives = 1
  recognition.onstart = () => {
    if (!finished) options.onState?.('listening')
  }
  recognition.onresult = (event) => {
    let text = ''
    for (let index = 0; index < event.results.length; index += 1) {
      const result = event.results[index]
      const alternative = result && result[0]
      if (alternative && alternative.transcript) text += alternative.transcript + ' '
    }
    const trimmed = text.trim()
    if (trimmed) options.onTranscript?.(trimmed)
  }
  recognition.onerror = (event) => {
    const info = describeRecognitionError(event)
    // `aborted` is what our own stop() produces; it is not a user-visible error.
    if (info.code === 'aborted') return
    options.onError?.(info)
  }
  recognition.onend = () => finish()
  try {
    recognition.start()
  } catch (cause) {
    const info = describeRecognitionError(cause)
    options.onError?.(info)
    finish()
    return noop
  }
  return {
    stop() {
      try { recognition.stop() } catch { /* noop */ }
    },
    abort() {
      try { recognition.abort() } catch { /* noop */ }
    },
  }
}
