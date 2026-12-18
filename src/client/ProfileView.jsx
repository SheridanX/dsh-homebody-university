import React, { useEffect, useMemo, useState } from 'react'
import { useApp } from './App.jsx'
import { Icon, SubjectGlyph } from './icons.jsx'
import { Avatar, Badge, Button, ProgressBar, SectionTitle, cx, relativeDate } from './common.jsx'
import { courseProgress, getSubject, levelLabel } from '../engine.js'

function RadarChart({ values }) {
  const center = 140
  const radius = 88
  const labels = ['掌握度', '正确率', '坚持度', '完成度', '广度']
  const angles = labels.map((_, index) => (Math.PI * 2 * index) / labels.length - Math.PI / 2)
  const point = (value, index, scale = 1) => {
    const r = (Math.max(4, value) / 100) * radius * scale
    return [center + Math.cos(angles[index]) * r, center + Math.sin(angles[index]) * r]
  }
  const polygon = values.map((value, index) => point(value, index).join(',')).join(' ')
  return (
    <svg className="lc-radar" viewBox="0 0 280 280" role="img" aria-label="能力雷达图">
      {[0.25, 0.5, 0.75, 1].map(scale => (
        <polygon key={scale} points={angles.map((_, index) => point(100, index, scale).join(',')).join(' ')} className="lc-radar-grid" />
      ))}
      {angles.map((_, index) => {
        const outer = point(100, index)
        return <line key={index} x1={center} y1={center} x2={outer[0]} y2={outer[1]} className="lc-radar-axis" />
      })}
      <polygon points={polygon} className="lc-radar-area" />
      {values.map((value, index) => {
        const [x, y] = point(value, index)
        return <circle key={index} cx={x} cy={y} r={4} className="lc-radar-dot" />
      })}
      {labels.map((label, index) => {
        const [x, y] = point(122, index)
        return <text key={label} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="lc-radar-label">{label}</text>
      })}
    </svg>
  )
}

