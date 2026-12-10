import React, { useMemo } from 'react'
import { useApp } from './App.jsx'
import { Icon, SubjectGlyph } from './icons.jsx'
import { Avatar, Badge, Button, EmptyState, ProgressBar, ProgressRing, SectionTitle, SubjectBadge, cx, formatMinutes, relativeDate } from './common.jsx'
import { courseProgress, currentLesson, dateKey, formatDateCN, fullDateCN, getSubject } from '../engine.js'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

export function TodayView() {
  const { t, state, student, stats, courses, today, navigate, openLesson, setWizard } = useApp()
  const todayKey = dateKey(new Date())
  const todayLessons = useMemo(() => state.lessons
    .filter(lesson => lesson.studentId === student?.id && lesson.scheduledDate === todayKey && (lesson.status === 'available' || lesson.status === 'needs_review'))
    .sort((a, b) => a.order - b.order), [state.lessons, student?.id, todayKey])
  const todayLocked = useMemo(() => state.lessons.filter(lesson => lesson.studentId === student?.id && lesson.scheduledDate === todayKey && lesson.status === 'locked'), [state.lessons, student?.id, todayKey])
  const overdueLessons = useMemo(() => state.lessons
    .filter(lesson => lesson.studentId === student?.id && lesson.scheduledDate < todayKey && (lesson.status === 'available' || lesson.status === 'needs_review'))
    .sort((a, b) => String(a.scheduledDate).localeCompare(String(b.scheduledDate))), [state.lessons, student?.id, todayKey])
  if (!student) return <NoStudent onCreate={() => setWizard({ mode: 'student' })} />
  const activeCourse = courses.find(course => course.status !== 'completed') || courses[0] || null
  const activeLesson = today || (activeCourse ? currentLesson(state, activeCourse) : null)
  const activeProgress = activeCourse ? courseProgress(state, activeCourse) : { percent: 0, completed: 0, total: 0 }
  const weeklyMax = Math.max(30, ...stats.weekly.map(day => day.minutes))
  const todayDone = state.lessons.filter(lesson => lesson.studentId === student.id && lesson.scheduledDate === todayKey && lesson.status === 'completed').length
  const todayTotal = todayLessons.length + todayDone

  if (!courses.length) {
    return (
      <div className="lc-page lc-today">
        <PageHead student={student} />
        {student.demo ? <DemoBanner /> : null}
        <div className="lc-onboarding-card">
          <div className="lc-onboarding-art">
            <span className="lc-art-orbit orbit-one" /><span className="lc-art-orbit orbit-two" /><span className="lc-art-orbit orbit-three" />
            <div className="lc-art-book"><Icon name="book" size={34} /></div>
            <span className="lc-art-spark spark-a"><Icon name="sparkle" size={15} /></span>
            <span className="lc-art-spark spark-b"><Icon name="spark" size={12} /></span>
          </div>
          <div className="lc-onboarding-copy">
            <span className="lc-eyebrow">第一步 · 认识你的水平</span>
            <h2>先测一测，再决定学什么</h2>
            <p>8 道题，大约 3 分钟。我们会据此选择课程层级、安排每日内容，并把结果写进学习档案。</p>
            <div className="lc-onboarding-actions">
              <Button icon="spark" onClick={() => setWizard({ mode: 'course' })}>{t('startAssessment')}</Button>
              <Button variant="ghost" onClick={() => navigate('books')} icon="upload">从一本书开始</Button>
            </div>
            <div className="lc-onboarding-points">
              <span><Icon name="check" size={14} /> 按水平生成大纲</span>
              <span><Icon name="check" size={14} /> 自动排进日历</span>
              <span><Icon name="check" size={14} /> 作业即时评估</span>
            </div>
          </div>
        </div>
        <div className="lc-feature-grid">
          <Feature icon="target" title="薄弱点追踪" body="每个知识点单独记分，没过线就自动生成强化课，直到掌握。" />
          <Feature icon="calendar" title="学习日历" body="把课程安排到具体日期，今天学什么一眼看清。" />
          <Feature icon="brain" title="长期记忆" body="课程、答案和结果都存进本地数据库，复习不用重新生成。" />
        </div>
      </div>
    )
  }

  return (
    <div className="lc-page lc-today">
      <PageHead student={student} />
      {student.demo ? <DemoBanner /> : null}

      <section className="lc-welcome-grid">
        <div className="lc-welcome">
          <div className="lc-welcome-copy">
            <div className="lc-welcome-kicker">
              <span className="lc-live-dot" /> {fullDateCN(todayKey)}
            </div>
            <h2>{greeting()}，{student.name}</h2>
            <p>{student.goal || '把今天的一小步，变成长期的进步。'}</p>
            <div className="lc-welcome-actions">
              {activeLesson ? (
                <Button icon="play" onClick={() => openLesson(activeLesson.id)}>
                  {activeLesson.scheduledDate < todayKey ? '补做「' + activeLesson.title + '」' : activeLesson.status === 'needs_review' ? '重测「' + activeLesson.title + '」' : '继续「' + activeLesson.title + '」'}
                </Button>
              ) : (
                <Button icon="plus" onClick={() => setWizard({ mode: 'course' })}>开启新计划</Button>
              )}
              <Button variant="ghost" icon="calendar" onClick={() => navigate('calendar')}>查看日历</Button>
            </div>
          </div>
          <div className="lc-welcome-visual">
            <div className="lc-visual-orbit orbit-a" /><div className="lc-visual-orbit orbit-b" />
            <ProgressRing value={activeProgress.percent} size={116} stroke={8}>
              <strong>{activeProgress.percent}<small>%</small></strong>
              <span>{activeCourse?.title?.split(' · ')[0] || '课程'}</span>
            </ProgressRing>
            <div className="lc-visual-chip chip-one"><Icon name="flame" size={14} /> {stats.streak} 天</div>
            <div className="lc-visual-chip chip-two"><Icon name="check" size={14} /> {activeProgress.completed}/{activeProgress.total} 课时</div>
          </div>
        </div>

        <div className="lc-stat-grid">
          <Stat icon="flame" label={t('streak')} value={stats.streak} suffix="天" tone="amber" hint={stats.streak > 1 ? '保持节奏' : '今天开始'} />
          <Stat icon="clock" label={t('minutes')} value={Math.round(stats.totalMinutes / 60 * 10) / 10} suffix="小时" tone="blue" hint={formatMinutes(stats.totalMinutes)} />
          <Stat icon="target" label={t('mastery')} value={stats.mastery} suffix="%" tone="violet" hint={stats.mastery >= 80 ? '掌握良好' : '继续积累'} />
          <Stat icon="trophy" label={t('average')} value={stats.averageScore} suffix="分" tone="green" hint={stats.attempts.length + ' 次作业'} />
        </div>
      </section>

      <div className="lc-dashboard-grid">
        <section className="lc-card lc-today-plan">
          <SectionTitle title="今日安排" subtitle={todayTotal ? todayDone + ' / ' + todayTotal + ' 已完成' : '按自己的节奏来'} icon="calendar"
            action={<Button variant="ghost" size="sm" onClick={() => navigate('calendar')}>全部日历</Button>} />
          {todayLessons.length ? (
            <div className="lc-task-list">
              {todayLessons.map((lesson, index) => <TaskRow key={lesson.id} lesson={lesson} index={index} onOpen={() => openLesson(lesson.id)} />)}
            </div>
          ) : todayDone ? (
            <div className="lc-done-today">
              <div className="lc-done-icon"><Icon name="check" size={24} /></div>
              <div><strong>今天的任务完成了</strong><p>留一点时间复习关键词，或者提前看看下一课。</p></div>
              {activeCourse ? <Button variant="ghost" size="sm" onClick={() => navigate('catalog')}>查看课程</Button> : null}
            </div>
          ) : (
            <EmptyState icon="calendar" title={todayLocked.length ? '今天的课在等待解锁' : t('todayEmpty')}
              body={todayLocked.length ? '先完成上一节，或把待重测的课重新做一遍。解锁后今天的安排会自动出现在这里。' : t('todayEmptyBody')}
              action={overdueLessons[0]
                ? <Button variant="ghost" size="sm" icon="play" onClick={() => openLesson(overdueLessons[0].id)}>去重测「{overdueLessons[0].title}」</Button>
                : <Button variant="ghost" size="sm" onClick={() => navigate('calendar')}>{t('openCalendar')}</Button>} />
          )}
          {overdueLessons.length ? (
            <div className="lc-overdue-block">
              <div className="lc-subhead"><Icon name="clock" size={13} /> 待补做 / 待重测</div>
              <div className="lc-task-list">
                {overdueLessons.slice(0, 3).map((lesson, index) => <TaskRow key={lesson.id} lesson={lesson} index={index} onOpen={() => openLesson(lesson.id)} />)}
              </div>
            </div>
          ) : null}
          {activeCourse ? (
            <div className="lc-plan-footer">
              <div className="lc-plan-footer-progress"><span>整体进度</span><ProgressBar value={activeProgress.percent} /></div>
              <button type="button" className="lc-text-link" onClick={() => navigate('catalog')}>课程目录 <Icon name="arrow" size={14} /></button>
            </div>
          ) : null}
        </section>

        <section className="lc-card lc-week-card">
          <SectionTitle title={t('week')} subtitle="每天一点点，积累会看得见" icon="chart" />
          <div className="lc-week-bars">
            {stats.weekly.map((day, index) => {
              const isToday = day.date === todayKey
              const height = Math.max(6, Math.round((day.minutes / weeklyMax) * 118))
              return (
                <div className={cx('lc-week-col', isToday && 'is-today')} key={day.date}>
                  <div className="lc-week-value">{day.minutes ? day.minutes + '′' : ''}</div>
                  <div className="lc-week-track"><span style={{ height }} /></div>
                  <div className="lc-week-label">{['一', '二', '三', '四', '五', '六', '日'][(new Date(day.date + 'T00:00:00').getDay() + 6) % 7]}</div>
                </div>
              )
            })}
          </div>
          <div className="lc-week-summary">
            <div><strong>{stats.weekly.reduce((sum, day) => sum + day.minutes, 0)}</strong><span>近 7 天分钟</span></div>
            <div><strong>{stats.attempts.filter(a => a.createdAt.slice(0, 10) >= dateKey(new Date(Date.now() - 6 * 86400000))).length}</strong><span>近 7 天作业</span></div>
            <div><strong>{courses.length}</strong><span>进行中课程</span></div>
          </div>
        </section>
      </div>

      <div className="lc-dashboard-grid lower">
        <section className="lc-card">
          <SectionTitle title={t('courses')} subtitle={courses.length + ' 门课程正在追踪'} icon="library"
            action={<Button variant="ghost" size="sm" onClick={() => navigate('catalog')}>目录</Button>} />
          <div className="lc-course-mini-list">
            {courses.slice(0, 4).map(course => {
              const progress = courseProgress(state, course)
              const subject = getSubject(course.subjectId)
              const next = currentLesson(state, course)
              return (
                <button type="button" key={course.id} className="lc-course-mini" onClick={() => next ? openLesson(next.id) : navigate('catalog')}>
                  <span className={cx('lc-course-mini-icon', 'lc-subject-' + subject.color)}><SubjectGlyph subjectId={subject.id} size={18} /></span>
                  <span className="lc-course-mini-copy">
                    <strong>{course.title}</strong>
                    <small>{progress.completed}/{progress.total} 课时 · {course.levelLabel}</small>
                    <ProgressBar value={progress.percent} height={4} />
                  </span>
                  <span className="lc-course-mini-value">{progress.percent}%</span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="lc-card">
          <SectionTitle title={t('weak')} subtitle="按最近掌握度排序" icon="target"
            action={<Button variant="ghost" size="sm" onClick={() => navigate('profile')}>档案</Button>} />
          {stats.weakConcepts.length ? (
            <div className="lc-weak-list">
              {stats.weakConcepts.slice(0, 4).map(concept => (
                <div key={concept.id} className="lc-weak-row">
                  <span className="lc-weak-name">{concept.name}</span>
                  <div className="lc-weak-bar"><span style={{ width: Math.max(6, concept.score) + '%' }} /></div>
                  <span className="lc-weak-score">{concept.score}%</span>
                </div>
              ))}
            </div>
          ) : <div className="lc-soft-empty"><Icon name="check" size={20} /> 目前没有明显薄弱点，继续保持。</div>}
          {stats.attempts.length ? (
            <>
              <div className="lc-subhead">{t('recent')}</div>
              <div className="lc-recent-list">
                {stats.attempts.slice(0, 3).map(attempt => (
                  <button type="button" key={attempt.id} className="lc-recent-row" onClick={() => openLesson(attempt.lessonId)}>
                    <span className={cx('lc-recent-score', attempt.passed ? 'is-pass' : 'is-fail')}>{attempt.score}</span>
                    <span className="lc-recent-copy"><strong>{attempt.lessonTitle}</strong><small>{relativeDate(attempt.createdAt)} · {attempt.kind === 'remediation' ? '强化' : '课时'}</small></span>
                    <Icon name="chevron" size={14} />
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </section>
      </div>
    </div>
  )
}

function PageHead({ student }) {
  const { t } = useApp()
  const now = new Date()
  return (
    <div className="lc-page-head">
      <div>
        <div className="lc-eyebrow">{now.getFullYear()} 年 {now.getMonth() + 1} 月 {now.getDate()} 日 · 星期{['日', '一', '二', '三', '四', '五', '六'][now.getDay()]}</div>
        <h1>今日学习</h1>
        <p>{student ? '把注意力放在下一件小事上。' : '创建档案，开始记录学习。'}</p>
      </div>
      <div className="lc-page-head-side">
        <span className={cx('lc-status-pill', student?.demo && 'is-demo')}>{student?.demo ? '演示空间' : '学习进行中'}</span>
      </div>
    </div>
  )
}

function Stat({ icon, label, value, suffix, tone, hint }) {
  return (
    <div className={cx('lc-stat-card', 'lc-tone-' + tone)}>
      <div className="lc-stat-top"><span className="lc-stat-icon"><Icon name={icon} size={17} /></span><span>{label}</span></div>
      <div className="lc-stat-value">{value}<small>{suffix}</small></div>
      <div className="lc-stat-hint">{hint}</div>
    </div>
  )
}

function TaskRow({ lesson, index, onOpen }) {
  const subject = getSubject(lesson.subjectId)
  return (
    <button type="button" className={cx('lc-task-row', lesson.status === 'needs_review' && 'is-review')} onClick={onOpen}>
      <span className={cx('lc-task-number', 'lc-subject-' + subject.color)}>{String(index + 1).padStart(2, '0')}</span>
      <span className="lc-task-copy">
        <span className="lc-task-meta"><SubjectBadge subject={subject} compact /> {lesson.isRemedial ? <Badge tone="amber">强化</Badge> : null}{lesson.status === 'needs_review' ? <Badge tone="red">待重测</Badge> : null}</span>
        <strong>{lesson.title}</strong>
        <small>{lesson.moduleTitle} · {lesson.durationMin} 分钟</small>
      </span>
      <span className="lc-task-action"><Icon name="play" size={16} /></span>
    </button>
  )
}

function DemoBanner() {
  const { t, setWizard, removeDemo } = useApp()
  return (
    <div className="lc-demo-banner">
      <div className="lc-demo-icon"><Icon name="sparkle" size={18} /></div>
      <div className="lc-demo-copy"><strong>{t('demo')}</strong><p>{t('demoBody')}</p></div>
      <div className="lc-demo-actions">
        <Button size="sm" onClick={() => setWizard({ mode: 'student' })}>创建我的档案</Button>
        <Button size="sm" variant="ghost" onClick={removeDemo}>移除示例</Button>
      </div>
    </div>
  )
}

function Feature({ icon, title, body }) {
  return (
    <div className="lc-feature">
      <span className="lc-feature-icon"><Icon name={icon} size={20} /></span>
      <h3>{title}</h3>
      <p>{body}</p>
    </div>
  )
}

function NoStudent({ onCreate }) {
  return (
    <div className="lc-page">
      <div className="lc-onboarding-card compact">
        <div className="lc-onboarding-art"><div className="lc-art-book"><Icon name="user" size={32} /></div></div>
        <div className="lc-onboarding-copy">
          <span className="lc-eyebrow">还没有学习档案</span>
          <h2>先创建一个学生</h2>
          <p>每个学生都有独立的学习记忆、水平评估和课程安排。</p>
          <Button icon="plus" onClick={onCreate}>创建学习档案</Button>
        </div>
      </div>
    </div>
  )
}
