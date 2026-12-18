/**
 * Convert a MediaRecorder blob into the 16 kHz mono PCM16 WAV that local
 * speech recognizers (and DSH's speech service) expect.
 *
 * The browser records webm/opus; decoding it with WebAudio and resampling by
 * hand keeps the whole path offline and dependency-free. Nothing here uploads
 * audio by itself.
 */

function encodeWav(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2)
  const view = new DataView(buffer)
  const writeAscii = (offset, value) => { for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index)) }
  writeAscii(0, 'RIFF')
  view.setUint32(4, 36 + samples.length * 2, true)
  writeAscii(8, 'WAVE')
  writeAscii(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeAscii(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  let offset = 44
  for (let index = 0; index < samples.length; index += 1) {
    const sample = Math.max(-1, Math.min(1, samples[index]))
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true)
    offset += 2
  }
  return new Uint8Array(buffer)
}

function downmix(audioBuffer) {
  const channels = audioBuffer.numberOfChannels
  const length = audioBuffer.length
  const mono = new Float32Array(length)
  for (let channel = 0; channel < channels; channel += 1) {
    const data = audioBuffer.getChannelData(channel)
    for (let index = 0; index < length; index += 1) mono[index] += data[index] / channels
  }
  return mono
}

function resample(mono, fromRate, toRate) {
  if (fromRate === toRate) return mono
  const ratio = fromRate / toRate
  const length = Math.max(1, Math.floor(mono.length / ratio))
  const out = new Float32Array(length)
  for (let index = 0; index < length; index += 1) {
    const position = index * ratio
    const base = Math.floor(position)
    const fraction = position - base
    const current = mono[base] || 0
    const next = mono[base + 1] || current
    out[index] = current + (next - current) * fraction
  }
  return out
}

export async function wavFromBlob(blob, targetRate = 16000) {
  const AudioContextClass = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null
  if (!AudioContextClass) throw new Error('当前环境无法解码录音，请直接输入答案。')
  if (!blob || !blob.size) throw new Error('没有录到声音，请再试一次。')
  const context = new AudioContextClass()
  let decoded
  try {
    decoded = await context.decodeAudioData(await blob.arrayBuffer())
  } catch {
    throw new Error('这段录音解码失败，请重新录一次。')
  } finally {
    try { await context.close() } catch { /* noop */ }
  }
  const samples = resample(downmix(decoded), decoded.sampleRate, targetRate)
  return encodeWav(samples, targetRate)
}

export function base64FromBytes(bytes) {
  const view = new Uint8Array(bytes)
  let binary = ''
  const chunk = 0x2000
  for (let index = 0; index < view.length; index += chunk) {
    binary += String.fromCharCode(...view.subarray(index, index + chunk))
  }
  return btoa(binary)
}
