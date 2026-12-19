import React, { useEffect, useRef, useState } from 'react'
import { Icon } from './icons.jsx'
import { Button, Modal, ProgressBar } from './common.jsx'
import { fetchTtsCatalog, fetchTtsInstall, installTtsModel } from './ttsClient.js'
import { resetNeuralTtsStatus } from './neuralTts.js'

const DISMISS_KEY = 'homebody-university:tts-prompt'

export function TtsSetupModal({ onClose, notify }) {
  const [catalog, setCatalog] = useState(null)
  const [ready, setReady] = useState(false)
  const [install, setInstall] = useState(null)
  const [busy, setBusy] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    let alive = true
    try {
      if (window.localStorage?.getItem(DISMISS_KEY)) { setReady(false); return () => { alive = false } }
    } catch { /* storage blocked: still offer the prompt */ }
    fetchTtsCatalog()
      .then(data => {
        if (!alive) return
        setCatalog(data)
        setInstall(data.install || null)
        setReady(Boolean(data.models && data.models.some(model => model.id === 'supertonic-3' && !model.installed)))
      })
      .catch(() => { if (alive) setReady(false) })
    return () => { alive = false; if (timerRef.current) clearTimeout(timerRef.current) }
  }, [])

  useEffect(() => {
    if (!install || install.state !== 'running') return undefined
    timerRef.current = setTimeout(async () => {
      try {
        const state = await fetchTtsInstall()
        if (state?.install) {
          setInstall(state.install)
          if (state.install.state === 'done') {
            resetNeuralTtsStatus()
            window.localStorage?.setItem(DISMISS_KEY, 'installed')
            if (notify) notify('语音模型已就绪，听力声音已切换')
            setReady(false)
            onClose?.()
          } else if (state.install.state === 'error') {
            if (notify) notify(state.install.message || '语音模型安装失败', 'error')
          }
        }
      } catch { /* retry on the next tick */ }
      timerRef.current = null
    }, 1500)
    return () => { if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null } }
  }, [install, notify, onClose])

  const start = async () => {
    setBusy(true)
    try {
      const data = await installTtsModel('supertonic-3')
      setInstall(data.install)
    } catch (cause) {
      if (notify) notify(cause instanceof Error ? cause.message : String(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  const dismiss = () => {
    try { window.localStorage?.setItem(DISMISS_KEY, 'dismissed') } catch { /* noop */ }
    setReady(false)
    onClose?.()
  }

  if (!ready) return null
  const running = install && install.state === 'running'
  const recommended = (catalog?.models || []).find(model => model.id === 'supertonic-3')
  return (
    <Modal open title="给听力换一个更好的声音" width={560} onClose={dismiss}
      subtitle="现在用的是系统语音；安装本地模型后听力会更自然，而且完全离线"
      footer={(
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={dismiss} disabled={running}>以后再说，用系统语音</Button>
          <Button icon="download" onClick={() => void start()} disabled={busy || running}>
            {running ? '正在下载…' : '下载并启用（推荐）'}
          </Button>
        </div>
      )}
    >
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <p style={{ margin: '0 0 8px', fontSize: 12.5, lineHeight: 1.6 }}>
            推荐 <strong>{recommended ? recommended.name : 'Supertonic 3'}</strong>（{recommended ? recommended.size : '约 500 MB'}，{recommended ? recommended.license : 'MIT'}）：
            {recommended ? recommended.tagline : '最新一代端侧语音模型'}。
          </p>
          <ul style={{ margin: '0 0 8px 18px', padding: 0, fontSize: 11.5, lineHeight: 1.7, color: 'var(--dsw-alias-label-secondary)' }}>
            <li>本机运行，不会把朗读文字或录音上传</li>
            <li>下载一次，之后离线可用；可以在「设置 → 听力语音」里随时更换模型和音色</li>
          </ul>
          {running ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--dsw-alias-label-secondary)', marginBottom: 5 }}>
                <span>{install.message || '准备中…'}</span>
                <span>{Math.round((install.progress || 0) * 100)}%</span>
              </div>
              <ProgressBar value={Math.round((install.progress || 0) * 100)} height={5} />
            </div>
          ) : null}
        </div>
        <div style={{ flex: '0 0 auto', color: 'var(--dsw-alias-state-business-primary)' }}><Icon name="volume" size={28} /></div>
      </div>
      <div style={{ marginTop: 10, fontSize: 10, color: 'var(--dsw-alias-label-tertiary)', display: 'flex', gap: 5, alignItems: 'center' }}>
        <Icon name="info" size={12} /> 需要网络下载约 500 MB；不下载也可以继续用系统语音，之后随时在设置里安装。
      </div>
    </Modal>
  )
}