export function ProfileView() {
  const { t, state, student, stats, courses, setWizard, updateStudent, openLesson, navigate, deleteStudent } = useApp()
  const [notes, setNotes] = useState(student?.profile?.notes || '')
  const [goal, setGoal] = useState(student?.goal || '')
  useEffect(() => {
    setNotes(student?.profile?.notes || '')
    setGoal(student?.goal || '')
  }, [student?.id])
  const averageProgress = courses.length ? Math.round(courses.reduce((sum, course) => sum + courseProgress(state, course).percent, 0) / courses.length) : 0
  const mastered = Object.values(student?.profile?.mastery || {}).filter(value => value >= 60).length
  const values = useMemo(() => [
    stats?.mastery || 0,
    stats?.averageScore || 0,
    Math.min(100, (stats?.streak || 0) * 12),
    averageProgress,
    Math.min(100, mastered * 4),
  ], [stats, averageProgress, mastered])

  if (!student) return <div className="lc-page"><div className="lc-card"><div className="lc-soft-empty tall"><Icon name="user" size={28} /><p>还没有学习档案。</p><Button icon="plus" onClick={() => setWizard({ mode: 'student' })}>创建学习档案</Button></div></div></div>

  const levelMap = { ...(student.profile?.subjectLevels || {}) }
  for (const course of courses) {
    if (levelMap[course.subjectId] === undefined || course.level > levelMap[course.subjectId]) levelMap[course.subjectId] = course.level
  }
  const levels = Object.entries(levelMap)
  return (
    <div className="lc-page">
      <div className="lc-page-head">
        <div>
          <div className="lc-eyebrow">学生档案 / PROFILE</div>
          <h1>{student.name} 的学习档案</h1>
          <p>{student.grade || '未填写年级'} · 档案创建于 {new Date(student.createdAt).toLocaleDateString('zh-CN')} {student.demo ? '· 示例数据' : ''}</p>
        </div>
        <div className="lc-page-head-actions">
          <Button variant="ghost" icon="plus" onClick={() => setWizard({ mode: 'student' })}>{t('addStudent')}</Button>
        </div>
      </div>

      <section className="lc-profile-hero">
        <div className="lc-profile-id">
          <Avatar name={student.name} color={student.color} size={76} />
          <div>
            <div className="lc-profile-name"><h2>{student.name}</h2><Badge tone={student.demo ? 'amber' : 'green'}>{student.demo ? '示例' : '在学习'}</Badge></div>
            <p>{student.goal || '还没有写下长期目标。'}</p>
            <div className="lc-profile-tags">
              {levels.length ? levels.map(([subjectId, level]) => {
                const subject = getSubject(subjectId)
                return <span key={subjectId} className={cx('lc-level-tag', 'lc-subject-' + subject.color)}><SubjectGlyph subjectId={subjectId} size={12} /> {subject.name} · {levelLabel(subjectId, level)}</span>
              }) : <span className="lc-muted">尚无学科水平记录</span>}
            </div>
          </div>
        </div>
        <div className="lc-profile-metrics">
          <div><strong>{stats.streak}</strong><span>连续天数</span></div>
          <div><strong>{Math.round(stats.totalMinutes / 60 * 10) / 10}</strong><span>累计小时</span></div>
          <div><strong>{stats.mastery}%</strong><span>平均掌握</span></div>
          <div><strong>{stats.averageScore}</strong><span>作业均分</span></div>
        </div>
      </section>

      <div className="lc-profile-grid">
        <section className="lc-card lc-radar-card">
          <SectionTitle title="能力画像" subtitle="根据掌握度、作业表现和学习节奏实时计算" icon="chart" />
          <div className="lc-radar-wrap">
            <RadarChart values={values} />
            <div className="lc-radar-legend">
              {['掌握度', '正确率', '坚持度', '完成度', '广度'].map((label, index) => (
                <div key={label}><span>{label}</span><strong>{Math.round(values[index])}</strong></div>
              ))}
            </div>
          </div>
        </section>

        <section className="lc-card lc-memory-panel">
          <SectionTitle title={t('memory')} subtitle="这些数据会在复习时直接调取" icon="brain" />
          <div className="lc-memory-stats">
            <div><strong>{state.attempts.filter(item => item.studentId === student.id).length}</strong><span>次作业记录</span></div>
            <div><strong>{state.lessons.filter(item => item.studentId === student.id && item.status === 'completed').length}</strong><span>节完成课程</span></div>
            <div><strong>{Object.keys(student.profile.mastery || {}).length}</strong><span>个知识点</span></div>
            <div><strong>{state.events.filter(item => item.studentId === student.id).length}</strong><span>条学习事件</span></div>
          </div>
          <div className="lc-memory-note"><Icon name="info" size={14} /><span>课程内容和自测答案保存在本地；再次打开时直接读取，不需要重新生成。</span></div>
          <div className="lc-profile-goal">
            <label className="lc-field"><span>{t('goal')}</span><textarea rows={2} value={goal} onChange={(event) => setGoal(event.target.value)} onBlur={() => updateStudent(student.id, { goal: goal.trim() })} placeholder="写下这学期最想达成的学习目标" /></label>
            <label className="lc-field"><span>{t('notes')}</span><textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} onBlur={() => updateStudent(student.id, { profile: { ...(student.profile || {}), notes: notes.trim() } })} placeholder="记下学习习惯、需要提醒自己的事…" /></label>
          </div>
        </section>
      </div>

      <div className="lc-profile-grid lower">
        <section className="lc-card">
          <SectionTitle title="学科进度" subtitle={courses.length + ' 门课程'} icon="library" action={<Button variant="ghost" size="sm" onClick={() => navigate('catalog')}>课程目录</Button>} />
          {courses.length ? (
            <div className="lc-subject-progress-list">
              {courses.map(course => {
                const progress = courseProgress(state, course)
                const subject = getSubject(course.subjectId)
                return (
                  <button type="button" key={course.id} className="lc-subject-progress-row" onClick={() => navigate('catalog')}>
                    <span className={cx('lc-subject-progress-icon', 'lc-subject-' + subject.color)}><SubjectGlyph subjectId={subject.id} size={20} /></span>
                    <span className="lc-subject-progress-copy"><strong>{course.title}</strong><small>{course.levelLabel} · {progress.completed}/{progress.total} 课时</small><ProgressBar value={progress.percent} tone={subject.color} height={5} /></span>
                    <span className="lc-subject-progress-value">{progress.percent}%</span>
                  </button>
                )
              })}
            </div>
          ) : <div className="lc-soft-empty"><Icon name="library" size={22} /> 暂无课程</div>}
        </section>

        <section className="lc-card">
          <SectionTitle title={t('weak')} subtitle="低于 60% 的知识点会优先强化" icon="target" />
          {stats.weakConcepts.length ? (
            <div className="lc-weak-list profile">
              {stats.weakConcepts.slice(0, 8).map(concept => (
                <div key={concept.id} className="lc-weak-row">
                  <span className="lc-weak-name">{concept.name}</span>
                  <div className="lc-weak-bar"><span style={{ width: Math.max(5, concept.score) + '%' }} /></div>
                  <span className="lc-weak-score">{concept.score}%</span>
                </div>
              ))}
            </div>
          ) : <div className="lc-soft-empty"><Icon name="check" size={22} /> 目前没有薄弱点，保持复习节奏。</div>}
        </section>
      </div>

      <section className="lc-card lc-attempts-card">
        <SectionTitle title="作业与评估记录" subtitle="最近 10 次" icon="trophy" action={<span className="lc-muted">通过线 80 分</span>} />
        {stats.attempts.length ? (
          <div className="lc-attempt-table">
            <div className="lc-attempt-head"><span>课时</span><span>结果</span><span>得分</span><span>掌握度</span><span>时间</span><span /></div>
            {stats.attempts.slice(0, 10).map(attempt => (
              <button type="button" key={attempt.id} className="lc-attempt-row" onClick={() => openLesson(attempt.lessonId)}>
                <span className="lc-attempt-title"><strong>{attempt.lessonTitle}</strong><small>{attempt.kind === 'remediation' ? '强化练习' : '课时作业'}</small></span>
                <span><Badge tone={attempt.passed ? 'green' : 'red'}>{attempt.passed ? '通过' : '待加强'}</Badge></span>
                <span className="lc-attempt-score">{attempt.score}</span>
                <span>{Object.values(attempt.conceptScores || {}).length ? Math.round(Object.values(attempt.conceptScores).reduce((a, b) => a + b, 0) / Object.values(attempt.conceptScores).length) + '%' : '—'}</span>
                <span>{relativeDate(attempt.createdAt)}</span>
                <span><Icon name="chevron" size={14} /></span>
              </button>
            ))}
          </div>
        ) : <div className="lc-soft-empty"><Icon name="file" size={22} /> 还没有作业记录。完成第一节课后会出现在这里。</div>}
      </section>

      <section className="lc-card lc-danger-card">
        <SectionTitle title="档案管理" subtitle="删除后不可恢复" icon="trash" />
        <div className="lc-danger-row">
          <div>
            <strong>删除这个学生档案</strong>
            <p>会同时删除「{student.name}」的课程、课时、作业和学习记录{student.demo ? '（示例档案）' : ''}。</p>
          </div>
          <Button variant="danger" icon="trash" onClick={() => {
            if (window.confirm('确定删除「' + student.name + '」的档案吗？该学生的课程、课时、作业和学习记录都会删除，且不可恢复。')) deleteStudent(student.id)
          }}>删除档案</Button>
        </div>
      </section>
    </div>
  )
}
