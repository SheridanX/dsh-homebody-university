import React, { useEffect, useRef, useState } from 'react'
import { Icon } from './icons.jsx'
import { Badge, Button, ProgressBar, SectionTitle } from './common.jsx'
import { fetchTtsCatalog, fetchTtsInstall, installTtsModel, selectTtsModel, ttsPreviewUrl } from './ttsClient.js'
import { resetNeuralTtsStatus } from './neuralTts.js'
import { stopPlayback } from './playback.js'

const SAMPLE = 'Good morning. The workshop starts at half past nine, and the room is on the second floor.'

function ModelRow({ model, active, busy, onUse, onInstall, installRunning }) {
  const states = []
  if (model.recommended) states.push(<Badge key="rec" tone="blue">推荐</Badge>)
  if (model.installed) states.push(<Badge key="in" tone="green">已安装</Badge>)
  if (active) states.push(<Badge key="cur" tone="green">正在使用</Badge>)
  return (
    <div
      style={{
        display: 'flex', gap: 12, alignItems: 'flex-start', justifyContent: 'space-between',
        padding: '12px 0', borderBottom: '1px solid var(--dsw-alias-border-l2)',
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: 12.5 }}>{model.name}</strong>
          <span style={{ color: 'var(--dsw-alias-label-tertiary)', fontSize: 10.5 }}>
            {model.params} · {model.license} · {model.size}
          </span>
          {states}
        </div>
        <p style={{ margin: '3px 0 0', color: 'var(--dsw-alias-label-tertiary)', fontSize: 10.5, lineHeight: 1.55 }}>
          {model.tagline}
        </p>
      </div>
      <div style={{ flex: '0 0 auto' }}>
        {model.id === 'system' ? (
          <Button size="sm" variant={active ? 'ghost' : 'secondary'} disabled={busy || active} onClick={onUse}>
            {active ? '当前' : '使用系统语音'}
          </Button>
        ) : model.installed ? (
          <Button size="sm" variant={active ? 'ghost' : 'secondary'} disabled={busy || active} onClick={onUse}>
            {active ? '正在使用' : '切换到这个模型'}
          </Button>
        ) : (
          <Button size="sm" variant="secondary" disabled={busy || installRunning} onClick={onInstall}>
            下载并启用
          </Button>
        )}
      </div>
    </div>
  )
}

