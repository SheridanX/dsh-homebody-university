import React from 'react'
import { useApp } from './App.jsx'
import { Icon, SubjectGlyph } from './icons.jsx'
import { Badge, Button, EmptyState, cx } from './common.jsx'
import { currentLesson, getSubject, levelLabel } from '../engine.js'

function shorten(value, max = 150) {
  const text = String(value || '').replace(/\s+/g, ' ').trim()
  return text.length > max ? text.slice(0, max - 1) + '…' : text
}

function pointsOf(lesson) {
  const concepts = Array.isArray(lesson.concepts) ? lesson.concepts : []
  if (concepts.length) {
    return concepts.slice(0, 4).map(concept => ({ id: concept.id || concept.name, name: concept.name, summary: shorten(concept.summary, 150) }))
  }
  const keyPoints = Array.isArray(lesson.keyPoints) ? lesson.keyPoints : []
  if (keyPoints.length) {
    return keyPoints.slice(0, 4).map((point, index) => ({ id: 'kp-' + index, name: '', summary: shorten(point, 150) }))
  }
  const sections = Array.isArray(lesson.sections) ? lesson.sections : []
  return sections.slice(0, 4).map((section, index) => ({
    id: 'sec-' + index,
    name: section.heading || '',
    summary: shorten([section.body, section.tip].filter(Boolean).join(' '), 150),
  })).filter(point => point.name || point.summary)
}

