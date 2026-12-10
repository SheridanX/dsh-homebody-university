import React, { useEffect, useRef, useState } from 'react'
import { useApp } from './App.jsx'
import { Icon } from './icons.jsx'
import { Badge, Button, SectionTitle, cx } from './common.jsx'
import { neuralTtsStatus } from './neuralTts.js'

const WEEKDAY_OPTIONS = [{ id: 1, label: '一' }, { id: 2, label: '二' }, { id: 3, label: '三' }, { id: 4, label: '四' }, { id: 5, label: '五' }, { id: 6, label: '六' }, { id: 7, label: '日' }]

export function SettingsView() {
  const { t, state, student, books, mode, saveStatus, exportData, importData, resetAll, removeDemo, updateStudent, notify, persistence } = useApp()
  const [tts, setTts] = useState({ available: false, checking: true })
  useEffect(() => { let alive = true; neuralTtsStatus(persistence).then(status => { if (alive) setTts({ ...status, checking: false }) }).catch(() => { if (alive) setTts({ available: false, checking: false }) }); return () => { alive = false } }, [persistence])
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const weekdays = student?.weekdays || [1, 3, 5]

  const toggleDay = (id) => {
    if (!student) return
    const next = weekdays.includes(id) ? weekdays.filter(day => day !== id) : [...weekdays, id].sort((a, b) => a - b)
    if (!next.length) { notify('至少保留一个学习日', 'error'); return }
    updateStudent(student.id, { weekdays: next })
  }

  const handleImport = async (file) => {
    if (!file) return
    setBusy(true)
    await importData(file)
    setBusy(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="lc-page">
      <div className="lc-page-head">
        <div>
          <div className="lc-eyebrow">设置 / SETTINGS</div>
          <h1>家里蹲大学设置</h1>
          <p>管理本地数据库、学习节奏和学生档案。</p>
        </div>
        <div className="lc-page-head-actions"><Badge tone="green">插件版本 1.0</Badge></div>
      </div>

      <div className="lc-settings-grid">
        <section className="lc-card lc-settings-card">
          <SectionTitle title={t('storage')} subtitle={mode === 'host' ? '数据写入本机 DSH 目录，可随备份迁移' : '数据保存在浏览器 IndexedDB，可导出迁移'} icon="brain" />
          <div className="lc-storage-banner">
            <div className={cx('lc-storage-icon', mode === 'host' ? 'is-host' : 'is-local')}><Icon name="brain" size={22} /></div>
            <div>
              <strong>{mode === 'host' ? t('hostMode') : t('localMode')}</strong>
              <p>{mode === 'host' ? '课程、作业、答案和评估结果均在本地持久化，刷新或重启后仍可调取。' : '当前页面没有连接到 Host 数据库，正在使用浏览器数据库。数据仍可导出迁移。'}</p>
            </div>
            <Badge tone={saveStatus === 'error' ? 'red' : saveStatus === 'saving' ? 'amber' : 'green'}>
              {saveStatus === 'saving' ? '保存中' : saveStatus === 'error' ? '保存异常' : '已同步'}
            </Badge>
          </div>
          <div className="lc-data-stats">
            <div><strong>{state.students.length}</strong><span>学生档案</span></div>
            <div><strong>{state.courses.length}</strong><span>课程</span></div>
            <div><strong>{state.lessons.length}</strong><span>课时</span></div>
            <div><strong>{state.attempts.length}</strong><span>作业记录</span></div>
            <div><strong>{books.length}</strong><span>书籍</span></div>
          </div>
          <div className="lc-settings-actions">
            <Button icon="download" onClick={() => void exportData()}>导出备份</Button>
            <Button variant="ghost" icon="upload" onClick={() => inputRef.current?.click()} disabled={busy}>{busy ? '导入中…' : '导入备份'}</Button>
            <input ref={inputRef} type="file" accept=".json,application/json" hidden onChange={(event) => void handleImport(event.target.files?.[0])} />
          </div>
          <p className="lc-settings-hint">{t('importHint')} 备份包含学习状态、全部课时、答案、评估和书籍正文。</p>
        </section>

        <section className="lc-card lc-settings-card">
          <SectionTitle title="学习节奏" subtitle={student ? student.name + ' 的默认安排' : '创建学生后可设置'} icon="calendar" />
          {student ? (
            <>
              <div className="lc-field"><span>{t('scheduleDays')}</span>
                <div className="lc-weekday-picker">
                  {WEEKDAY_OPTIONS.map(day => (
                    <button type="button" key={day.id} className={cx('lc-weekday', weekdays.includes(day.id) && 'is-active')} onClick={() => toggleDay(day.id)}>周{day.label}</button>
                  ))}
                </div>
              </div>
              <div className="lc-field"><span>{t('sessionMinutes')}</span>
                <div className="lc-segment">
                  {[20, 30, 40, 60].map(value => (
                    <button type="button" key={value} className={cx(student.minutesPerDay === value && 'is-active')} onClick={() => updateStudent(student.id, { minutesPerDay: value })}>{value} 分钟</button>
                  ))}
                </div>
              </div>
              <div className="lc-settings-note"><Icon name="info" size={14} /> 排课时会按这些偏好生成新的学习计划，不会改动已经生成的课程。</div>
            </>
          ) : <p className="lc-muted">还没有学生档案。</p>}
        </section>

        <section className="lc-card lc-settings-card">
          <SectionTitle title="听力和口语" subtitle="本地神经语音 + 浏览器识别" icon="mic" />
          <div className="lc-capability-row">
            <div><strong>听力播放</strong><p>优先使用本地 Kokoro-82M（ONNX、CPU，Apache 2.0）神经语音，支持音色和语速；服务未启动时回退系统语音。文字不会上传。</p></div>
            <Badge tone={tts.available ? 'green' : 'amber'}>{tts.checking ? '检测中' : tts.available ? 'Kokoro 已就绪' : '系统语音'}</Badge>
          </div>
          <div className="lc-capability-row">
            <div><strong>口语自动评分</strong><p>依赖浏览器或桌面壳的语音识别服务。可用时识别目标句并比对；不可用时仍可录音回放和自评。</p></div>
            <Badge tone="amber">视环境而定</Badge>
          </div>
          <div className="lc-settings-note"><Icon name="info" size={14} /> 当前版本不做实时语音对话，也不会把录音上传到第三方。</div>
        </section>

        <section className="lc-card lc-settings-card lc-danger-card">
          <SectionTitle title={t('danger')} subtitle="这些操作会改变本地数据" icon="info" />
          {student?.demo || state.students.some(item => item.demo) ? (
            <div className="lc-danger-row">
              <div><strong>{t('removeDemo')}</strong><p>删除示例学生和它的全部课程、作业记录。</p></div>
              <Button variant="ghost" onClick={() => { if (window.confirm('确定删除示例档案及其学习数据吗？')) removeDemo() }}>删除示例</Button>
            </div>
          ) : null}
          <div className="lc-danger-row">
            <div><strong>{t('reset')}</strong><p>{t('confirmReset')}</p></div>
            <Button variant="danger" onClick={() => { if (window.confirm(t('confirmReset'))) resetAll() }}>{t('reset')}</Button>
          </div>
          <div className="lc-settings-note"><Icon name="info" size={14} /> 清空数据前建议先导出备份。书籍正文也会一起删除。</div>
        </section>
      </div>
    </div>
  )
}
