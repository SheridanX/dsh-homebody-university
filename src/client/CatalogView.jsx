import React, { useEffect, useMemo, useState } from 'react'
import { useApp } from './App.jsx'
import { Icon, SubjectGlyph } from './icons.jsx'
import { Badge, Button, EmptyState, ProgressBar, ProgressRing, SectionTitle, SubjectBadge, cx } from './common.jsx'
import { courseProgress, currentLesson, getSubject, levelLabel } from '../engine.js'

const STATUS_LABEL = { completed: '已完成', available: '待学习', locked: '待解锁', needs_review: '待重测', in_progress: '进行中' }

export function CatalogView() {
  const { t, state, student, courses, openLesson, navigate, setWizard, route } = useApp()
  const [query, setQuery] = useState(route.query || '')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [expanded, setExpanded] = useState(route.courseId || null)
  useEffect(() => {
    if (route.name !== 'catalog') return
    setQuery(route.query || '')
    setExpanded(route.courseId || null)
  }, [route.name, route.query, route.courseId])
  const subjects = useMemo(() => [...new Set(courses.map(course => course.subjectId))], [courses])
  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase()
    return courses.filter(course => {
      if (subjectFilter !== 'all' && course.subjectId !== subjectFilter) return false
      if (!text) return true
      if (course.title.toLowerCase().includes(text)) return true
      return course.modules.some(module => module.title.toLowerCase().includes(text)) ||
        course.lessonIds.some(id => {
          const lesson = state.lessons.find(item => item.id === id)
          return lesson && (lesson.title.toLowerCase().includes(text) || lesson.goal.toLowerCase().includes(text))
        })
    })
  }, [courses, query, subjectFilter, state.lessons])
  const completed = courses.filter(course => course.status === 'completed').length

  if (!student) return <EmptyState icon="user" title="没有学生档案" body="先创建一个学生，再开始课程。" action={<Button onClick={() => setWizard({ mode: 'student' })}>创建档案</Button>} />

  return (
    <div className="lc-page">
      <div className="lc-page-head">
        <div>
          <div className="lc-eyebrow">课程目录 / CATALOG</div>
          <h1>我的课程</h1>
          <p>{courses.length} 门课程 · {completed} 门已完成 · 点击课程展开学习路径</p>
        </div>
        <div className="lc-page-head-actions">
          <Button icon="plus" onClick={() => setWizard({ mode: 'course' })}>新建学习计划</Button>
        </div>
      </div>

      <div className="lc-catalog-toolbar">
        <div className="lc-search-inline">
          <Icon name="search" size={17} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索课程、模块或课时" aria-label="搜索课程" />
          {query ? <button type="button" onClick={() => setQuery('')} aria-label="清除"><Icon name="close" size={14} /></button> : null}
        </div>
        <div className="lc-filter-row">
          <button type="button" className={cx('lc-filter-chip', subjectFilter === 'all' && 'is-active')} onClick={() => setSubjectFilter('all')}>全部</button>
          {subjects.map(id => {
            const subject = getSubject(id)
            return <button type="button" key={id} className={cx('lc-filter-chip', 'lc-subject-' + subject.color, subjectFilter === id && 'is-active')} onClick={() => setSubjectFilter(id)}>{subject.name}</button>
          })}
        </div>
      </div>

      {!courses.length ? (
        <div className="lc-card">
          <EmptyState icon="library" title="还没有课程" body="做一次水平测评，按你的水平和目标生成第一条学习路径。"
            action={<Button icon="spark" onClick={() => setWizard({ mode: 'course' })}>开始水平测评</Button>} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="lc-card"><EmptyState icon="search" title="没有匹配的课程" body="换个关键词或清除筛选。" /></div>
      ) : (
        <div className="lc-course-grid">
          {filtered.map(course => {
            const progress = courseProgress(state, course)
            const subject = getSubject(course.subjectId)
            const next = currentLesson(state, course)
            const open = expanded === course.id
            const lessons = course.lessonIds.map(id => state.lessons.find(item => item.id === id)).filter(Boolean)
            return (
              <article className={cx('lc-course-card', 'lc-subject-' + subject.color, open && 'is-open')} key={course.id}>
                <div className="lc-course-card-head">
                  <div className="lc-course-identity">
                    <span className="lc-course-icon"><SubjectGlyph subjectId={subject.id} size={24} /></span>
                    <div>
                      <div className="lc-course-meta"><SubjectBadge subject={subject} compact /><Badge tone="neutral">{course.levelLabel}</Badge>{course.starter ? <Badge tone="amber">{t('starterBadge')}</Badge> : null}</div>
                      <h2>{course.title}</h2>
                      <p>{course.goal || course.summary}</p>
                    </div>
                  </div>
                  <ProgressRing value={progress.percent} size={64} stroke={5}>
                    <strong>{progress.percent}<small>%</small></strong>
                  </ProgressRing>
                </div>
                <div className="lc-course-stats">
                  <span><strong>{progress.completed}</strong> / {progress.total} 课时</span>
                  <span><strong>{lessons.filter(lesson => lesson.isRemedial).length}</strong> 次强化</span>
                  <span><strong>{course.sources?.length || 0}</strong> 条参考</span>
                </div>
                <ProgressBar value={progress.percent} />
                <div className="lc-course-next">
                  <div>
                    <small>下一课</small>
                    <strong>{next ? next.title : '课程已完成'}</strong>
                    {next ? <span>{next.scheduledDate} · {next.durationMin} 分钟</span> : null}
                  </div>
                  <div className="lc-course-actions">
                    <Button size="sm" variant="ghost" onClick={() => setExpanded(open ? null : course.id)} icon={open ? 'up' : 'down'}>{open ? '收起' : '目录'}</Button>
                    {next ? <Button size="sm" onClick={() => openLesson(next.id)} icon="play">{next.status === 'completed' ? '复习' : '学习'}</Button> : null}
                  </div>
                </div>
                {open ? (
                  <div className="lc-course-path">
                    {course.modules.map((module, moduleIndex) => (
                      <div className="lc-module" key={module.id}>
                        <div className="lc-module-head">
                          <span className="lc-module-index">{String(moduleIndex + 1).padStart(2, '0')}</span>
                          <div><strong>{module.title}</strong><small>{module.lessonIds.length} 课时</small></div>
                        </div>
                        <div className="lc-module-lessons">
                          {module.lessonIds.map(id => {
                            const lesson = state.lessons.find(item => item.id === id)
                            if (!lesson) return null
                            return (
                              <button type="button" key={lesson.id} className={cx('lc-module-lesson', 'is-' + lesson.status)} onClick={() => lesson.status !== 'locked' ? openLesson(lesson.id) : null} disabled={lesson.status === 'locked'}>
                                <span className="lc-lesson-state">{lesson.status === 'completed' ? <Icon name="check" size={13} /> : lesson.status === 'locked' ? <Icon name="clock" size={13} /> : <Icon name="play" size={13} />}</span>
                                <span className="lc-lesson-copy"><strong>{lesson.title}</strong><small>{lesson.scheduledDate} · {lesson.durationMin} 分钟 · {lesson.isRemedial ? '薄弱点强化' : lesson.concepts.map(item => item.name).slice(0, 2).join(' / ')}</small></span>
                                <span className="lc-lesson-status">{STATUS_LABEL[lesson.status] || lesson.status}</span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                    {course.source === 'ai' && course.placement ? (
                      <div className="lc-course-sources">
                        <span className="lc-subhead">AI 测评结论 · {course.placement.overall || course.levelLabel}</span>
                        {course.placement.summary ? <div className="lc-source-line">{course.placement.summary}</div> : null}
                        {Array.isArray(course.placement.gaps) && course.placement.gaps.length
                          ? <div className="lc-source-line"><Icon name="target" size={13} /> 薄弱点：{course.placement.gaps.join('、')}</div>
                          : null}
                        {Array.isArray(course.aiOutline?.principles) && course.aiOutline.principles.length
                          ? <div className="lc-source-line"><Icon name="spark" size={13} /> 学习建议：{course.aiOutline.principles.join('、')}</div>
                          : null}
                      </div>
                    ) : null}
                    {course.sources?.length ? (
                      <div className="lc-course-sources">
                        <span className="lc-subhead">参考大纲</span>
                        {course.sources.slice(0, 4).map((source, index) => (
                          <div key={index} className="lc-source-line"><Icon name="globe" size={13} /> {source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a> : <span>{source.title}</span>}</div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
