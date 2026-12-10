import React, { useMemo, useState } from 'react'
import { useApp } from './App.jsx'
import { Icon, SubjectGlyph } from './icons.jsx'
import { Badge, Button, EmptyState, IconButton, ProgressBar, SectionTitle, SubjectBadge, cx } from './common.jsx'
import { dateKey, formatDateCN, getSubject, monthMatrix, parseDate } from '../engine.js'

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

export function CalendarView() {
  const { state, student, navigate, openLesson, setWizard } = useApp()
  const now = new Date()
  const [cursor, setCursor] = useState(new Date(now.getFullYear(), now.getMonth(), 1))
  const [selected, setSelected] = useState(dateKey(now))
  const lessons = useMemo(() => state.lessons.filter(lesson => lesson.studentId === student?.id), [state.lessons, student?.id])
  const byDate = useMemo(() => {
    const map = new Map()
    for (const lesson of lessons) {
      if (!map.has(lesson.scheduledDate)) map.set(lesson.scheduledDate, [])
      map.get(lesson.scheduledDate).push(lesson)
    }
    for (const list of map.values()) list.sort((a, b) => a.order - b.order)
    return map
  }, [lessons])
  const weeks = useMemo(() => monthMatrix(cursor.getFullYear(), cursor.getMonth()), [cursor])
  const monthPrefix = cursor.getFullYear() + '-' + String(cursor.getMonth() + 1).padStart(2, '0')
  const monthLessons = lessons.filter(lesson => lesson.scheduledDate.startsWith(monthPrefix))
  const completed = monthLessons.filter(lesson => lesson.status === 'completed').length
  const selectedLessons = byDate.get(selected) || []

  if (!student) return <EmptyState icon="user" title="没有学生档案" body="先创建学生，再安排学习日历。" action={<Button onClick={() => setWizard({ mode: 'student' })}>创建档案</Button>} />

  const shiftMonth = (amount) => {
    const next = new Date(cursor.getFullYear(), cursor.getMonth() + amount, 1)
    setCursor(next)
    const today = new Date()
    if (next.getFullYear() === today.getFullYear() && next.getMonth() === today.getMonth()) setSelected(dateKey(today))
    else setSelected(dateKey(new Date(next.getFullYear(), next.getMonth(), 1)))
  }

  return (
    <div className="lc-page">
      <div className="lc-page-head">
        <div>
          <div className="lc-eyebrow">学习日历 / CALENDAR</div>
          <h1>把计划放进每一天</h1>
          <p>{cursor.getFullYear()} 年 {cursor.getMonth() + 1} 月 · 本月 {monthLessons.length} 节课 · 已完成 {completed} 节</p>
        </div>
        <div className="lc-calendar-head-actions">
          <div className="lc-month-switch">
            <IconButton icon="left" label="上个月" onClick={() => shiftMonth(-1)} />
            <button type="button" className="lc-month-label" onClick={() => { const today = new Date(); setCursor(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(dateKey(today)) }}>
              {cursor.getFullYear()} 年 {cursor.getMonth() + 1} 月
            </button>
            <IconButton icon="right" label="下个月" onClick={() => shiftMonth(1)} />
          </div>
          <Button icon="plus" size="sm" onClick={() => setWizard({ mode: 'course' })}>新建计划</Button>
        </div>
      </div>

      <div className="lc-calendar-layout">
        <section className="lc-card lc-calendar-card">
          <div className="lc-calendar-weekdays">{WEEKDAYS.map(day => <span key={day}>周{day}</span>)}</div>
          <div className="lc-calendar-grid">
            {weeks.flat().map(day => {
              const key = dateKey(day)
              const inMonth = day.getMonth() === cursor.getMonth()
              const isToday = key === dateKey(new Date())
              const isSelected = key === selected
              const dayLessons = byDate.get(key) || []
              const dayState = !dayLessons.length ? '' : dayLessons.every(item => item.status === 'completed') ? 'done' : dayLessons.some(item => item.status === 'needs_review' || item.isRemedial) ? 'review' : 'pending'
              return (
                <button type="button" key={key} aria-current={isToday ? 'date' : undefined} aria-label={formatDateCN(key) + '，' + dayLessons.length + ' 个学习任务'} className={cx('lc-calendar-day', !inMonth && 'is-outside', isToday && 'is-today', isSelected && 'is-selected')}
                  onClick={() => setSelected(key)}>
                  <span className="lc-day-number">{day.getDate()}</span>
                  <span className="lc-day-lessons">
                    {dayLessons.slice(0, 2).map(lesson => {
                      const subject = getSubject(lesson.subjectId)
                      return <span key={lesson.id} className={cx('lc-day-chip', 'lc-subject-' + subject.color, 'is-' + lesson.status)} title={lesson.title}>{lesson.title}</span>
                    })}
                    {dayLessons.length > 2 ? <span className="lc-day-more">+{dayLessons.length - 2}</span> : null}
                  </span>
                  {dayLessons.length ? <span className={cx('lc-day-dot', 'is-' + dayState)} /> : null}
                </button>
              )
            })}
          </div>
          <div className="lc-calendar-legend">
            <span><i className="lc-legend-dot pending" /> 待学习</span>
            <span><i className="lc-legend-dot done" /> 已完成</span>
            <span><i className="lc-legend-dot review" /> 待重测 / 强化</span>
          </div>
        </section>

        <section className="lc-card lc-day-panel">
          <div className="lc-day-panel-head">
            <div>
              <span className="lc-eyebrow">{formatDateCN(selected)} · 星期{['日', '一', '二', '三', '四', '五', '六'][parseDate(selected).getDay()]}</span>
              <h2>{selectedLessons.length ? selectedLessons.length + ' 个学习任务' : '留白的一天'}</h2>
            </div>
            {selectedLessons.length ? <Badge tone="blue">{selectedLessons.filter(item => item.status === 'completed').length} / {selectedLessons.length} 完成</Badge> : null}
          </div>
          {selectedLessons.length ? (
            <div className="lc-day-list">
              {selectedLessons.map(lesson => {
                const subject = getSubject(lesson.subjectId)
                return (
                  <button type="button" key={lesson.id} className={cx('lc-day-task', 'lc-subject-' + subject.color)} onClick={() => { if (lesson.status !== 'locked') openLesson(lesson.id) }} disabled={lesson.status === 'locked'}>
                    <span className="lc-day-task-icon"><SubjectGlyph subjectId={subject.id} size={18} /></span>
                    <span className="lc-day-task-copy">
                      <span className="lc-course-meta"><SubjectBadge subject={subject} compact />{lesson.isRemedial ? <Badge tone="amber">强化</Badge> : null}</span>
                      <strong>{lesson.title}</strong>
                      <small>{lesson.moduleTitle} · {lesson.durationMin} 分钟</small>
                    </span>
                    <span className={cx('lc-status-text', 'is-' + lesson.status)}>{lesson.status === 'completed' ? '已完成' : lesson.status === 'needs_review' ? '重测' : lesson.status === 'locked' ? '待解锁' : '开始'}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="lc-soft-empty tall"><Icon name="calendar" size={24} /><p>这一天还没有安排。可以新建学习计划，或从课程目录继续。</p>
              <Button variant="ghost" size="sm" onClick={() => setWizard({ mode: 'course' })}>安排新课程</Button>
            </div>
          )}
          <div className="lc-month-summary">
            <div className="lc-month-summary-ring">
              <span style={{ '--lc-value': (monthLessons.length ? Math.round(completed / monthLessons.length * 100) : 0) + '%' }} />
              <strong>{monthLessons.length ? Math.round(completed / monthLessons.length * 100) : 0}%</strong>
            </div>
            <div><strong>本月完成度</strong><p>{completed} 节完成 · {monthLessons.length - completed} 节待完成</p></div>
          </div>
        </section>
      </div>
    </div>
  )
}
