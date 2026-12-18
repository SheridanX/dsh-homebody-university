/**
 * Browser-side bridge to the local Kokoro service.
 *
 * Preferred path: the DSH host route (same origin). If the currently loaded
 * host plugin does not expose /tts yet, fall back to the loopback helper that
 * the desktop startup shortcut keeps on port 18888. Returning null lets callers
 * fall back to system Web Speech without breaking.
 */
const DIRECT_BASE = 'http://127.0.0.1:18888'
const DIRECT_VOICES = [
  { id: 'af_heart', name: 'Heart · 美式女声（自然）' },
  { id: 'af_bella', name: 'Bella · 美式女声（明亮）' },
  { id: 'af_nicole', name: 'Nicole · 美式女声（轻声）' },
  { id: 'am_michael', name: 'Michael · 美式男声' },
  { id: 'bf_emma', name: 'Emma · 英式女声' },
  { id: 'bm_george', name: 'George · 英式男声' },
]
let statusPromise = null
let directBase = ''
// Only one Kokoro audio element may sound at a time, even when a caller
// constructs playback directly instead of going through playback.js.
let activeAudio = null

export function resetNeuralTtsStatus() {
  statusPromise = null
  directBase = ''
}

async function directAvailable() {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 2500)
    const response = await fetch(DIRECT_BASE + '/health', { signal: controller.signal, cache: 'no-store' })
    clearTimeout(timer)
    if (!response.ok) return false
    const data = await response.json()
    if (!data?.ok) return false
    directBase = DIRECT_BASE
    return true
  } catch { return false }
}

export async function neuralTtsStatus(persistence) {
  if (!statusPromise) {
    statusPromise = (async () => {
      if (persistence?.ttsStatus) {
        try {
          const host = await persistence.ttsStatus()
          if (host?.available) return { ...host, base: 'host' }
        } catch { /* host route may be from an older plugin build */ }
      }
      if (await directAvailable()) return { available: true, base: 'direct', voices: DIRECT_VOICES, model: 'Kokoro-82M', voice: 'af_heart' }
      return { available: false, reason: '本地 Kokoro 服务未启动' }
    })()
  }
  const status = await statusPromise
  if (!status.available) statusPromise = null
  return status
}

function makeUrl(persistence, spoken, options = {}) {
  const query = new URLSearchParams({ text: String(spoken || '').slice(0, 2000), voice: options.voice || 'af_heart', speed: String(options.speed || 0.92) })
  if (directBase) return directBase + '/tts?' + query.toString()
  return persistence.ttsUrl(spoken, { voice: options.voice, speed: options.speed })
}

export async function playNeural(persistence, spoken, options = {}) {
  const status = await neuralTtsStatus(persistence)
  if (!status.available) return null
  // Never let a slow first click stack a second voice on top of the first.
  stopNeural(activeAudio)
  activeAudio = null
  const audio = new Audio(makeUrl(persistence, spoken, options))
  audio.preload = 'auto'
  audio.onended = () => {
    if (activeAudio === audio) activeAudio = null
    options.onEnd?.()
  }
  audio.onerror = () => {
    if (activeAudio === audio) activeAudio = null
    options.onError?.(new Error('本地 Kokoro 音频加载失败'))
  }
  try {
    await audio.play()
  } catch (error) {
    stopNeural(audio)
    options.onError?.(error instanceof Error ? error : new Error(String(error)))
    return null
  }
  activeAudio = audio
  return audio
}

export function stopNeural(audio) {
  if (audio && activeAudio === audio) activeAudio = null
  if (!audio) return
  try { audio.pause() } catch { /* noop */ }
  try { audio.removeAttribute('src'); audio.load() } catch { /* noop */ }
}