/** Read-only "what the course covers" view: modules → lessons → knowledge points. */
export function OutlineView() {
  const { t, state, student, courses, openLesson, navigate, setWizard } = useApp()

  if (!student) {
    return <EmptyState icon="user" title={t('outlineNoStudentTitle')} body={t('outlineNoStudentBody')} action={<Button onClick={() => setWizard({ mode: 'student' })}>{t('outlineNoStudentAction')}</Button>} />
  }
  if (!courses.length) {
    return <EmptyState icon="library" title={t('outlineEmptyTitle')} body={t('outlineEmptyBody')} action={<Button icon="plus" onClick={() => setWizard({ mode: 'course' })}>{t('planEmptyAction')}</Button>} />
  }

  return (
    <div className="lc-page">
      <div className="lc-page-head">
        <div>
          <div className="lc-eyebrow">{t('outlineEyebrow')}</div>
          <h1>{t('outlineTitle')}</h1>
          <p>{t('outlineBody')}</p>
        </div>
        <div className="lc-page-head-actions">
          <Button icon="plus" onClick={() => setWizard({ mode: 'course' })}>{t('planNew')}</Button>
        </div>
      </div>

      <div className="lc-ov-courses">
        {courses.map(course => {
          const subject = getSubject(course.subjectId)
          const lessons = course.lessonIds.map(id => state.lessons.find(lesson => lesson.id === id)).filter(Boolean)
          const modules = (Array.isArray(course.modules) ? course.modules : []).map(module => ({
            ...module,
            lessons: (module.lessonIds || []).map(id => lessons.find(lesson => lesson.id === id)).filter(Boolean),
          }))
          const aiOutline = course.aiOutline && typeof course.aiOutline === 'object' ? course.aiOutline : null
          const isAi = course.source === 'ai' || Boolean(aiOutline)
          const diagnosis = aiOutline?.diagnosis || course.summary || ''
          const advice = Array.isArray(aiOutline?.studyAdvice) && aiOutline.studyAdvice.length
            ? aiOutline.studyAdvice
            : (Array.isArray(course.placement?.studyAdvice) ? course.placement.studyAdvice : [])
          const nextLesson = currentLesson(state, course)
          return (
            <section className="lc-card lc-ov-course" key={course.id}>
              <div className="lc-ov-head">
                <span className={cx('lc-pv-glyph', 'lc-subject-' + subject.color)}><SubjectGlyph subjectId={subject.id} size={19} /></span>
                <div className="lc-ov-head-copy">
                  <strong>{course.title}</strong>
                  <small>
                    {subject.name} · {levelLabel(course.subjectId, course.level)}{course.starter ? <span className="lc-starter-chip">{t('starterBadge')}</span> : null}
                    {course.trackLabel ? ' · ' + course.trackLabel : ''} · {lessons.length} {t('outlineLessons')} · {modules.length} {t('outlineModules')}
                  </small>
                </div>
                <Badge tone={course.source === 'ai' ? 'blue' : 'neutral'}>{course.source === 'ai' ? t('outlineAI') : t('outlineStatic')}</Badge>
                <div className="lc-ov-head-actions">
                  <Button size="sm" variant="ghost" icon="library" onClick={() => navigate('catalog', { courseId: course.id })}>{t('planViewCourse')}</Button>
                  <Button size="sm" icon="play" onClick={() => { if (nextLesson) openLesson(nextLesson.id) }} disabled={!nextLesson}>{t('outlineOpen')}</Button>
                </div>
              </div>

              {diagnosis || advice.length || aiOutline?.weeklyRhythm ? (
                <div className="lc-ov-source">
                  {diagnosis ? (
                    <div className="lc-ov-diagnosis">
                      <span className="lc-ov-label">{isAi ? t('outlineAnalysis') : t('outlineAbout')}</span>
                      <p>{diagnosis}</p>
                    </div>
                  ) : null}
                  {advice.length ? (
                    <div className="lc-ov-advice">
                      <span className="lc-ov-label">{t('outlineAdvice')}</span>
                      <ul>{advice.map((entry, index) => <li key={index}>{entry}</li>)}</ul>
                    </div>
                  ) : null}
                  {aiOutline?.weeklyRhythm ? <div className="lc-ov-rhythm"><Icon name="clock" size={13} /> {aiOutline.weeklyRhythm}</div> : null}
                </div>
              ) : null}

              <div className="lc-ov-modules">
                {modules.map((module, moduleIndex) => (
                  <div className="lc-ov-module" key={module.id || moduleIndex}>
                    <div className="lc-ov-module-head">
                      <span className="lc-ov-module-no">{String(moduleIndex + 1).padStart(2, '0')}</span>
                      <strong>{module.title}</strong>
                      {module.weeks ? <small>{module.weeks} {t('outlineWeeks')}</small> : null}
                      {module.goal ? <em>{module.goal}</em> : null}
                    </div>
                    {module.project ? <div className="lc-ov-project"><Icon name="spark" size={13} /><div><span>{t('aiProject')}</span><p>{module.project}</p></div></div> : null}
                    <div className="lc-ov-lessons">
                      {module.lessons.map(lesson => {
                        const points = pointsOf(lesson)
                        const practiceCount = Array.isArray(lesson.practice) ? lesson.practice.length : 0
                        return (
                          <div className="lc-ov-lesson" key={lesson.id}>
                            <div className="lc-ov-lesson-head">
                              <button type="button" className="lc-ov-lesson-title" onClick={() => openLesson(lesson.id)}>
                                {lesson.title} <Icon name="arrow" size={12} />
                              </button>
                              <span className="lc-ov-lesson-meta">
                                {lesson.durationMin} {t('minuteUnit')} · {t('outlinePractice')} {practiceCount} {t('outlinePracticeUnit')}
                              </span>
                            </div>
                            {lesson.goal ? (
                              <p className="lc-ov-goal"><span>{t('outlineGoal')}</span>{lesson.goal}</p>
                            ) : null}
                            {points.length ? (
                              <ul className="lc-ov-points">
                                {points.map(point => (
                                  <li key={point.id}>
                                    {point.name ? <strong>{point.name}</strong> : null}
                                    <span>{point.summary}</span>
                                  </li>
                                ))}
                              </ul>
                            ) : <p className="lc-ov-muted">{t('outlineNoPoints')}</p>}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
