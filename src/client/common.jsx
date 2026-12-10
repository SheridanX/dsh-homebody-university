import React, { useEffect, useRef, useState } from 'react'
import { Icon } from './icons.jsx'

export function cx(...parts) {
  return parts.filter(Boolean).join(' ')
}

export function Button({ children, variant = 'primary', size = 'md', icon, className = '', ...rest }) {
  return (
    <button type="button" className={cx('lc-btn', 'lc-btn-' + variant, 'lc-btn-' + size, className)} {...rest}>
      {icon ? <Icon name={icon} size={size === 'sm' ? 15 : 17} /> : null}
      <span>{children}</span>
    </button>
  )
}

export function IconButton({ icon, label, className = '', size = 18, ...rest }) {
  return (
    <button type="button" className={cx('lc-icon-btn', className)} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={size} />
    </button>
  )
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  return <span className={cx('lc-badge', 'lc-badge-' + tone, className)}>{children}</span>
}

export function ProgressRing({ value = 0, size = 72, stroke = 6, children, tone = 'blue' }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  return (
    <div className={cx('lc-ring', 'lc-ring-' + tone)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeOpacity="0.13" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - safe / 100)}
          transform={'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')'} className="lc-ring-value" />
      </svg>
      <div className="lc-ring-label">{children ?? <span>{Math.round(safe)}<small>%</small></span>}</div>
    </div>
  )
}

export function ProgressBar({ value = 0, tone = 'blue', height = 6 }) {
  return (
    <div className={cx('lc-progress', 'lc-tone-' + tone)} style={{ height }} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin="0" aria-valuemax="100">
      <span style={{ width: Math.max(0, Math.min(100, value)) + '%' }} />
    </div>
  )
}

export function SectionTitle({ title, subtitle, action, icon }) {
  return (
    <div className="lc-section-title">
      <div className="lc-section-heading">
        {icon ? <span className="lc-section-icon"><Icon name={icon} size={18} /></span> : null}
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      </div>
      {action ? <div className="lc-section-action">{action}</div> : null}
    </div>
  )
}

export function EmptyState({ icon = 'spark', title, body, action }) {
  return (
    <div className="lc-empty">
      <div className="lc-empty-icon"><Icon name={icon} size={34} /></div>
      <h3>{title}</h3>
      {body ? <p>{body}</p> : null}
      {action ? <div className="lc-empty-action">{action}</div> : null}
    </div>
  )
}

export function Modal({ open, title, subtitle, onClose, children, footer, width = 720, className = '' }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  useEffect(() => { closeRef.current = onClose }, [onClose])
  useEffect(() => {
    if (!open) return undefined
    const previous = document.activeElement
    const onKey = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); closeRef.current?.() }
      if (event.key !== 'Tab' || !ref.current) return
      const focusable = ref.current.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    const timer = setTimeout(() => {
      const target = ref.current?.querySelector('[data-autofocus], input, button, textarea, select')
      target?.focus?.()
    }, 40)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [open])
  if (!open) return null
  return (
    <div className="lc-modal-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.() }}>
      <div ref={ref} className={cx('lc-modal', className)} style={{ maxWidth: width }} role="dialog" aria-modal="true" aria-labelledby="lc-modal-title">
        <div className="lc-modal-head">
          <div>
            <h2 id="lc-modal-title">{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <IconButton icon="close" label="关闭" onClick={onClose} />
        </div>
        <div className="lc-modal-body">{children}</div>
        {footer ? <div className="lc-modal-foot">{footer}</div> : null}
      </div>
    </div>
  )
}

export function Toast({ toast, onClose }) {
  const timer = useRef(null)
  useEffect(() => {
    if (!toast) return undefined
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onClose?.(), 4200)
    return () => clearTimeout(timer.current)
  }, [toast, onClose])
  if (!toast) return null
  return (
    <div className={cx('lc-toast', 'lc-toast-' + (toast.tone || 'success'))} role="status">
      <span className="lc-toast-icon"><Icon name={toast.tone === 'error' ? 'info' : 'check'} size={16} /></span>
      <span>{toast.message}</span>
      <button type="button" className="lc-toast-close" aria-label="关闭提示" onClick={onClose}><Icon name="close" size={14} /></button>
    </div>
  )
}

export function Tabs({ items, value, onChange, className = '' }) {
  return (
    <div className={cx('lc-tabs', className)} role="tablist">
      {items.map(item => (
        <button type="button" key={item.id} role="tab" aria-selected={value === item.id}
          className={cx('lc-tab', value === item.id && 'is-active')} onClick={() => onChange(item.id)}>
          {item.icon ? <Icon name={item.icon} size={15} /> : null}
          <span>{item.label}</span>
          {item.count !== undefined ? <em>{item.count}</em> : null}
        </button>
      ))}
    </div>
  )
}

export function SubjectBadge({ subject, compact = false }) {
  return (
    <span className={cx('lc-subject-badge', 'lc-subject-' + subject.color, compact && 'is-compact')}>
      <span className="lc-subject-dot" />
      {subject.name}
    </span>
  )
}

export function Avatar({ name, color = 'blue', size = 40 }) {
  const initial = String(name || '学').trim().slice(0, 1)
  return <span className={cx('lc-avatar', 'lc-avatar-' + color)} style={{ width: size, height: size, fontSize: size * 0.38 }}>{initial}</span>
}

export function Sparkline({ values = [], height = 38, tone = 'blue' }) {
  const max = Math.max(1, ...values)
  const points = values.map((value, index) => {
    const x = values.length <= 1 ? 0 : (index / (values.length - 1)) * 100
    const y = height - (value / max) * (height - 4) - 2
    return x.toFixed(2) + ',' + y.toFixed(2)
  }).join(' ')
  return (
    <svg className={cx('lc-sparkline', 'lc-tone-' + tone)} width="100%" height={height} viewBox={'0 0 100 ' + height} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}


export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidCatch(error, info) {
    console.error('[homebody-university] UI error', error, info)
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="lc-root lc-loading">
        <div className="lc-empty-icon"><Icon name="info" size={30} /></div>
        <h2>界面遇到了一点问题</h2>
        <p>学习数据仍然保存在本地。刷新页面即可重新进入；如果问题持续，请打开控制台查看错误。</p>
        <Button icon="refresh" onClick={() => window.location.reload()}>刷新页面</Button>
      </div>
    )
  }
}

export function formatMinutes(minutes) {
  const value = Math.max(0, Number(minutes) || 0)
  if (value < 60) return value + ' 分钟'
  const hours = Math.floor(value / 60)
  const rest = value % 60
  return rest ? hours + ' 小时 ' + rest + ' 分钟' : hours + ' 小时'
}

export function relativeDate(value) {
  if (!value) return ''
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const date = new Date(value); date.setHours(0, 0, 0, 0)
  const diff = Math.round((today - date) / 86_400_000)
  if (diff === 0) return '今天'
  if (diff === 1) return '昨天'
  if (diff === 2) return '前天'
  if (diff > 2 && diff < 7) return diff + ' 天前'
  return (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日'
}