export function VoiceSettings({ notify }) {
  const [catalog, setCatalog] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [voice, setVoice] = useState('')
  const [previewing, setPreviewing] = useState(false)
  const audioRef = useRef(null)
  const timerRef = useRef(null)

  const load = async () => {
    try {
      const data = await fetchTtsCatalog()
      setCatalog(data)
      setError('')
      setVoice(current => current || data.selected?.voice || '')
      return data
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause))
      return null
    }
  }

  useEffect(() => { void load(); return () => { if (timerRef.current) clearTimeout(timerRef.current); try { audioRef.current?.pause?.() } catch { /* noop */ } } }, [])

  useEffect(() => {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null }
    if (!catalog || catalog.install?.state !== 'running') return undefined
    timerRef.current = setTimeout(async () => {
      try {
        const state = await fetchTtsInstall()
        if (state?.install) {
          setCatalog(previous => previous ? { ...previous, install: state.install } : previous)
          if (state.install.state !== 'running') {
            resetNeuralTtsStatus()
            await load()
            if (notify) notify(state.install.state === 'done' ? '语音模型已就绪' : (state.install.message || '语音模型安装失败'), state.install.state === 'done' ? 'success' : 'error')
          }
        }
      } catch { /* keep polling on a transient failure */ }
      timerRef.current = null
    }, 1500)
    return () => { if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null } }
  }, [catalog, load, notify])

  const startInstall = async (modelId) => {
    setBusy(true)
    try {
      const data = await installTtsModel(modelId)
      setCatalog(previous => previous ? { ...previous, install: data.install } : previous)
      if (notify) notify('开始下载语音模型，大约需要几分钟')
    } catch (cause) {
      if (notify) notify(cause instanceof Error ? cause.message : String(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  const switchModel = async (modelId, nextVoice) => {
    setBusy(true)
    try {
      await selectTtsModel(modelId, nextVoice || voice)
      resetNeuralTtsStatus()
      await load()
    } catch (cause) {
      if (notify) notify(cause instanceof Error ? cause.message : String(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  const changeVoice = async (nextVoice) => {
    setVoice(nextVoice)
    if (!catalog?.selected?.model || catalog.selected.model === 'system') return
    try {
      await selectTtsModel(catalog.selected.model, nextVoice)
      resetNeuralTtsStatus()
      const data = await fetchTtsCatalog()
      setCatalog(data)
    } catch (cause) {
      if (notify) notify(cause instanceof Error ? cause.message : String(cause), 'error')
    }
  }

  const preview = async () => {
    if (!catalog || catalog.selected?.model === 'system') {
      if (notify) notify('当前是系统语音；下载本地模型后可以试听', 'error')
      return
    }
    try {
      stopPlayback()
      audioRef.current?.pause?.()
      setPreviewing(true)
      const audio = new Audio(ttsPreviewUrl(SAMPLE, voice || catalog.selected?.voice))
      audioRef.current = audio
      audio.onended = () => setPreviewing(false)
      audio.onerror = () => { setPreviewing(false); if (notify) notify('试听失败：语音服务暂时不可用', 'error') }
      await audio.play().catch(() => { setPreviewing(false); if (notify) notify('浏览器阻止了播放，请再点一次', 'error') })
    } catch {
      setPreviewing(false)
    }
  }

  const install = catalog?.install || { state: 'idle' }
  const selected = catalog?.selected || { model: 'system', voice: null }
  const selectedModel = (catalog?.models || []).find(model => model.id === selected.model)
  const voices = selectedModel?.voices || []
  const installRunning = install.state === 'running'

  return (
    <section className="lc-card lc-settings-card">
      <SectionTitle
        title="听力语音"
        subtitle="听力练习的朗读声音，可随时更换；模型在本机运行，文字不上传"
        icon="volume"
        action={<Badge tone={selectedModel && selectedModel.installed && selected.model !== 'system' ? 'green' : 'amber'}>{selectedModel && selected.model !== 'system' ? selectedModel.name : '系统语音'}</Badge>}
      />
      {error ? <div className="lc-settings-note"><Icon name="info" size={14} /> 读取语音模型失败：{error}</div> : null}
      {Object.values(install).length && install.state !== 'idle' ? (
        <div style={{ padding: '10px 0 4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 10.5, color: 'var(--dsw-alias-label-secondary)', marginBottom: 5 }}>
            <span>{install.message || '准备中…'}</span>
            <span>{Math.round((install.progress || 0) * 100)}%</span>
          </div>
          <ProgressBar value={Math.round((install.progress || 0) * 100)} height={5} />
        </div>
      ) : null}
      <div style={{ marginTop: 4 }}>
        {(catalog?.models || []).map(model => (
          <ModelRow
            key={model.id}
            model={model}
            active={selected.model === model.id}
            busy={busy}
            installRunning={installRunning}
            onUse={() => void switchModel(model.id, model.voices[0]?.id)}
            onInstall={() => void startInstall(model.id)}
          />
        ))}
      </div>
      {voices.length ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          <label htmlFor="lc-tts-voice" style={{ fontSize: 11, color: 'var(--dsw-alias-label-secondary)' }}>音色</label>
          <select
            id="lc-tts-voice"
            value={voice || selected.voice || ''}
            disabled={busy}
            onChange={(event) => void changeVoice(event.target.value)}
            style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid var(--dsw-alias-border-l2)', background: 'var(--dsw-alias-bg-layer-1)', color: 'var(--dsw-alias-label-primary)' }}
          >
            {voices.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <Button size="sm" variant="secondary" icon={previewing ? 'stop' : 'volume'} onClick={() => void preview()} disabled={busy}>
            {previewing ? '播放中…' : '试听'}
          </Button>
        </div>
      ) : null}
      <div className="lc-settings-note">
        <Icon name="info" size={14} />
        语音模型可以随时更换；下载只发生一次，之后离线可用。更大的情感模型（如 Chatterbox、IndexTTS）需要 GPU 和数 GB 权重，暂未内置。
      </div>
    </section>
  )
}
