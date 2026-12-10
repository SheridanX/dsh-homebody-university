/**
 * Small SpeechSynthesis wrapper tuned for English study material.
 *
 * Chrome/Electron clips the first phoneme when speak() is called immediately
 * after cancel(). We cancel, wait a short pre-roll, split the text into
 * sentences, and queue each utterance with a small pause. That clips far less,
 * sounds less like one long robotic block, and gives the learner time between
 * ideas. Voice selection prefers installed neural/natural English voices.
 */

let generation = 0

export function stopSpeech() {
  generation += 1
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try { window.speechSynthesis.cancel() } catch { /* noop */ }
  }
}

export function englishVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return []
  return window.speechSynthesis.getVoices()
    .filter(voice => /^en(-|$)/i.test(voice.lang))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a))
}

function scoreVoice(voice) {
  const name = voice.name || ''
  let score = 0
  if (/natural|neural/i.test(name)) score += 100
  if (/google/i.test(name)) score += 80
  if (/aria|jenny|guy|samantha|serena|daniel|karen|moira|ava|allison|susan|tom/i.test(name)) score += 50
  if (/en-US/i.test(voice.lang)) score += 15
  if (voice.localService === false) score += 10
  if (/david|zira|mark|hazel/i.test(name)) score -= 20
  return score
}

export function pickVoice(preferredName) {
  const voices = englishVoices()
  if (!voices.length) return undefined
  if (preferredName) {
    const exact = voices.find(voice => voice.name === preferredName)
    if (exact) return exact
  }
  return voices[0]
}

export function splitSentences(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z"'])/)
    .map(sentence => sentence.trim())
    .filter(Boolean)
}

/**
 * Speak text with a natural-ish cadence.
 * @param {string} text
 * @param {{rate?: number, voiceName?: string, onStart?: Function, onEnd?: Function, onError?: Function}} options
 */
export function speakText(text, options = {}) {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    options.onError?.(new Error('当前环境不支持语音合成'))
    return () => {}
  }
  const my = ++generation
  const synth = window.speechSynthesis
  try { synth.cancel() } catch { /* noop */ }
  const sentences = splitSentences(text)
  const voice = pickVoice(options.voiceName)
  let index = 0
  let stopped = false

  const next = () => {
    if (stopped || my !== generation) return
    if (index >= sentences.length) { options.onEnd?.(); return }
    const sentence = sentences[index++]
    const utterance = new SpeechSynthesisUtterance(' ' + sentence)
    utterance.lang = voice?.lang || 'en-US'
    if (voice) utterance.voice = voice
    utterance.rate = options.rate ?? 0.92
    utterance.pitch = 1.02
    utterance.volume = 1
    utterance.onstart = () => { if (index === 1) options.onStart?.() }
    utterance.onend = () => { if (my === generation && index < sentences.length) setTimeout(next, 180) }
    utterance.onerror = (event) => {
      if (event.error === 'interrupted' || event.error === 'canceled') return
      options.onError?.(new Error(event.error || '语音合成失败'))
    }
    synth.speak(utterance)
  }

  // The pre-roll is the actual fix for the first-syllable cut.
  const timer = setTimeout(next, 220)
  return () => {
    stopped = true
    clearTimeout(timer)
    if (my === generation) stopSpeech()
  }
}
