import React, { useEffect, useState } from 'react'
import { useApp } from './App.jsx'
import { Icon } from './icons.jsx'
import { Badge, Button, Modal, cx } from './common.jsx'
import { BUILD_COMMIT, BUILD_TIME, CLIENT_VERSION, SHORT_COMMIT } from './version.js'
import { neuralTtsStatus } from './neuralTts.js'

function formatTime(value) {
  if (!value) return '—'
  try { return new Date(value).toLocaleString('zh-CN', { hour12: false }) } catch { return value }
}

export function AboutDialog({ open, onClose }) {
  const { persistence, mode, notify } = useApp()
  const [info, setInfo] = useState(null)
  const [tts, setTts] = useState(null)
  const [checking, setChecking] = useState(false)

  const loadInfo = async () => {
    setChecking(true)
    try {
      const next = await persistence.getPluginInfo()
      setInfo(next)
      const audio = await neuralTtsStatus(persistence)
      setTts(audio)
    } catch (error) {
      setInfo({ clientVersion: CLIENT_VERSION, mode, hostError: error instanceof Error ? error.message : String(error) })
      setTts({ available: false })
    } finally {
      setChecking(false)
    }
  }

  useEffect(() => {
    if (!open) return undefined
    setInfo(null)
    setTts(null)
    void loadInfo()
    return undefined
  }, [open, persistence])

  const host = info?.host || null
  const hostVersion = host?.pluginVersion || ''
  const hostStartedAt = host?.startedAt || ''
  const hostBuildTime = hostStartedAt ? new Date(hostStartedAt).getTime() : NaN
  const frontendBuildTime = BUILD_TIME ? new Date(BUILD_TIME).getTime() : NaN
  // A Host that booted before this frontend bundle was built cannot contain the
  // routes the new UI expects, even if the package on disk has a newer version.
  const hostStale = Boolean(Number.isFinite(hostBuildTime) && Number.isFinite(frontendBuildTime) && hostBuildTime + 120000 < frontendBuildTime)
  const mismatch = Boolean(hostVersion && hostVersion !== CLIENT_VERSION)
  const hostMissing = Boolean(info && !host)
  const statusTone = hostMissing || mismatch || hostStale ? 'red' : host ? 'green' : 'amber'
  const statusText = !info || checking ? '检查中…' : hostMissing ? 'Host 未连接 / 旧版本' : hostStale ? 'Host 进程早于当前前端构建' : mismatch ? '客户端与 Host 版本不一致' : host ? '客户端与 Host 一致' : '本地浏览器模式'

  const diagnosis = hostMissing
    ? '当前页面已经加载客户端 ' + CLIENT_VERSION + '，但 Host 没有返回 /version。说明 DSH 还在运行旧的 Host 进程，或者插件尚未正确安装。请完全退出 DSH 后重新打开，不要只按 Ctrl+R。'
    : hostStale
      ? 'Host 进程启动于 ' + formatTime(hostStartedAt) + '，早于当前前端构建时间 ' + formatTime(BUILD_TIME) + '。说明 DSH 主进程没有重启，仍在运行旧 Host；请完全退出 DSH 后重新打开（不是只按 Ctrl+R），否则新页面会调用不到新接口。'
      : mismatch
        ? '前端是 ' + CLIENT_VERSION + '，Host 是 ' + hostVersion + '。说明页面已经更新，但 Host 插件没有更新；请完全退出 DSH 再打开。'
        : host
          ? '客户端和 Host 版本一致，Host 进程也启动于当前前端构建之后，当前代码已经生效。'
          : '当前没有连接 Host，使用浏览器存储模式；版本信息来自客户端构建。'

  const copyDiagnostics = async () => {
    const lines = [
      '家里蹲大学 / Homebody University',
      '客户端版本: ' + CLIENT_VERSION,
      'Host 版本: ' + (hostVersion || (hostMissing ? '未连接' : '未知')),
      'Host 启动时间: ' + (hostStartedAt ? formatTime(hostStartedAt) : '—'),
      'Host 启动早于前端构建: ' + (hostStale ? '是（需要完整重启 DSH）' : '否'),
      '构建提交: ' + BUILD_COMMIT,
      '构建时间: ' + BUILD_TIME,
      '存储模式: ' + (mode === 'host' ? '本地数据库' : '浏览器存储'),
      'Host 路由: ' + (host?.routePrefix || '—'),
      '数据目录: ' + (host?.root || '—'),
      'TTS: ' + (tts?.available ? 'Kokoro 可用' : '系统语音 / 不可用'),
      '诊断: ' + diagnosis,
    ]
    const text = lines.join('\n')
    try {
      await navigator.clipboard.writeText(text)
      notify('诊断信息已复制')
    } catch {
      notify('复制失败，请手动复制页面信息', 'error')
    }
  }

  return (
    <Modal open={open} title="插件信息" subtitle="确认你看到的是哪一版前端和 Host，以及数据写到了哪里。" onClose={onClose} width={720} className="lc-about-modal"
      footer={(
        <div className="lc-about-actions">
          <Button variant="ghost" icon="refresh" onClick={loadInfo} disabled={checking}>重新检查</Button>
          <Button variant="ghost" icon="file" onClick={copyDiagnostics}>复制诊断信息</Button>
          <a className="lc-about-release" href="https://github.com/SheridanX/dsh-homebody-university/releases" target="_blank" rel="noreferrer">打开发布页 <Icon name="arrow" size={13} /></a>
          <Button onClick={onClose}>关闭</Button>
        </div>
      )}>
      <div className="lc-about">
        <div className="lc-about-hero">
          <span className="lc-brand-mark"><Icon name="book" size={22} /></span>
          <div><strong>家里蹲大学</strong><small>Homebody University</small></div>
          <Badge tone="neutral">v{CLIENT_VERSION}</Badge>
        </div>

        <div className="lc-about-status">
          <span className={cx('lc-about-dot', 'is-' + statusTone)} />
          <div><strong>{statusText}</strong><p>{diagnosis}</p></div>
          <Badge tone={statusTone}>{host ? 'Host v' + hostVersion : 'Host —'}</Badge>
        </div>

        <div className="lc-about-grid">
          <div><span>客户端版本</span><strong>v{CLIENT_VERSION}</strong></div>
          <div><span>Host 版本（已加载）</span><strong>{hostVersion ? 'v' + hostVersion : '未连接'}</strong></div>
          <div><span>Host 启动时间</span><strong>{hostStartedAt ? formatTime(hostStartedAt) : '—'}</strong></div>
          <div><span>构建提交</span><strong>{SHORT_COMMIT}</strong></div>
          <div><span>构建时间</span><strong>{formatTime(BUILD_TIME)}</strong></div>
          <div><span>存储模式</span><strong>{mode === 'host' ? '本地数据库' : '浏览器存储'}</strong></div>
          <div><span>Host 路由</span><strong>{host?.routePrefix || '—'}</strong></div>
          <div className="is-wide"><span>数据目录</span><strong className="lc-about-path">{host?.root || '—'}</strong></div>
          <div className="is-wide"><span>语音引擎</span><strong>{tts?.available ? 'Kokoro-82M · ' + (tts.voice || 'af_heart') : '系统语音（Kokoro 未连接）'}</strong></div>
        </div>

        {info?.hostError ? <div className="lc-about-warning"><Icon name="info" size={14} /> Host /version 读取失败：{info.hostError}</div> : null}
        <div className="lc-about-note"><Icon name="info" size={14} /> 如果 Host 启动时间早于前端构建时间，或版本号不一致，说明当前窗口还在用旧 Host。请完全退出 DSH（包括托盘）后重新打开，不要只按 Ctrl+R。</div>
      </div>
    </Modal>
  )
}
