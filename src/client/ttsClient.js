/**
 * Browser helpers for the local voice-model manager.
 * These talk to the plugin's own Host routes directly (same origin) so the
 * settings UI does not need to go through the learning-state store.
 */

const API = '/homebody-university/api'

async function call(path, options = {}) {
  const response = await fetch(API + path, {
    cache: 'no-store',
    headers: { 'content-type': 'application/json', ...(options.headers || {}) },
    ...options,
  })
  const raw = await response.text()
  let payload = null
  try { payload = raw ? JSON.parse(raw) : null } catch { payload = null }
  if (!response.ok || (payload && payload.ok === false)) {
    throw new Error(payload?.error || ('本地语音服务返回 HTTP ' + response.status))
  }
  return payload
}

export function fetchTtsCatalog() {
  return call('/tts/models')
}

export function fetchTtsInstall() {
  return call('/tts/install')
}

export function installTtsModel(model) {
  return call('/tts/install', { method: 'POST', body: JSON.stringify({ model }) })
}

export function selectTtsModel(model, voice) {
  return call('/tts/select', { method: 'POST', body: JSON.stringify({ model, voice }) })
}

export function ttsPreviewUrl(text, voice, speed = 1) {
  const query = new URLSearchParams({ text: String(text || '').slice(0, 400), voice: voice || '', speed: String(speed) })
  return API + '/tts?' + query.toString()
}
