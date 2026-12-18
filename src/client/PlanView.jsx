import React, { useMemo } from 'react'
import { useApp } from './App.jsx'
import { Icon, SubjectGlyph } from './icons.jsx'
import { Badge, Button, EmptyState, ProgressBar, SectionTitle, cx } from './common.jsx'
import { courseProgress, currentLesson, dateKey, daysBetween, getSubject, levelLabel, weekdayOf } from '../engine.js'

const STATUS_TONE = { completed: 'green', available: 'blue', locked: 'neutral', needs_review: 'amber', in_progress: 'blue' }
const STATUS_KEY = {
  completed: 'completed', available: 'planStatusAvailable', locked: 'locked',
  needs_review: 'planStatusNeedsReview', in_progress: 'planStatusInProgress',
}

function asDate(value) {
  if (!value) return null
  const date = new Date(value + 'T00:00:00')
  return Number.isNaN(date.getTime()) ? null : date
}

function formatPlanDate(value, lang) {
  const date = asDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'zh-CN', { month: 'short', day: 'numeric' }).format(date)
}

function formatPlanWeekday(value, lang) {
  const date = asDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'zh-CN', { weekday: 'short' }).format(date)
}

/** Weekly study plan: courses overview + lessons grouped as this week / next week / later. */
export function PlanView() {
  const { t, lang, state, student, courses, navigate, openLesson, setWizard } = useApp()

  const weekStart = useMemo(() => {
    const today = new Date()
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    start.setDate(start.getDate() - (weekdayOf(today) - 1))
    return dateKey(start)
  }, [])

  const groupOf = (scheduledDate) => {
    if (!scheduledDate) return 'unscheduled'
    const diff = daysBetween(weekStart, scheduledDate)
    if (diff < 7) return 'this'
    if (diff < 14) return 'next'
    return 'later'
  }

  const entries = useMemo(() => {
    const rows = []
    for (const course of courses) {
      for (const lessonId of course.lessonIds) {
        const lesson = state.lessons.find(item => item.id === lessonId)
        if (lesson) rows.push({ course, lesson, group: groupOf(lesson.scheduledDate) })
      }
    }
    rows.sort((a, b) => String(a.lesson.scheduledDate || '9999-12-31').localeCompare(String(b.lesson.scheduledDate || '9999-12-31')) || (a.lesson.order - b.lesson.order))
    return rows
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courses, state.lessons, weekStart])

  const groups = useMemo(() => ({
    thisWeek: entries.filter(row => row.group === 'this'),
    nextWeek: entries.filter(row => row.group === 'next'),
    later: entries.filter(row => row.group === 'later'),
    unscheduled: entries.filter(row => row.group === 'unscheduled'),
  }), [entries])
  const completed = entries.filter(row => row.lesson.status === 'completed').length

  if (!student) {
    return <EmptyState icon="user" title={t('planNoStudentTitle')} body={t('planNoStudentBody')} action={<Button onClick={() => setWizard({ mode: 'student' })}>{t('planNoStudentAction')}</Button>} />
  }
  if (!courses.length) {
    return <EmptyState icon="calendar" title={t('planEmptyTitle')} body={t('planEmptyBody')} action={<Button icon="plus" onClick={() => setWizard({ mode: 'course' })}>{t('planEmptyAction')}</Button>} />
  }

  const weekGroups = [
    { id: 'this', title: t('planThisWeek'), rows: groups.thisWeek },
    { id: 'next', title: t('planNextWeek'), rows: groups.nextWeek },
    { id: 'later', title: t('planLater'), rows: groups.later },
  ]
  if (groups.unscheduled.length) weekGroups.push({ id: 'unscheduled', title: t('planUnscheduled'), rows: groups.unscheduled })

  return (
    <div className="lc-page">
      <div className="lc-page-head">
        <div>
          <div className="lc-eyebrow">{t('planEyebrow')}</div>
          <h1>{t('planTitle')}</h1>
          <p>{t('planBody')}</p>
        </div>
        <div className="lc-page-head-actions">
          <Button variant="ghost" icon="refresh" onClick={() => setWizard({ mode: 'course' })}>{t('planReschedule')}</Button>
          <Button icon="plus" onClick={() => setWizard({ mode: 'course' })}>{t('planNew')}</Button>
        </div>
      </div>

      <div className="lc-pv-stats">
        <div className="lc-pv-stat"><span>{t('planCourses')}</span><strong>{courses.length}</strong></div>
        <div className="lc-pv-stat"><span>{t('planLessons')}</span><strong>{entries.length}</strong></div>
        <div className="lc-pv-stat"><span>{t('planCompleted')}</span><strong>{completed}</strong></div>
        <div className="lc-pv-stat"><span>{t('planWeekMeta')}</span><strong>{groups.thisWeek.length + groups.nextWeek.length}</strong></div>
      </div>

      <div className="lc-pv-courses">
        {courses.map(course => {
          const progress = courseProgress(state, course)
          const subject = getSubject(course.subjectId)
          const nextLesson = currentLesson(state, course)
          return (
            <section className="lc-card lc-pv-course" key={course.id}>
              <div className="lc-pv-course-head">
                <span className={cx('lc-pv-glyph', 'lc-subject-' + subject.color)}><SubjectGlyph subjectId={subject.id} size={18} /></span>
                <div className="lc-pv-course-copy">
                  <strong>{course.title}</strong>
                  <small>{subject.name} · {levelLabel(course.subjectId, course.level)}{course.starter ? <span className="lc-starter-chip">{t('starterBadge')}</span> : null} · {progress.total} {t('planLessons')}</small>
                </div>
                <Badge tone={course.source === 'ai' ? 'blue' : 'neutral'}>{course.source === 'ai' ? t('outlineAI') : t('outlineStatic')}</Badge>
              </div>
              <div className="lc-pv-progress">
                <ProgressBar value={progress.percent} />
                <span>{progress.completed} / {progress.total} · {progress.percent}%</span>
              </div>
              {course.modules?.length ? (
                <div className="lc-pv-modules">
                  {course.modules.slice(0, 6).map(module => (
                    <span key={module.id} className="lc-pv-module-chip">{module.title}<em>{module.lessonIds?.length || 0}</em></span>
                  ))}
                </div>
              ) : null}
              <div className="lc-pv-course-actions">
                <Button size="sm" variant="ghost" icon="library" onClick={() => navigate('catalog', { courseId: course.id })}>{t('planViewCourse')}</Button>
                <Button size="sm" icon={nextLesson && nextLesson.status === 'completed' ? 'book' : 'play'} onClick={() => { if (nextLesson) openLesson(nextLesson.id) }} disabled={!nextLesson}>
                  {nextLesson && nextLesson.status === 'completed' ? t('review') : t('continue')}
                </Button>
              </div>
            </section>
          )
        })}
      </div>

      <div className="lc-pv-weeks">
        {weekGroups.map(group => group.rows.length ? (
          <section className="lc-card lc-pv-week" key={group.id}>
            <SectionTitle title={group.title} subtitle={group.rows.length + ' ' + t('planLessons')} />
            <div className="lc-pv-list">
              {group.rows.map(row => {
                const subject = getSubject(row.course.subjectId)
                const statusKey = STATUS_KEY[row.lesson.status] || 'planStatusAvailable'
                return (
                  <button type="button" key={row.lesson.id} className="lc-pv-row" onClick={() => openLesson(row.lesson.id)}>
                    <span className="lc-pv-date">
                      <strong>{formatPlanDate(row.lesson.scheduledDate, lang)}</strong>
                      <small>{formatPlanWeekday(row.lesson.scheduledDate, lang)}</small>
                    </span>
                    <span className={cx('lc-pv-dot', 'lc-subject-' + subject.color)} aria-hidden="true" />
                    <span className="lc-pv-row-main">
                      <strong>{row.lesson.title}</strong>
                      <small>{row.course.title} · {row.lesson.moduleTitle}</small>
                    </span>
                    <span className="lc-pv-duration">{row.lesson.durationMin} {t('minuteUnit')}</span>
                    <Badge tone={STATUS_TONE[row.lesson.status] || 'neutral'}>{t(statusKey)}</Badge>
                    <Icon name="right" size={14} />
                  </button>
                )
              })}
            </div>
          </section>
        ) : null)}
        {!entries.length ? <div className="lc-card lc-pv-empty"><Icon name="info" size={16} /> {t('planEmptyBody')}</div> : null}
      </div>
    </div>
  )
}
