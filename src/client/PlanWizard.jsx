import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from './App.jsx'
import { Icon, SubjectGlyph } from './icons.jsx'
import { Badge, Button, Modal, ProgressBar, SubjectBadge, cx } from './common.jsx'
import { ENABLED_SUBJECTS, dateKey, evaluatePlacement, getPlacementQuestions, getSubject, levelLabel, outlineFor } from '../engine.js'
import { playClip, stopPlaybackOf, usePlayingId } from './playback.js'
import { startRecognition as startSpeechRecognition, recognitionSupported } from './recognition.js'
import { AssessmentView, OutlineCard } from './AssessmentView.jsx'

const WEEKDAYS = [{ id: 1, label: '一' }, { id: 2, label: '二' }, { id: 3, label: '三' }, { id: 4, label: '四' }, { id: 5, label: '五' }, { id: 6, label: '六' }, { id: 7, label: '日' }]
const LEARNING_STYLES = ['先聊清概念', '看例子模仿', '动手做项目', '小测帮我校准', '读材料自学']

function speechSimilarity(target, actual) {
  const expected = String(target || '').toLowerCase().match(/[a-z0-9']+/g) || []
  const got = new Set(String(actual || '').toLowerCase().match(/[a-z0-9']+/g) || [])
  if (!expected.length) return 0
  return Math.round(expected.filter(word => got.has(word)).length / expected.length * 100)
}

function previewSlots(startDate, weekdays, count) {
  const slots = []
  let cursor = new Date((startDate || dateKey(new Date())) + 'T00:00:00')
  for (let guard = 0; slots.length < count && guard < 120; guard++) {
    const weekday = cursor.getDay() === 0 ? 7 : cursor.getDay()
    if (weekdays.includes(weekday)) slots.push(dateKey(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }
  return slots
}

export function PlanWizard({ initial, onClose, onCreate }) {
  const { t, persistence, books, notify, student, updateStudent } = useApp()
  const isBook = initial.mode === 'book'
  const book = isBook ? books.find(item => item.id === initial.bookId) : null
  const steps = isBook ? ['subject', 'level', 'outline', 'schedule'] : ['subject', 'track', 'about', 'test', 'outline', 'schedule']
  const [step, setStep] = useState(steps[0])
  const [subjectId, setSubjectId] = useState(initial.subjectId || (isBook ? 'chinese' : 'english'))
  const [goal, setGoal] = useState(student?.goal || '')
  const [learner, setLearner] = useState({ role: '', interests: '', styles: [] })
  const [trackIds, setTrackIds] = useState([])
  const [answers, setAnswers] = useState({})
  const [placement, setPlacement] = useState(null)
  const [level, setLevel] = useState(student?.profile?.subjectLevels?.[subjectId] ?? 1)
  const [pages, setPages] = useState([])
  const [resources, setResources] = useState([])
  const [outlineState, setOutlineState] = useState({ loading: false, loaded: false, error: '', note: '' })
  const [weekdays, setWeekdays] = useState(student?.weekdays || [1, 3, 5])
  const [startDate, setStartDate] = useState(dateKey(new Date(Date.now() + 86400000)))
  const [sessionMinutes, setSessionMinutes] = useState(student?.minutesPerDay || 30)
  const [creating, setCreating] = useState(false)
  const [customUrl, setCustomUrl] = useState('')
  const [customLoading, setCustomLoading] = useState(false)
  const [expandedModules, setExpandedModules] = useState([])
  const [coachOpen, setCoachOpen] = useState(false)
  const [aiSessionId, setAiSessionId] = useState(null)
  const [aiOutline, setAiOutline] = useState(null)
  const [builtinTest, setBuiltinTest] = useState(false)
  const [starter, setStarter] = useState(false)
  const aiOutlineRef = useRef(null)
  const subject = getSubject(subjectId)
  const starterHintText = subjectId === 'english'
    ? t('starterHint')
    : subjectId === 'programming' ? t('starterHintProgramming') : t('starterHintMath')
  const baseChoice = starter || Number(level) === 0 ? 0 : (Number(level) >= 2 ? 2 : 1)
  const baseHintText = baseChoice === 0 ? starterHintText : t('levelHintRubric')
  const resetAssessmentDraft = () => {
    setAiSessionId(null)
    setAiOutline(null)
    setPlacement(null)
    aiOutlineRef.current = null
  }
  const chooseBase = (choice) => {
    setStarter(choice === 0)
    setLevel(choice)
    resetAssessmentDraft()
  }
  const background = useMemo(() => [
    learner.role.trim() && '身份/阶段：' + learner.role.trim(),
    learner.interests.trim() && '兴趣与想做的项目：' + learner.interests.trim(),
    goal.trim() && '学习目标：' + goal.trim(),
    learner.styles.length && '偏好学习方式：' + learner.styles.join('、'),
  ].filter(Boolean).join('；').slice(0, 600), [learner, goal])
  const profileComplete = Boolean(learner.role.trim() && learner.interests.trim() && goal.trim())
  const updateLearner = (patch) => {
    setLearner(prev => ({ ...prev, ...patch }))
    if (aiSessionId || aiOutline || placement) resetAssessmentDraft()
  }
  const updateGoal = (value) => {
    setGoal(String(value).slice(0, 240))
    if (aiSessionId || aiOutline || placement) resetAssessmentDraft()
  }
  const toggleStyle = (style) => updateLearner({ styles: learner.styles.includes(style) ? learner.styles.filter(item => item !== style) : [...learner.styles, style] })
  const saveLearner = () => {
    if (!profileComplete || !student) return false
    updateStudent(student.id, {
      goal: goal.trim(),
      profile: {
        role: learner.role.trim(),
        interests: learner.interests.trim(),
        learningStyles: learner.styles,
        background,
      },
    })
    return true
  }
  const aiTest = !isBook && !builtinTest
  const questions = useMemo(() => getPlacementQuestions(subjectId, trackIds), [subjectId, trackIds])
  const answerable = useMemo(() => questions.filter(question => question.type !== 'note'), [questions])
  const answered = answerable.filter(question => answers[question.id] !== undefined && String(answers[question.id]).trim() !== '').length
  const stepIndex = steps.indexOf(step)
  const outline = useMemo(() => outlineFor(subjectId, level, trackIds), [subjectId, level, trackIds])
  const aiLessonCount = aiOutline && Array.isArray(aiOutline.modules)
    ? aiOutline.modules.reduce((sum, module) => sum + (Array.isArray(module.lessons) ? module.lessons.length : 0), 0)
    : 0
  const estimated = isBook ? Math.min(8, book?.chapters?.length || 6) : aiOutline ? Math.max(1, aiLessonCount) : outline.reduce((sum, module) => sum + module.lessons.length, 0)
  useEffect(() => { setExpandedModules(outline.map(module => module.id)) }, [outline])

  // Defensive guard: a generated AI outline must always land on the outline step,
  // even if the assessment callback raced with a step/state change.
  useEffect(() => {
    if (!aiOutline || aiOutline === aiOutlineRef.current) return
    aiOutlineRef.current = aiOutline
    setStep(prev => prev === 'schedule' ? 'schedule' : 'outline')
  }, [aiOutline])
  const slots = previewSlots(startDate, weekdays, Math.min(6, estimated))

  useEffect(() => {
    setAnswers({})
    setPlacement(null)
    setAiSessionId(null)
    setAiOutline(null)
    setBuiltinTest(false)
  }, [trackIds.join(',')])

  // Changing the beginner choice starts a fresh assessment session.
  useEffect(() => {
    setAiSessionId(null)
    setAiOutline(null)
    setPlacement(null)
  }, [starter])

  useEffect(() => {
    setLevel(student?.profile?.subjectLevels?.[subjectId] ?? 1)
    setTrackIds([])
    setAnswers({})
    setPlacement(null)
    setPages([])
    setResources([])
    setAiSessionId(null)
    setAiOutline(null)
    setBuiltinTest(false)
    setStarter(false)
    setOutlineState({ loading: false, loaded: false, error: '', note: '' })
  }, [subjectId, student?.id])

  useEffect(() => {
    const profile = student?.profile || {}
    setLearner({
      role: typeof profile.role === 'string' ? profile.role : '',
      interests: typeof profile.interests === 'string' ? profile.interests : '',
      styles: Array.isArray(profile.learningStyles) ? profile.learningStyles : [],
    })
    setGoal(student?.goal || '')
  }, [student?.id])

  const toggleDay = (id) => setWeekdays(prev => prev.includes(id) ? (prev.length > 1 ? prev.filter(day => day !== id) : prev) : [...prev, id].sort((a, b) => a - b))
  const toggleTrack = (id) => setTrackIds(prev => subjectId === 'english'
    ? (prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id])
    : [id])

  const loadOutline = async (targetSubject = subjectId, targetLevel = level) => {
    setOutlineState({ loading: true, loaded: false, error: '', note: '' })
    try {
      const trackNames = (getSubject(targetSubject).tracks || []).filter(track => trackIds.includes(track.id)).map(track => track.name).join(' / ')
      const data = await persistence.fetchSyllabus(targetSubject, levelLabel(targetSubject, targetLevel), [goal, trackNames].filter(Boolean).join(' · '))
      setPages(Array.isArray(data.pages) ? data.pages : [])
      setResources(Array.isArray(data.resources) ? data.resources : [])
      setOutlineState({ loading: false, loaded: true, error: '', note: data.note || '' })
    } catch (error) {
      setOutlineState({ loading: false, loaded: true, error: error instanceof Error ? error.message : String(error), note: '' })
    }
  }

  const goNext = () => {
    if (step === 'subject') { setStep(isBook ? 'level' : 'track'); return }
    if (step === 'track') {
      if (!trackIds.length) return
      setStep('about')
      return
    }
    if (step === 'about') {
      if (!saveLearner()) return
      setStep('test')
      return
    }
    if (step === 'test') {
      // `answered` only counts answerable questions; the note row must not block Next.
      if (answered < answerable.length) return
      const result = evaluatePlacement(subjectId, answers, questions)
      setPlacement({ ...result, date: dateKey(new Date()), trackIds })
      setLevel(result.level)
      setStep('outline')
      void loadOutline(subjectId, result.level)
      return
    }
    if (step === 'level') { setStep('outline'); setOutlineState({ loading: false, loaded: true, error: '', note: '' }); return }
    if (step === 'outline') { setStep('schedule'); return }
  }

  const goBack = () => {
    if (stepIndex <= 0) return
    setStep(steps[stepIndex - 1])
  }

  const skipTest = () => {
    const fallback = 1
    setPlacement({ score: 0, level: fallback, total: 0, correct: 0, skipped: true, date: dateKey(new Date()) })
    setLevel(fallback)
    setStep('outline')
    void loadOutline(subjectId, fallback)
  }

  /** Explicit, idempotent hand-off from the AI assessment to the outline step. */
  const handleAiAssessmentComplete = (payload) => {
    const verdict = payload && payload.verdict && typeof payload.verdict === 'object' ? payload.verdict : null
    if (!verdict) {
      notify(t('aiResultMissing'), 'error')
      return
    }
    const engineLevel = Number(verdict.engineLevel)
    const nextLevel = Math.max(0, Math.min(subject.levels.length - 1, Number.isFinite(engineLevel) ? engineLevel : level))
    const nextOutline = payload.outline && typeof payload.outline === 'object' ? payload.outline : null
    setPlacement({ ...verdict, date: dateKey(new Date()), trackIds })
    setLevel(nextLevel)
    setAiOutline(nextOutline)
    aiOutlineRef.current = nextOutline
    if (nextOutline) {
      setOutlineState({ loading: false, loaded: true, error: '', note: '' })
      setPages([])
      setResources([])
    } else {
      setOutlineState({ loading: true, loaded: false, error: '', note: '' })
      void loadOutline(subjectId, nextLevel)
    }
    // The report already showed the outline. When an AI outline exists, jump
    // straight to scheduling so the next click generates the course; only the
    // built-in fallback needs the outline confirmation step.
    setStep(nextOutline ? 'schedule' : 'outline')
  }

  const fallbackToBuiltinTest = () => {
    // Keep `aiSessionId`: switching back to "返回 AI 测评" resumes the same session.
    setBuiltinTest(true)
  }

  const addCustomUrl = async () => {
    if (!customUrl.trim()) return
    setCustomLoading(true)
    try {
      const data = await persistence.fetchUrl(customUrl.trim())
      const text = String(data.text || '')
      const page = {
        title: data.title || '自定义大纲',
        url: data.url || customUrl.trim(),
        extract: text.slice(0, 3000),
        sections: [],
      }
      setPages(prev => [page, ...prev].slice(0, 4))
      notify('已加入自定义大纲参考')
      setCustomUrl('')
    } catch (error) {
      notify('读取链接失败：' + (error instanceof Error ? error.message : String(error)), 'error')
    } finally { setCustomLoading(false) }
  }

  const applyDifficulty = (nextLevel) => {
    const bounded = Math.max(0, Math.min(subject.levels.length - 1, nextLevel))
    setLevel(bounded)
    setPlacement(prev => prev ? { ...prev, level: bounded, adjusted: true } : prev)
    setCoachOpen(false)
    void loadOutline(subjectId, bounded)
    notify('难度已调整为 ' + levelLabel(subjectId, bounded) + '，大纲正在重新生成')
  }

  const finish = async () => {
    setCreating(true)
    try {
      await onCreate({
        mode: isBook ? 'book' : 'course',
        subjectId,
        trackIds,
        level,
        goal,
        placement,
        pages,
        bookId: initial.bookId,
        settings: { weekdays, startDate, sessionMinutes },
        sessionMinutes,
        aiOutline: aiOutline || null,
        starter: starter === true,
        summary: aiOutline
          ? '由' + t('aiSourceAi') + '与个性化大纲生成，按每周 ' + weekdays.length + ' 天安排。'
          : '由' + (placement?.sections ? '听/读/写/语法/口语摸底' : '水平了解') + '与学习路线生成，按每周 ' + weekdays.length + ' 天安排。',
      })
    } catch (error) {
      notify('生成课程失败：' + (error instanceof Error ? error.message : String(error)), 'error')
      setCreating(false)
    }
  }

  const stepLabel = { subject: '选择学科', track: '选择方向', about: '了解你', test: '了解水平', level: '起始水平', outline: '确认大纲', schedule: '安排日历' }
  const canNext = step === 'subject' || step === 'level' || step === 'outline' || (step === 'track' && trackIds.length > 0) || (step === 'about' && profileComplete) || (step === 'test' && answered === answerable.length)

  return (
    <Modal open title="新建学习计划" onClose={onClose}
      width={1000} className="lc-wizard-modal"
      footer={step === 'test' && aiTest ? null : (
        <div className="lc-wizard-footer">
          <div className="lc-wizard-footer-note">
            {step === 'schedule'
              ? '生成后会自动进入第一节课，并写入学习日历。'
              : step === 'test' && aiTest
                ? 'AI 会先聊几句了解你，再用几个小尝试校准水平；完成后一起看学习路线。'
                : '所有学习记录都会保存在本地数据库。'}
          </div>
          <div className="lc-wizard-footer-actions">
            {stepIndex > 0 ? <Button variant="ghost" onClick={goBack} icon="left">上一步</Button> : <Button variant="ghost" onClick={onClose}>取消</Button>}
            {step === 'schedule' ? (
              <Button onClick={finish} disabled={creating} icon="spark">{creating ? '正在生成…' : '生成学习计划'}</Button>
            ) : step === 'test' && aiTest ? null : (
              <Button onClick={goNext} disabled={!canNext} icon="arrow">下一步</Button>
            )}
          </div>
        </div>
      )}>
      <div className="lc-wizard">
        <div className="lc-wizard-steps">
          {steps.map((item, index) => (
            <div key={item} className={cx('lc-wizard-step', index === stepIndex && 'is-active', index < stepIndex && 'is-done')}>
              <span>{index < stepIndex ? <Icon name="check" size={13} /> : index + 1}</span>
              <strong>{stepLabel[item]}</strong>
            </div>
          ))}
        </div>

        {step === 'subject' ? (
          <div className="lc-wizard-section">
            <div className="lc-wizard-heading"><span className="lc-eyebrow">STEP 1</span><h2>{isBook ? '这本书要放到哪个学科？' : '你想学什么？'}</h2><p>先选一个方向。之后可以继续添加其他学科的计划。</p></div>
            <div className="lc-subject-picker">
              {ENABLED_SUBJECTS.map(item => (
                <button type="button" key={item.id} className={cx('lc-subject-option', 'lc-subject-' + item.color, subjectId === item.id && 'is-active')} onClick={() => setSubjectId(item.id)}>
                  <span className="lc-subject-option-icon"><SubjectGlyph subjectId={item.id} size={24} /></span>
                  <span><strong>{item.name}</strong><small>{item.tagline}</small></span>
                  {subjectId === item.id ? <Icon name="check" size={16} /> : null}
                </button>
              ))}
            </div>
            {isBook ? <label className="lc-field"><span>这次想达成什么？（可选）</span><textarea rows={2} value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="例如：三个月内读完这本书，能复述每一章。" /></label> : null}
            {isBook ? <div className="lc-book-selected"><Icon name="book" size={17} /><div><strong>{book?.title || initial.bookTitle}</strong><small>{book?.chars?.toLocaleString() || '—'} 字 · {book?.chapters?.length || 0} 个章节</small></div></div> : null}
          </div>
        ) : null}

        {step === 'track' ? (
          <div className="lc-wizard-section">
            <div className="lc-wizard-heading">
              <span className="lc-eyebrow">STEP 2</span>
              <h2>{subjectId === 'english' ? '你想练哪些英语场景？' : subjectId === 'programming' ? '你想学哪门编程语言？' : '你想先补哪一块数学？'}</h2>
              <p>{subjectId === 'english' ? '可以多选。接下来的聊天和小尝试会覆盖听力、阅读、写作、语法和口语，并贴近你选的方向。' : '选择后，聊天、小尝试和课程模块都会对应该方向。'}</p>
            </div>
            <div className={cx('lc-track-picker', subjectId === 'english' && 'is-multi')}>
              {(subject.tracks || []).map(track => {
                const active = trackIds.includes(track.id)
                return (
                  <button type="button" key={track.id} className={cx('lc-track-option', active && 'is-active')} onClick={() => toggleTrack(track.id)} aria-pressed={active}>
                    <span className="lc-track-check">{active ? <Icon name="check" size={13} /> : null}</span>
                    <span><strong>{track.name}</strong><small>{track.blurb}</small></span>
                    <span className="lc-track-tags">{track.tags?.map(tag => <em key={tag}>{tag}</em>)}</span>
                  </button>
                )
              })}
            </div>
            {subjectId === 'english' ? <div className="lc-wizard-note"><Icon name="info" size={14} /> 选多个方向时，第一项作为本次摸底的主场景，其余方向会在课程中混合出现。</div> : null}
          </div>
        ) : null}

        {step === 'about' ? (
          <div className="lc-wizard-section">
            <div className="lc-wizard-heading">
              <span className="lc-eyebrow">STEP 3</span>
              <h2>{profileComplete ? '确认你的学习画像' : '先补充个人信息，再开始摸底'}</h2>
              <p>这不是考试。先让我知道你是谁、对什么感兴趣、想做出什么，以及喜欢怎么学；之后我会用聊天 + 少量小任务来了解你的水平，再一起定课程方向。</p>
            </div>
            <div className="lc-learner-form">
              <label className="lc-field">
                <span>你现在是什么身份 / 在做什么？<em>必填</em></span>
                <textarea rows={2} maxLength={200} value={learner.role} onChange={(event) => updateLearner({ role: event.target.value })} placeholder="例如：大三学生，课余自学编程；或者：在职后端，想补 Python 数据分析。" />
              </label>
              <label className="lc-field">
                <span>你对什么感兴趣，或者想做出什么？<em>必填</em></span>
                <textarea rows={2} maxLength={240} value={learner.interests} onChange={(event) => updateLearner({ interests: event.target.value })} placeholder="例如：想做一个小游戏、一个自动整理文件的脚本、一个能记单词的小工具；或者喜欢看英文技术文档、想读懂论文。" />
              </label>
              <label className="lc-field">
                <span>这段时间最想达成什么？<em>必填</em></span>
                <textarea rows={2} maxLength={240} value={goal} onChange={(event) => updateGoal(event.target.value)} placeholder="例如：两个月内能独立写一个小项目；能开口做 3 分钟英文项目介绍；能看懂 C++ 指针和 STL。" />
              </label>
              <div className="lc-field">
                <span>你更喜欢怎么学？可多选</span>
                <div className="lc-chip-row">
                  {LEARNING_STYLES.map(style => (
                    <button type="button" key={style} className={cx('lc-chip', learner.styles.includes(style) && 'is-active')} aria-pressed={learner.styles.includes(style)} onClick={() => toggleStyle(style)}>{style}</button>
                  ))}
                </div>
              </div>
              <div className="lc-starter-picker">
                <div className="lc-starter-head">
                  <span className="lc-starter-label">{t('starterChoiceLabel')}</span>
                  <div className="lc-segment" role="group" aria-label={t('starterChoiceLabel')}>
                    <button type="button" className={cx(baseChoice === 0 && 'is-active')} aria-pressed={baseChoice === 0} onClick={() => chooseBase(0)}>{t('starterZero')}</button>
                    <button type="button" className={cx(baseChoice === 1 && 'is-active')} aria-pressed={baseChoice === 1} onClick={() => chooseBase(1)}>{t('starterSome')}</button>
                    <button type="button" className={cx(baseChoice === 2 && 'is-active')} aria-pressed={baseChoice === 2} onClick={() => chooseBase(2)}>{t('starterSkilled')}</button>
                  </div>
                </div>
                <p className="lc-starter-hint"><Icon name="info" size={13} /> {baseHintText}</p>
              </div>
              <div className="lc-learner-foot">
                <div className="lc-wizard-note"><Icon name="info" size={14} /> 这些信息会保存到学生档案，用于生成摸底和课程；不会上传到第三方。{!profileComplete ? ' 标有“必填”的三项填完后才能继续。' : ''}</div>
                <button type="button" className="lc-text-link" onClick={() => setBuiltinTest(true)}>{t('aiUseBuiltin')} <Icon name="arrow" size={12} /></button>
              </div>
            </div>
          </div>
        ) : null}

        {step === 'test' && aiTest ? (
          <AssessmentView
            subject={subject}
            trackIds={trackIds}
            goal={goal}
            level={Math.min(2, Math.max(0, Number(level) || 0))}
            starter={starter}
            background={background}
            initialSessionId={aiSessionId}
            onSessionChange={setAiSessionId}
            onUseBuiltinTest={fallbackToBuiltinTest}
            onComplete={handleAiAssessmentComplete}
            onBack={goBack}
          />
        ) : null}

        {step === 'test' && !aiTest ? (
          <div className="lc-wizard-section">
            <div className="lc-wizard-heading"><span className="lc-eyebrow">STEP 4</span><h2>{subject.name + '内置小测'}</h2><p>不是考试；不会的可以选“我不知道”，它只用来校准起点。</p></div>
            <div className="lc-placement-progress"><span>已作答 {answered} / {answerable.length}</span><ProgressBar value={(answered / answerable.length) * 100} /></div>
            <div className="lc-placement-list">
              {questions.map((question, index) => (
                <PlacementBlock key={question.id} question={question} index={index} value={answers[question.id]} onChange={(value) => setAnswers(prev => ({ ...prev, [question.id]: value }))} />
              ))}
            </div>
            <button type="button" className="lc-text-link" onClick={() => setBuiltinTest(false)}>返回 {t('aiSubjectAssessment')} <Icon name="arrow" size={13} /></button>
            <button type="button" className="lc-text-link" onClick={skipTest}>暂时跳过小测，从基础水平开始 <Icon name="arrow" size={13} /></button>
          </div>
        ) : null}

        {step === 'level' ? (
          <div className="lc-wizard-section">
            <div className="lc-wizard-heading"><span className="lc-eyebrow">STEP 2</span><h2>选择起始水平</h2><p>书籍内容固定，按你目前能读懂的程度选择。之后可以随时调整。</p></div>
            <div className="lc-level-picker">
              {subject.levels.map((item, index) => (
                <button type="button" key={item.id} className={cx('lc-level-option', level === index && 'is-active')} onClick={() => setLevel(index)}>
                  <span>{item.short}</span><strong>{item.name}</strong><small>{index <= 1 ? '先从基础读起' : index === 2 ? '有一定基础' : '希望更有挑战'}</small>
                </button>
              ))}
            </div>
            <div className="lc-book-selected"><Icon name="book" size={17} /><div><strong>{book?.title || initial.bookTitle}</strong><small>{book?.chapters?.length || 0} 个章节会被拆成精读单元</small></div></div>
          </div>
        ) : null}

        {step === 'outline' ? (
          <div className="lc-wizard-section">
            <div className="lc-wizard-heading"><span className="lc-eyebrow">STEP {isBook ? 3 : 5}</span><h2>{isBook ? '精读路径' : '课程大纲'}</h2><p>{isBook ? '按章节顺序阅读，每章配理解题。' : aiOutline ? t('aiOutlineReady') : '下面就是实际会学习的内容。觉得太难或太简单，可以随时调整难度。'}</p></div>
            <div className="lc-outline-summary">
              <div><span>学科</span><strong>{subject.name}</strong></div>
              <div><span>方向</span><strong>{trackIds.length ? trackIds.map(id => subject.tracks?.find(track => track.id === id)?.name || id).join(' / ') : levelLabel(subjectId, level)}</strong></div>
              <div><span>水平</span><strong>{placement?.overall === 'A0' ? t('starterLevelA0') : placement?.overall || levelLabel(subjectId, level)}</strong></div>
              <div><span>预计课时</span><strong>{estimated} 节</strong></div>
              <div><span>参考来源</span><strong>{isBook ? '书籍正文' : aiOutline ? t('aiSourceAi') : pages.length + ' 条网络资料'}</strong></div>
            </div>
            {!isBook && placement && placement.overall ? (
              <div className="lc-ai-outline-rhythm">
                <Icon name="spark" size={14} />
                <span>{t('aiVerdict')}：{placement.overall}{placement.summary ? ' · ' + placement.summary : ''}</span>
              </div>
            ) : null}
            {placement?.sections ? (
              <div className="lc-placement-sections">
                {Object.entries(placement.sections).map(([section, value]) => (
                  <div key={section} className="lc-placement-section">
                    <span>{({ grammar: '语法', listening: '听力', reading: '阅读', writing: '写作', speaking: '口语' })[section] || section}</span>
                    <div><i style={{ width: Math.max(4, value) + '%' }} /></div>
                    <strong>{value}</strong>
                  </div>
                ))}
                <button type="button" className="lc-text-link" onClick={() => setCoachOpen(true)}>难度不合适？和教练聊聊 <Icon name="arrow" size={12} /></button>
              </div>
            ) : null}
            {!isBook && aiOutline ? <OutlineCard outline={aiOutline} t={t} /> : null}
            {!isBook && !aiOutline ? (
              <>
                <div className="lc-outline-loading">
                  {outlineState.loading ? <><span className="lc-spinner" /> 正在从网上寻找适合当前水平的大纲…</> : outlineState.error ? <><Icon name="info" size={15} /> 网络大纲读取失败：{outlineState.error}，将使用内置大纲。</> : <><Icon name="check" size={15} /> {outlineState.note || '已获取网络参考。'}</>}
                  <Button size="sm" variant="ghost" icon="refresh" onClick={() => void loadOutline()} disabled={outlineState.loading}>重新获取</Button>
                </div>
                <div className="lc-outline-modules detailed">
                  {outline.map((module, index) => {
                    const open = expandedModules.includes(module.id)
                    return (
                      <div key={module.id} className={cx('lc-outline-module', open && 'is-open')}>
                        <button type="button" className="lc-outline-module-head" onClick={() => setExpandedModules(prev => prev.includes(module.id) ? prev.filter(id => id !== module.id) : [...prev, module.id])}>
                          <span>{String(index + 1).padStart(2, '0')}</span>
                          <div><strong>{module.title}</strong><small>{module.blurb} · {module.lessons.length} 课时</small></div>
                          <Icon name={open ? 'up' : 'down'} size={14} />
                        </button>
                        {open ? (
                          <div className="lc-outline-lessons">
                            {module.lessons.map(lesson => (
                              <div key={lesson.id} className="lc-outline-lesson">
                                <span className="lc-outline-lesson-dot" />
                                <div><strong>{lesson.title}</strong><small>{lesson.goal}</small><em>{lesson.concepts.join(' · ')}</em></div>
                                <span className="lc-outline-minutes">{lesson.minutes}′</span>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
                {pages.length ? (
                  <div className="lc-outline-sources">
                    <div className="lc-reader-subhead"><Icon name="globe" size={15} /> 网络参考</div>
                    {pages.map((page, index) => (
                      <a key={index} href={page.url} target="_blank" rel="noreferrer" className="lc-outline-source">
                        <span className="lc-source-number">{index + 1}</span>
                        <span><strong>{page.title}</strong><small>{String(page.extract || '').slice(0, 120)}…</small></span>
                        <Icon name="arrow" size={14} />
                      </a>
                    ))}
                  </div>
                ) : null}
                {resources.length ? <div className="lc-resource-chips">{resources.map(item => <a key={item.url} href={item.url} target="_blank" rel="noreferrer">{item.title} <Icon name="arrow" size={11} /></a>)}</div> : null}
                <div className="lc-custom-source">
                  <div><strong>有指定的大纲链接？</strong><span>粘贴公开网页链接，我们会读取正文作为额外参考。</span></div>
                  <div className="lc-inline-input"><input value={customUrl} onChange={(event) => setCustomUrl(event.target.value)} placeholder="https://…" aria-label="自定义大纲链接" /><Button size="sm" variant="ghost" onClick={() => void addCustomUrl()} disabled={customLoading || !customUrl.trim()}>{customLoading ? '读取中' : '加入'}</Button></div>
                </div>
              </>
            ) : null}
            {isBook ? (
              <div className="lc-book-outline">
                {(book?.chapters || []).slice(0, 8).map((chapter, index) => (
                  <div key={index} className="lc-outline-module"><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{chapter.title}</strong><small>{chapter.chars || 0} 字 · 精读 + 理解题</small></div></div>
                ))}
              </div>
            ) : null}
            <div className="lc-outline-cta">
              <Button icon="calendar" onClick={goNext}>{t('planToCalendar')} <Icon name="arrow" size={13} /></Button>
            </div>
          </div>
        ) : null}

        {step === 'schedule' ? (
          <div className="lc-wizard-section">
            <div className="lc-wizard-heading"><span className="lc-eyebrow">STEP {isBook ? 4 : 6}</span><h2>把学习放进日历</h2><p>选好节奏，我们会为每节课分配日期。之后可以在日历里查看。</p></div>
            <div className="lc-schedule-grid">
              <div>
                <div className="lc-field"><span>每周学习日</span><div className="lc-weekday-picker">{WEEKDAYS.map(day => <button type="button" key={day.id} className={cx('lc-weekday', weekdays.includes(day.id) && 'is-active')} onClick={() => toggleDay(day.id)}>周{day.label}</button>)}</div></div>
                <div className="lc-field"><span>开始日期</span><input type="date" value={startDate} min={dateKey(new Date())} onChange={(event) => setStartDate(event.target.value)} /></div>
                <div className="lc-field"><span>每次时长</span><div className="lc-segment">{[20, 30, 40, 60].map(value => <button type="button" key={value} className={cx(sessionMinutes === value && 'is-active')} onClick={() => setSessionMinutes(value)}>{value} 分钟</button>)}</div></div>
              </div>
              <div className="lc-schedule-preview">
                <div className="lc-reader-subhead"><Icon name="calendar" size={15} /> 前 {slots.length} 次安排</div>
                {slots.map((date, index) => (
                  <div key={date} className="lc-schedule-slot"><span>{String(index + 1).padStart(2, '0')}</span><strong>{date}</strong><small>周{['日', '一', '二', '三', '四', '五', '六'][new Date(date + 'T00:00:00').getDay()]} · {sessionMinutes} 分钟</small></div>
                ))}
                <div className="lc-schedule-note"><Icon name="info" size={14} /> 完成一节课后才会解锁下一节；没掌握会自动插入强化课。</div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
      {coachOpen ? <DifficultyCoach subject={subject} level={level} trackNames={trackIds.map(id => subject.tracks?.find(track => track.id === id)?.name).filter(Boolean)} onClose={() => setCoachOpen(false)} onApply={applyDifficulty} /> : null}
    </Modal>
  )
}


function DifficultyCoach({ subject, level, trackNames, onClose, onApply }) {
  const [mood, setMood] = useState('')
  const [reasons, setReasons] = useState([])
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([])
  const [suggested, setSuggested] = useState(level)
  const reasonOptions = subject.id === 'english'
    ? ['词汇太多', '语法听不懂', '听力太快', '阅读太长', '写作没思路', '口语不敢开口']
    : subject.id === 'programming'
      ? ['语法不熟', '题目太难', '概念太抽象', '练习太少', '太简单']
      : ['计算跟不上', '概念不理解', '题目太难', '步骤太多', '太简单']
  const moodLabel = { too_hard: '太难了', a_bit_hard: '有点难', just_right: '刚好', a_bit_easy: '有点简单', too_easy: '太简单了' }

  const chooseMood = (value) => {
    setMood(value)
    const reply = value === 'just_right'
      ? '那就保持当前难度。我会保留这个节奏，先按大纲走。'
      : '我听到了。是哪里让你有这种感觉？可以选几个原因，也可以直接告诉我。'
    setMessages([{ role: 'coach', text: reply }])
    if (value === 'just_right') setSuggested(level)
  }
  const toggleReason = (reason) => setReasons(prev => prev.includes(reason) ? prev.filter(item => item !== reason) : [...prev, reason])
  const analyze = () => {
    const hard = mood === 'too_hard' || mood === 'a_bit_hard'
    const easy = mood === 'too_easy' || mood === 'a_bit_easy'
    const delta = hard ? -1 : easy ? 1 : 0
    const next = Math.max(0, Math.min(subject.levels.length - 1, level + delta))
    setSuggested(next)
    const detail = reasons.length ? '你提到：' + reasons.join('、') + '。' : ''
    const specific = text.trim() ? '你还说：“' + text.trim().slice(0, 80) + '”。' : ''
    const advice = hard
      ? '我会把新概念密度降下来：先补关键基础，减少一次出现的新词，听力和阅读加提示，练习以模仿和小步复述为主。'
      : easy
        ? '我会提高挑战：减少重复练习，加入更长的真实材料和综合任务，让你更快进入下一层。'
        : '我会保持当前难度，并把练习节奏调顺。'
    setMessages(prev => [
      ...prev,
      { role: 'user', text: [moodLabel[mood], reasons.join(' / '), text.trim()].filter(Boolean).join(' · ') },
      { role: 'coach', text: detail + specific + advice },
    ])
  }
  const adjustSuggested = (amount) => {
    const next = Math.max(0, Math.min(subject.levels.length - 1, suggested + amount))
    setSuggested(next)
    setMessages(prev => [...prev, { role: 'coach', text: '好，我把建议调整为 ' + levelLabel(subject.id, next) + '。你可以继续告诉我哪里还不合适。' }])
  }
  const canAnalyze = Boolean(mood && (reasons.length || text.trim() || mood === 'just_right'))

  return (
    <div className="lc-coach-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="lc-coach" role="dialog" aria-modal="true" aria-labelledby="lc-coach-title">
        <div className="lc-coach-head">
          <div><span className="lc-eyebrow">LEARNING COACH</span><h2 id="lc-coach-title">难度校准</h2><p>{subject.name}{trackNames.length ? ' · ' + trackNames.join(' / ') : ''} · 当前 {levelLabel(subject.id, level)}</p></div>
          <button type="button" className="lc-icon-btn" onClick={onClose} aria-label="关闭"><Icon name="close" size={16} /></button>
        </div>
        <div className="lc-coach-body">
          {!mood ? (
            <div className="lc-coach-start">
              <p>先感觉一下：这份大纲对你来说怎么样？没有标准答案，选最接近的就好。</p>
              <div className="lc-mood-grid">
                {Object.entries(moodLabel).map(([value, label]) => (
                  <button type="button" key={value} className={cx('lc-mood', 'is-' + value)} onClick={() => chooseMood(value)}>{label}</button>
                ))}
              </div>
            </div>
          ) : null}
          {messages.length ? (
            <div className="lc-coach-messages">
              {messages.map((message, index) => <div key={index} className={cx('lc-coach-message', message.role)}>{message.role === 'coach' ? <span className="lc-coach-avatar"><Icon name="brain" size={14} /></span> : null}<p>{message.text}</p></div>)}
            </div>
          ) : null}
          {mood && mood !== 'just_right' ? (
            <div className="lc-coach-form">
              <span>哪里让你有这种感觉？可多选</span>
              <div className="lc-chip-row">{reasonOptions.map(reason => <button type="button" key={reason} className={cx('lc-chip', reasons.includes(reason) && 'is-active')} onClick={() => toggleReason(reason)} aria-pressed={reasons.includes(reason)}>{reason}</button>)}</div>
              <textarea rows={3} value={text} onChange={(event) => setText(event.target.value)} placeholder="也可以具体说说，比如：听力一快就跟不上；阅读生词太多；题目太简单，想要更难的挑战。" />
              <div className="lc-coach-form-actions">
                <Button variant="ghost" size="sm" onClick={() => setMood('')}>重新选择感受</Button>
                <Button size="sm" icon="spark" onClick={analyze} disabled={!canAnalyze}>帮我分析并调整</Button>
              </div>
            </div>
          ) : null}
          {mood ? (
            <div className="lc-coach-actions">
              <div className="lc-coach-suggestion">建议目标：<strong>{levelLabel(subject.id, suggested)}</strong></div>
              <div>
                <Button variant="ghost" size="sm" onClick={() => adjustSuggested(-1)} disabled={suggested <= 0}>再低一点</Button>
                <Button variant="ghost" size="sm" onClick={() => adjustSuggested(1)} disabled={suggested >= subject.levels.length - 1}>再高一点</Button>
                <Button variant="ghost" size="sm" onClick={onClose}>保持当前</Button>
                <Button size="sm" icon="refresh" onClick={() => onApply(suggested)}>按建议重新规划</Button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function PlacementBlock({ question, index, value, onChange }) {
  const { persistence } = useApp()
  const clipId = 'placement-audio:' + (question.id || index)
  const playingId = usePlayingId()
  const playing = playingId === clipId
  const [transcript, setTranscript] = useState('')
  const [listening, setListening] = useState(false)
  const [speechError, setSpeechError] = useState('')
  const recognitionRef = useRef(null)
  const speechMatch = transcript ? speechSimilarity(question.target || '', transcript) : 0
  const hasRecognition = recognitionSupported()
  useEffect(() => () => { recognitionRef.current?.abort?.(); stopPlaybackOf(clipId) }, [clipId])
  if (question.type === 'note') {
    return <div className="lc-placement-note"><Icon name="info" size={15} /> {question.prompt}</div>
  }
  const isChoice = ['mcq', 'listening', 'reading'].includes(question.type)
  const words = question.type === 'writing' ? String(value || '').trim().split(/\s+/).filter(Boolean).length : 0
  const play = () => {
    if (playing) { stopPlaybackOf(clipId); return }
    void playClip(persistence, question.audioScript, {
      id: clipId,
      speed: 0.88,
      onError: (cause) => setSpeechError('音频播放失败：' + (cause.message || String(cause))),
    })
  }
  const startSpeech = () => {
    setSpeechError('')
    setTranscript('')
    const handle = startSpeechRecognition({
      lang: 'en-US',
      onTranscript: (text) => setTranscript(text),
      onState: (state) => setListening(state === 'listening'),
      onError: (info) => {
        setListening(false)
        setSpeechError(info.permission ? '麦克风权限被拒绝。' : '语音识别暂时不可用（' + info.code + '），可按真实感受自评。')
      },
    })
    recognitionRef.current = handle
    setListening(true)
  }
  return (
    <div className={cx('lc-placement-question', 'is-' + question.type)}>
      <div className="lc-placement-title">
        <span>{String(index + 1).padStart(2, '0')}</span>
        <div>
          <div className="lc-placement-meta"><em>{({ grammar: '语法', listening: '听力', reading: '阅读', writing: '写作', speaking: '口语' })[question.section] || question.section}</em>{question.passageTitle ? <span>{question.passageTitle}</span> : null}</div>
          <p>{question.prompt}</p>
        </div>
      </div>
      {question.type === 'listening' ? (
        <div className="lc-placement-audio">
          <button type="button" className={cx('lc-audio-play', playing && 'is-playing')} onClick={play} aria-label={playing ? '停止播放' : '播放听力材料'}><Icon name={playing ? 'stop' : 'volume'} size={17} /></button>
          <span>{playing ? '正在播放…可以再点一次停止' : '播放听力材料（句间会自然停顿）'}</span>
        </div>
      ) : null}
      {question.type === 'reading' ? <div className="lc-placement-passage"><span>Reading passage</span><p>{question.passage}</p></div> : null}
      {isChoice ? (
        <div className="lc-options">
          {question.options.map((option, optionIndex) => (
            <button type="button" key={optionIndex} aria-pressed={Number(value) === optionIndex} className={cx('lc-option', Number(value) === optionIndex && 'is-selected')} onClick={() => onChange(optionIndex)}>
              <span className="lc-option-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>
            </button>
          ))}
          <button type="button" aria-pressed={Number(value) === -1} className={cx('lc-option', 'is-unsure', Number(value) === -1 && 'is-selected')} onClick={() => onChange(-1)}>
            <span className="lc-option-letter">?</span><span>我不知道 / 还没学过</span>
          </button>
        </div>
      ) : null}
      {question.type === 'writing' ? (
        <div className="lc-placement-writing">
          <textarea aria-label={question.prompt} rows={5} value={value || ''} onChange={(event) => onChange(event.target.value)} placeholder="用英文写 2–4 句，先完成任务要点，不必追求完美。" />
          <div className="lc-field-hint"><span>{words} words</span><span>建议至少 {question.minWords || 40} words</span></div>
        </div>
      ) : null}
      {question.type === 'speaking' ? (
        <div className="lc-placement-speaking">
          <div className="lc-target-line"><span>目标表达</span><strong>{question.target}</strong></div>
          <div className="lc-speak-test">
            <button type="button" className={cx('lc-speak-btn', listening && 'is-listening')} onClick={() => { if (listening) { recognitionRef.current?.stop?.(); setListening(false); return } startSpeech() }}>
              <Icon name="mic" size={14} /> {listening ? '停止识别' : hasRecognition ? '朗读并识别' : '直接自评'}
            </button>
            <span>也可以直接按真实感受自评</span>
          </div>
          {transcript ? <div className="lc-speak-transcript"><strong>{speechMatch}% 匹配</strong><p>{transcript}</p></div> : null}
          {speechError ? <div className="lc-media-warning"><Icon name="info" size={13} /> {speechError}</div> : null}
          <p>按真实感受自评：</p>
          <div className="lc-rating-row" role="group" aria-label="口语自评">
            {[1, 2, 3, 4, 5].map(rating => (
              <button type="button" key={rating} aria-pressed={Number(value) === rating} className={cx('lc-rating', Number(value) === rating && 'is-active')} onClick={() => onChange(rating)}>
                <strong>{rating}</strong><span>{['很难开口', '比较吃力', '基本能说', '比较流利', '流利自然'][rating - 1]}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

