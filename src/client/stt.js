/**
 * Optional local speech recognition through DSH's speech service.
 *
 * The plugin never talks to a cloud recognizer: the Host resolves the
 * `speechToText` service that DSH's "voice input" bundle mounts, and the
 * browser sends it a short WAV (see wav.js). When that bundle is absent the
 * hook reports `supported: false` and every caller keeps its own fallback.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { base64FromBytes, wavFromBlob } from './wav.js'

const ACTIVE_PHASES = new Set(['downloading', 'checking', 'loading', 'waking', 'cancelling', 'preparing'])

function summarize(status) {
  const providers = Array.isArray(status?.providers) ? status.providers : []
  const selectedId = status?.selection?.providerId
  const provider = providers.find(item => item.id === selectedId) || providers[0] || null
  const preparation = provider && provider.preparation ? provider.preparation : null
  const phase = preparation?.phase || 'unprepared'
  const total = Number(preparation?.totalBytes) || 0
  const done = Number(preparation?.completedBytes) || 0
  return {
    supported: Boolean(status?.available && provider),
    providerId: provider ? provider.id : null,
    providerName: provider ? (provider.name || provider.id) : '',
    phase,
    busy: ACTIVE_PHASES.has(phase),
    ready: phase === 'ready' || phase === 'standby',
    error: phase === 'failed' ? (preparation?.message || '本地识别准备失败') : '',
    progress: phase === 'downloading'
      ? { done, total, percent: total > 0 ? Math.min(99, Math.round((done / total) * 100)) : 0, resource: preparation?.resource || '' }
      : null,
  }
}

const EMPTY = {
  supported: false, providerId: null, providerName: '', phase: 'unprepared',
  busy: false, ready: false, error: '', progress: null, preparing: false,
}

export function useHostStt(persistence) {
  const [state, setState] = useState(EMPTY)
  const mountedRef = useRef(true)

  const refresh = useCallback(async () => {
    if (!persistence || typeof persistence.sttStatus !== 'function') return null
    try {
      const status = await persistence.sttStatus()
      if (!mountedRef.current) return null
      const next = summarize(status)
      setState(previous => ({ ...previous, ...next }))
      return next
    } catch {
      return null
    }
  }, [persistence])

  useEffect(() => {
    mountedRef.current = true
    void refresh()
    return () => { mountedRef.current = false }
  }, [refresh])

  useEffect(() => {
    if (!state.supported) return undefined
    if (!state.busy && !state.preparing) return undefined
    const timer = setInterval(() => { void refresh() }, 1500)
    return () => clearInterval(timer)
  }, [state.supported, state.busy, state.preparing, refresh])

  const prepare = useCallback(async () => {
    setState(previous => ({ ...previous, preparing: true, error: '' }))
    try {
      await persistence.sttPrepare()
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setState(previous => ({ ...previous, preparing: false, error: message }))
      return
    }
    const next = await refresh()
    if (next && !next.busy) setState(previous => ({ ...previous, preparing: false }))
  }, [persistence, refresh])

  const transcribe = useCallback(async (blob, language = 'en') => {
    const wav = await wavFromBlob(blob)
    const data = await persistence.sttTranscribe(base64FromBytes(wav), language)
    return data && typeof data.text === 'string' ? data.text : ''
  }, [persistence])

  return { ...state, prepare, transcribe, refresh }
}
