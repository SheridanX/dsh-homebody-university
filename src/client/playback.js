/**
 * One shared audio channel for the whole plugin.
 *
 * Listening material, vocabulary words, placement audio, the assessment
 * player, and the voice preview all go through `playClip`. Two rules keep them
 * from overlapping:
 *
 *  1. starting a clip stops the previous clip first (including a clip whose
 *     audio is still being generated on the Host), and
 *  2. every clip owns a stable id, so a component can tell whether it is the
 *     one currently playing instead of trusting a stale local boolean.
 *
 * The id is what the UI binds to; `playClip` never resolves into a second
 * concurrent playback. This is what fixes "clicking the play button twice
 * while it is still loading starts two voices".
 */
import { useSyncExternalStore } from 'react'
import { speakText, stopSpeech } from './speech.js'
import { playNeural, stopNeural } from './neuralTts.js'

let activeId = null
let stopCurrent = null
const listeners = new Set()

function emit() {
  for (const listener of listeners) listener()
}

function setActive(id) {
  if (activeId === id) return
  activeId = id
  emit()
}

function subscribe(listener) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** Active clip id, or null when nothing is playing. */
export function usePlayingId() {
  return useSyncExternalStore(subscribe, () => activeId, () => null)
}

/** Stop whatever is playing (or still loading). Safe to call repeatedly. */
export function stopPlayback() {
  const stop = stopCurrent
  stopCurrent = null
  setActive(null)
  if (stop) {
    try { stop() } catch { /* noop */ }
  }
  stopSpeech()
}

/** Stop only when `id` is the clip that currently owns the channel. */
export function stopPlaybackOf(id) {
  if (!id || activeId !== id) return
  stopPlayback()
}

/**
 * Play one clip, replacing anything already playing.
 *
 * @param {object} persistence Host persistence adapter (TTS URL + status).
 * @param {string} text Text to speak.
 * @param {{id?: string, voice?: string, voiceName?: string, speed?: number, rate?: number, neural?: boolean, onStart?: Function, onEnd?: Function, onError?: Function, unsupportedMessage?: string}} options
 * @returns {Promise<boolean>} true when the clip started.
 */
export async function playClip(persistence, text, options = {}) {
  const spoken = String(text || '').trim()
  if (!spoken) return false
  stopPlayback()
  const id = options.id || ('clip-' + Math.random().toString(36).slice(2))
  let cancelled = false
  let audio = null

  const settle = (error) => {
    if (cancelled) return
    cancelled = true
    if (activeId === id) {
      activeId = null
      stopCurrent = null
      emit()
    }
    if (error) options.onError?.(error)
    else options.onEnd?.()
  }

  stopCurrent = () => {
    cancelled = true
    if (activeId === id) {
      activeId = null
      emit()
    }
    if (audio) stopNeural(audio)
    stopSpeech()
  }

  setActive(id)
  options.onStart?.()

  if (options.neural !== false) {
    const started = await playNeural(persistence, spoken, {
      voice: options.voice,
      speed: options.speed ?? 0.92,
      onEnd: () => settle(),
      // A failed neural load falls through to the system voice instead of
      // leaving the button stuck in a "playing" state.
      onError: () => { audio = null },
    }).catch(() => null)
    audio = started || null
  }
  if (cancelled) {
    if (audio) stopNeural(audio)
    return false
  }
  if (audio) return true

  if (typeof window === 'undefined' || !window.speechSynthesis) {
    settle(new Error(options.unsupportedMessage || '当前环境不支持语音播放'))
    return false
  }
  speakText(spoken, {
    rate: options.rate ?? options.speed ?? 0.92,
    voiceName: options.voiceName,
    onEnd: () => settle(),
    onError: (error) => settle(error instanceof Error ? error : new Error(String(error))),
  })
  return true
}
