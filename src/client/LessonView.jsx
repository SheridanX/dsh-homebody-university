import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from './App.jsx'
import { Icon, SubjectGlyph } from './icons.jsx'
import { Badge, Button, EmptyState, ProgressBar, ProgressRing, SubjectBadge, cx } from './common.jsx'
import { courseProgress, getSubject } from '../engine.js'
import { englishVoices, speakText, stopSpeech } from './speech.js'
import { neuralTtsStatus, playNeural, stopNeural } from './neuralTts.js'

function elapsedSeconds(start) {
  return Math.max(1, Math.round((Date.now() - start) / 1000))
}

function normalizeWords(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9' ]/g, '').split(/\s+/).filter(Boolean)
}

function similarity(target, actual) {
  const expected = new Set(normalizeWords(target))
  const got = new Set(normalizeWords(actual))
  if (!expected.size) return 0
  let hits = 0
  for (const word of expected) if (got.has(word)) hits += 1
  return Math.round((hits / expected.size) * 100)
}

export function LessonView({ lessonId }) {
  const { state, student, navigate, openLesson, submitAttempt, nextLessonId, notify } = useApp()
  const lesson = state.lessons.find(item => item.id === lessonId)
  const course = lesson ? state.courses.find(item => item.id === lesson.courseId) : null
  const progress = course ? courseProgress(state, course) : { percent: 0, completed: 0, total: 0 }
  const subject = lesson ? getSubject(lesson.subjectId) : null
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [remediation, setRemediation] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [showExplain, setShowExplain] = useState(false)
  const startedAt = useRef(Date.now())
  useEffect(() => {
    setAnswers({})
    setResult(null)
    setRemediation(null)
    setSubmitted(false)
    setShowExplain(false)
    startedAt.current = Date.now()
  }, [lessonId])

  if (!lesson) {
    return <div className="lc-page"><div className="lc-card"><EmptyState icon="book" title="找不到这节课" body="它可能已经被删除，返回课程目录看看。" action={<Button onClick={() => navigate('catalog')}>返回课程目录</Button>} /></div></div>
  }

  const existingAttempts = state.attempts.filter(item => item.lessonId === lesson.id && item.studentId === student?.id)
  const quiz = lesson.practice.filter(item => item.type !== 'speak')
  const answered = quiz.filter(item => answers[item.id] !== undefined && String(answers[item.id]).trim() !== '').length

  const submit = () => {
    try {
      const outcome = submitAttempt(lesson.id, answers, elapsedSeconds(startedAt.current))
      setResult(outcome.result)
      setRemediation(outcome.remediation)
      setSubmitted(true)
      setShowExplain(true)
      if (outcome.result.passed) notify('通过！本课知识点已经掌握。')
      else notify('这次还没达到掌握标准，已生成强化练习。', 'error')
      setTimeout(() => {
        document.querySelector('.lc-result-banner')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 80)
    } catch (error) {
      notify(error instanceof Error ? error.message : String(error), 'error')
    }
  }

  const retry = () => {
    setAnswers({})
    setResult(null)
    setRemediation(null)
    setSubmitted(false)
    setShowExplain(false)
    startedAt.current = Date.now()
  }

  const next = nextLessonId(lesson.id)

  return (
    <div className="lc-page lc-lesson-page">
      <div className="lc-lesson-top">
        <button type="button" className="lc-back-link" onClick={() => navigate('catalog')}><Icon name="left" size={15} /> 课程目录</button>
        <div className="lc-lesson-crumbs">
          <span className={cx('lc-subject-dot', 'lc-subject-' + subject.color)} />
          <span>{subject.name}</span><Icon name="chevron" size={12} className="lc-rot-270" /><span>{lesson.moduleTitle}</span>
        </div>
        <div className="lc-lesson-top-actions">
          <Badge tone={lesson.isRemedial ? 'amber' : 'blue'}>{lesson.isRemedial ? '薄弱点强化' : lesson.levelLabel}</Badge>
          <span className="lc-muted">{progress.completed}/{progress.total} 课时</span>
          <div className="lc-mini-progress"><span style={{ width: progress.percent + '%' }} /></div>
        </div>
      </div>

      <div className="lc-lesson-head">
        <div>
          <div className="lc-eyebrow">{lesson.scheduledDate} · {lesson.durationMin} 分钟 · {lesson.isRemedial ? '强化练习' : '每日课程'}</div>
          <h1>{lesson.title}</h1>
          <p>{lesson.goal}</p>
          <div className="lc-concept-chips">
            {lesson.concepts.map(concept => <span key={concept.id} className="lc-concept-chip"><Icon name="target" size={12} /> {concept.name}</span>)}
            {existingAttempts.length ? <span className="lc-try-count">已练习 {existingAttempts.length} 次</span> : null}
          </div>
        </div>
        <div className="lc-lesson-head-mark">
          <span className={cx('lc-subject-big-icon', 'lc-subject-' + subject.color)}><SubjectGlyph subjectId={subject.id} size={28} /></span>
        </div>
      </div>

      <div className="lc-lesson-layout">
        <article className="lc-lesson-reader">
          <LessonReader lesson={lesson} subject={subject} />
          {showExplain && result ? <ResultReview lesson={lesson} result={result} /> : null}
        </article>

        <aside className="lc-quiz-rail">
          <QuizPanel
            lesson={lesson}
            answers={answers}
            setAnswers={setAnswers}
            submitted={submitted}
            result={result}
            remediation={remediation}
            onSubmit={submit}
            onRetry={retry}
            onNext={() => next ? openLesson(next) : navigate('catalog')}
            onRemediation={() => remediation && openLesson(remediation.id)}
            onToggleExplain={() => setShowExplain(value => {
              const next = !value
              if (next) setTimeout(() => document.querySelector('.lc-review')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
              return next
            })}
            showExplain={showExplain}
            answered={answered}
            total={quiz.length}
            hasNext={Boolean(next)}
            codeSubject={subject.id === 'programming'}
          />
        </aside>
      </div>
    </div>
  )
}

function LessonReader({ lesson, subject }) {
  return (
    <div className="lc-reader">
      <div className="lc-reader-intro">
        <span className={cx('lc-reader-badge', 'lc-subject-' + subject.color)}><Icon name="target" size={15} /> 本课目标</span>
        <p>{lesson.goal}</p>
      </div>

      {lesson.sections.map((section, index) => (
        <section className="lc-reading-section" key={index}>
          <div className="lc-reading-index">{String(index + 1).padStart(2, '0')}</div>
          <div className="lc-reading-body">
            <h2>{section.heading}</h2>
            {section.body ? <p className="lc-preserve">{section.body}</p> : null}
            {section.examples?.length ? <div className="lc-example-box">
              {section.examples.map((example, exampleIndex) => <p key={exampleIndex}><span>例</span>{example}</p>)}
            </div> : null}
            {section.tip ? <div className="lc-tip-line"><Icon name="sparkle" size={14} /> {section.tip}</div> : null}
          </div>
        </section>
      ))}

      {lesson.vocab?.length ? (
        <section className="lc-vocab-section">
          <div className="lc-reader-subhead"><Icon name="languages" size={16} /> 关键词汇 <span>{lesson.vocab.length}</span></div>
          <div className="lc-vocab-grid">
            {lesson.vocab.map(word => <VocabCard key={word.term} word={word} />)}
          </div>
        </section>
      ) : null}

      {lesson.listening ? <ListeningBlock lesson={lesson} /> : null}
      {lesson.speaking ? <SpeakingBlock task={lesson.speaking} /> : null}

      <section className="lc-keypoints">
        <div className="lc-reader-subhead"><Icon name="check" size={16} /> 本课要点</div>
        <ul>{lesson.keyPoints.map((point, index) => <li key={index}>{point}</li>)}</ul>
      </section>
    </div>
  )
}

function VocabCard({ word }) {
  const { persistence } = useApp()
  const [playing, setPlaying] = useState(false)
  const audioRef = useRef(null)
  useEffect(() => () => { stopNeural(audioRef.current); stopSpeech() }, [])
  const speak = async () => {
    if (playing) { stopNeural(audioRef.current); audioRef.current = null; stopSpeech(); setPlaying(false); return }
    setPlaying(true)
    const audio = await playNeural(persistence, word.term, {
      speed: 0.95,
      onEnd: () => setPlaying(false),
      onError: () => setPlaying(false),
    })
    if (audio) { audioRef.current = audio; return }
    speakText(word.term, { rate: 0.95, onEnd: () => setPlaying(false), onError: () => setPlaying(false) })
  }
  return (
    <div className="lc-vocab-card">
      <div><strong>{word.term}</strong><span>{word.phonetic}</span></div>
      <p>{word.meaning}</p>
      <button type="button" className={cx('lc-vocab-play', playing && 'is-playing')} onClick={speak} aria-label={'朗读 ' + word.term}>
        <Icon name="volume" size={15} />
      </button>
    </div>
  )
}
function ListeningBlock({ lesson }) {
  const { persistence } = useApp()
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [rate, setRate] = useState(0.92)
  const [showScript, setShowScript] = useState(false)
  const [voices, setVoices] = useState([])
  const [voiceName, setVoiceName] = useState(() => {
    try { return localStorage.getItem('homebody.englishVoice') || '' } catch { return '' }
  })
  const [neuralVoice, setNeuralVoice] = useState(() => {
    try { return localStorage.getItem('homebody.neuralVoice') || 'af_heart' } catch { return 'af_heart' }
  })
  const [neural, setNeural] = useState({ available: false, voices: [] })
  const [error, setError] = useState('')
  const audioRef = useRef(null)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => {
    let alive = true
    neuralTtsStatus(persistence).then(status => { if (alive) setNeural({ available: Boolean(status.available), voices: Array.isArray(status.voices) ? status.voices : [] }) }).catch(() => undefined)
    return () => { alive = false; stopNeural(audioRef.current); stopSpeech() }
  }, [persistence])

  useEffect(() => {
    if (!supported) return undefined
    const load = () => setVoices(englishVoices())
    load()
    const retry = setTimeout(load, 400)
    const retrySlow = setTimeout(load, 1500)
    window.speechSynthesis.addEventListener?.('voiceschanged', load)
    return () => {
      clearTimeout(retry)
      clearTimeout(retrySlow)
      window.speechSynthesis.removeEventListener?.('voiceschanged', load)
      stopSpeech()
    }
  }, [supported])

  const stop = () => {
    stopNeural(audioRef.current)
    audioRef.current = null
    stopSpeech()
    setPlaying(false)
    setLoading(false)
  }

  const play = async () => {
    if (playing || loading) { stop(); return }
    setError('')
    if (neural.available) {
      setLoading(true)
      const audio = await playNeural(persistence, lesson.listening.script, {
        voice: neuralVoice,
        speed: rate,
        onEnd: () => { setPlaying(false); setLoading(false) },
        onError: (cause) => { setError('Kokoro 播放失败：' + cause.message); setPlaying(false); setLoading(false) },
      })
      if (audio) {
        audioRef.current = audio
        setPlaying(true)
        setLoading(false)
        return
      }
      setLoading(false)
    }
    if (!supported) { setError('当前环境没有可用的语音合成'); return }
    setPlaying(true)
    speakText(lesson.listening.script, {
      rate,
      voiceName,
      onEnd: () => setPlaying(false),
      onError: (cause) => { setError(cause.message); setPlaying(false) },
    })
  }

  const chooseVoice = (name) => {
    setVoiceName(name)
    try { localStorage.setItem('homebody.englishVoice', name) } catch { /* noop */ }
  }
  const chooseNeuralVoice = (name) => {
    setNeuralVoice(name)
    try { localStorage.setItem('homebody.neuralVoice', name) } catch { /* noop */ }
  }

  return (
    <section className="lc-listening-block">
      <div className="lc-media-head">
        <div className="lc-media-icon"><Icon name="volume" size={20} /></div>
        <div><span className="lc-eyebrow">LISTENING</span><h2>听力练习</h2><p>{neural.available ? 'Kokoro 本地神经语音，长句之间自然停顿。' : '句间停顿、语速和英文语音都可以调整。'}</p></div>
        <Badge tone={neural.available ? 'green' : 'blue'}>{neural.available ? 'Kokoro 神经语音' : (lesson.listening.questions?.length || 0) + ' 道听力题'}</Badge>
      </div>
      <div className="lc-audio-player">
        <button type="button" className={cx('lc-audio-play', (playing || loading) && 'is-playing')} onClick={play} aria-label={playing || loading ? '停止' : '播放'}>
          <Icon name={playing || loading ? 'stop' : 'play'} size={20} />
        </button>
        <div className="lc-audio-track">
          {Array.from({ length: 36 }).map((_, index) => <span key={index} style={{ height: 5 + ((index * 13) % 22) }} />)}
        </div>
        <label className="lc-rate"><span>{rate.toFixed(1)}×</span>
          <input type="range" min="0.6" max="1.2" step="0.1" value={rate} onChange={(event) => setRate(Number(event.target.value))} aria-label="语速" />
        </label>
      </div>
      <div className="lc-voice-row">
        <span>{neural.available ? 'Kokoro 音色' : '英文语音'}</span>
        {neural.available ? (
          <select value={neuralVoice} onChange={(event) => chooseNeuralVoice(event.target.value)} aria-label="选择 Kokoro 音色">
            {neural.voices.map(voice => <option key={voice.id} value={voice.id}>{voice.name}</option>)}
          </select>
        ) : (
          <select value={voiceName} onChange={(event) => chooseVoice(event.target.value)} aria-label="选择英文语音">
            <option value="">自动选择自然语音</option>
            {voices.map(voice => <option key={voice.name} value={voice.name}>{voice.name} · {voice.lang}{voice.localService ? '' : ' · 在线'}</option>)}
          </select>
        )}
      </div>
      <div className="lc-voice-hint">{neural.available ? '本地 Kokoro-82M（Apache 2.0）生成，首次播放需要加载模型，之后会缓存音频。' : '当前使用系统语音；安装本地 Kokoro 模型后会自动切换为神经语音。'}</div>
      {!supported && !neural.available ? <div className="lc-media-warning"><Icon name="info" size={14} /> 当前环境不支持语音合成，可阅读下方原文完成练习。</div> : null}
      {loading ? <div className="lc-voice-hint"><span className="lc-spinner" /> 正在准备 Kokoro 神经语音…首次约需几秒。</div> : null}
      {error ? <div className="lc-media-warning"><Icon name="info" size={14} /> 播放失败：{error}。已尝试回退到系统语音。</div> : null}
      <div className="lc-media-tip"><Icon name="spark" size={14} /> {lesson.listening.tip}</div>
      <button type="button" className="lc-text-link" onClick={() => setShowScript(value => !value)}>
        {showScript ? '隐藏原文' : '显示原文'} <Icon name={showScript ? 'up' : 'down'} size={13} />
      </button>
      {showScript ? <p className="lc-transcript lc-preserve">{lesson.listening.script}</p> : null}
    </section>
  )
}

function SpeakingBlock({ task }) {
  const [mode, setMode] = useState('idle')
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState('')
  const [audioUrl, setAudioUrl] = useState('')
  const [selfCheck, setSelfCheck] = useState({ pronunciation: false, fluency: false })
  const recognitionRef = useRef(null)
  const mediaRef = useRef(null)
  const chunksRef = useRef([])
  const hasRecognition = typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  const hasRecorder = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== 'undefined'
  const score = transcript ? similarity(task.target, transcript) : 0

  useEffect(() => () => {
    try { recognitionRef.current?.stop?.() } catch { /* noop */ }
    try { mediaRef.current?.stream?.getTracks?.().forEach(track => track.stop()) } catch { /* noop */ }
    if (audioUrl) URL.revokeObjectURL(audioUrl)
  }, [audioUrl])

  const startRecognition = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) { setError('当前环境没有语音识别服务，请使用录音回放和自评。'); return }
    setError('')
    setTranscript('')
    const recognition = new Recognition()
    recognition.lang = 'en-US'
    recognition.interimResults = true
    recognition.continuous = false
    recognition.onresult = (event) => {
      let value = ''
      for (let index = 0; index < event.results.length; index++) value += event.results[index][0].transcript + ' '
      setTranscript(value.trim())
    }
    recognition.onerror = (event) => {
      setMode('idle')
      setError(event.error === 'not-allowed' ? '麦克风权限被拒绝，请在浏览器设置中允许后重试。' : '语音识别暂时不可用：' + (event.error || 'unknown'))
    }
    recognition.onend = () => setMode('idle')
    recognitionRef.current = recognition
    setMode('listening')
    try { recognition.start() } catch (cause) { setMode('idle'); setError('无法启动语音识别：' + String(cause)) }
  }

  const startRecording = async () => {
    if (!hasRecorder) { setError('当前环境既不支持语音识别，也不支持录音。你仍可以朗读目标句并自评。'); return }
    try {
      setError('')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data) }
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' })
        if (audioUrl) URL.revokeObjectURL(audioUrl)
        setAudioUrl(URL.createObjectURL(blob))
        stream.getTracks().forEach(track => track.stop())
        setMode('recorded')
      }
      mediaRef.current = { recorder, stream }
      recorder.start()
      setMode('recording')
    } catch (cause) {
      setError('无法录音：' + (cause instanceof Error ? cause.message : String(cause)))
      setMode('idle')
    }
  }

  const stopRecording = () => { try { mediaRef.current?.recorder?.stop() } catch { /* noop */ } }
  const toggle = () => {
    if (mode === 'listening') { try { recognitionRef.current?.stop?.() } catch { /* noop */ } setMode('idle'); return }
    if (mode === 'recording') { stopRecording(); return }
    if (hasRecognition) startRecognition()
    else void startRecording()
  }

  return (
    <section className="lc-speaking-block">
      <div className="lc-media-head">
        <div className="lc-media-icon is-violet"><Icon name="mic" size={20} /></div>
        <div><span className="lc-eyebrow">SPEAKING</span><h2>口语练习</h2><p>先听目标表达，再录下自己的版本。</p></div>
        <Badge tone={hasRecognition ? 'green' : 'amber'}>{hasRecognition ? '可自动比对' : '录音 + 自评'}</Badge>
      </div>
      <div className="lc-speak-prompt">{task.prompt}</div>
      <div className="lc-target-line"><span>目标表达</span><strong>{task.target}</strong></div>
      <div className="lc-speak-controls">
        <Button icon={mode === 'listening' ? 'stop' : mode === 'recording' ? 'stop' : 'mic'} onClick={toggle} variant={mode === 'idle' ? 'primary' : 'danger'}>
          {mode === 'listening' ? '停止识别' : mode === 'recording' ? '停止录音' : hasRecognition ? '开始说英语' : '开始录音'}
        </Button>
        {!hasRecognition && hasRecorder ? <Button variant="ghost" icon="play" onClick={() => { if (audioUrl) new Audio(audioUrl).play() }} disabled={!audioUrl}>回放录音</Button> : null}
        <span className="lc-muted">{hasRecognition ? '浏览器语音识别会实时转写你的句子' : '不会上传录音，仅在本机回放'}</span>
      </div>
      {mode === 'listening' ? <div className="lc-recording-live"><span className="lc-live-dot" /> 正在听你说…</div> : null}
      {mode === 'recording' ? <div className="lc-recording-live is-record"><span className="lc-live-dot" /> 正在录音…</div> : null}
      {audioUrl ? <audio className="lc-audio" controls src={audioUrl} /> : null}
      {transcript ? (
        <div className="lc-transcript-card">
          <div><span>识别结果</span><strong>{score}% 匹配</strong></div>
          <p>{transcript}</p>
          <ProgressBar value={score} tone={score >= 80 ? 'green' : 'amber'} />
        </div>
      ) : null}
      {error || !hasRecognition ? <div className="lc-media-warning"><Icon name="info" size={14} /> {error || '当前浏览器没有语音识别服务。可以录音回放，并按下面的清单自评；自动评分暂不可用。'}</div> : null}
      <div className="lc-self-check">
        <span>自评检查</span>
        <label><input type="checkbox" checked={selfCheck.pronunciation} onChange={(event) => setSelfCheck({ ...selfCheck, pronunciation: event.target.checked })} /> 发音清楚</label>
        <label><input type="checkbox" checked={selfCheck.fluency} onChange={(event) => setSelfCheck({ ...selfCheck, fluency: event.target.checked })} /> 表达连贯</label>
      </div>
      <div className="lc-media-tip"><Icon name="spark" size={14} /> {task.tips?.join(' · ')}</div>
    </section>
  )
}

function QuizPanel({ lesson, answers, setAnswers, submitted, result, remediation, onSubmit, onRetry, onNext, onRemediation, onToggleExplain, showExplain, answered, total, hasNext, codeSubject }) {
  const canSubmit = answered >= total && total > 0
  return (
    <div className="lc-quiz-card">
      <div className="lc-quiz-head">
        <div>
          <span className="lc-eyebrow">PRACTICE</span>
          <h2>课后作业</h2>
          <p>{total} 道题 · 通过线 80 分</p>
        </div>
        <div className="lc-quiz-count"><strong>{answered}</strong><span>/ {total}</span></div>
      </div>
      <div className="lc-quiz-progress"><span style={{ width: (total ? (answered / total) * 100 : 0) + '%' }} /></div>

      {submitted && result ? (
        <div className={cx('lc-result-banner', result.passed ? 'is-pass' : 'is-fail')}>
          <ProgressRing value={result.score} size={72} stroke={6} tone={result.passed ? 'green' : 'red'}>
            <strong>{result.score}<small>%</small></strong>
          </ProgressRing>
          <div className="lc-result-copy">
            <div className="lc-result-title">{result.passed ? <><Icon name="check" size={16} /> 已掌握本课</> : <><Icon name="refresh" size={16} /> 需要再强化</>}</div>
            <p>{result.passed ? '概念正确率达到通过标准，下一课已经解锁。' : '已根据错题识别薄弱概念，并生成一节强化课。'}</p>
            <div className="lc-result-actions">
              {result.passed ? (
                <Button size="sm" icon={hasNext ? 'arrow' : 'library'} onClick={onNext}>{hasNext ? '进入下一课' : '返回课程目录'}</Button>
              ) : (
                <>
                  {remediation ? <Button size="sm" icon="spark" onClick={onRemediation}>进入强化课</Button> : null}
                  <Button size="sm" variant="ghost" icon="refresh" onClick={onRetry}>重新作答</Button>
                </>
              )}
              <Button size="sm" variant="ghost" icon="list" onClick={onToggleExplain}>{showExplain ? '收起解析' : '查看解析'}</Button>
            </div>
          </div>
        </div>
      ) : null}

      {submitted && result ? (
        <div className="lc-concept-result">
          {lesson.concepts.map(concept => {
            const score = result.conceptScores[concept.id] ?? 0
            return (
              <div key={concept.id} className="lc-concept-result-row">
                <span>{concept.name}</span>
                <div><span style={{ width: Math.max(4, score) + '%' }} className={score >= 60 ? 'is-pass' : 'is-fail'} /></div>
                <strong>{score}%</strong>
              </div>
            )
          })}
        </div>
      ) : null}

      <div className="lc-question-list">
        {lesson.practice.filter(question => question.type !== 'speak').map((question, index) => {
          const detail = result?.details?.find(item => item.questionId === question.id)
          return (
            <QuestionCard key={question.id} question={question} index={index} value={answers[question.id]}
              onChange={(value) => setAnswers(prev => ({ ...prev, [question.id]: value }))}
              submitted={submitted} detail={detail} codeSubject={codeSubject} />
          )
        })}
      </div>

      {!submitted ? (
        <div className="lc-quiz-foot">
          <div className="lc-quiz-hint">
            <Icon name="info" size={14} />
            {canSubmit ? '已全部作答，提交后会立即批改。' : '还有 ' + (total - answered) + ' 道题未作答。'}
          </div>
          <Button onClick={onSubmit} disabled={!canSubmit} icon="check">{canSubmit ? '提交作业' : '完成后再提交'}</Button>
        </div>
      ) : (
        <div className="lc-quiz-foot">
          <div className="lc-quiz-hint"><Icon name="check" size={14} /> 结果和答案已保存到学习档案。</div>
          <Button variant="ghost" onClick={onRetry} icon="refresh">重新作答</Button>
        </div>
      )}
    </div>
  )
}

function QuestionCard({ question, index, value, onChange, submitted, detail, codeSubject }) {
  const isMcq = question.type === 'mcq'
  return (
    <div className={cx('lc-question', submitted && (detail?.correct ? 'is-correct' : 'is-wrong'))}>
      <div className="lc-question-head">
        <span className="lc-q-index">{String(index + 1).padStart(2, '0')}</span>
        <div className="lc-q-title">
          <span className="lc-q-type">{question.source === 'listening' ? '听力' : question.type === 'short' ? '简答' : '选择'}</span>
          <p>{question.prompt}</p>
        </div>
        {submitted ? <span className={cx('lc-q-mark', detail?.correct ? 'is-correct' : 'is-wrong')}>{detail?.correct ? <Icon name="check" size={14} /> : <Icon name="close" size={14} />}</span> : null}
      </div>
      {isMcq ? (
        <div className="lc-options">
          {question.options.map((option, optionIndex) => {
            const selected = Number(value) === optionIndex
            const correct = Number(question.answer) === optionIndex
            return (
              <button type="button" key={optionIndex} aria-pressed={selected} className={cx('lc-option', selected && 'is-selected', submitted && correct && 'is-correct', submitted && selected && !correct && 'is-wrong')}
                onClick={() => !submitted && onChange(optionIndex)} disabled={submitted}>
                <span className="lc-option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                <span>{option}</span>
                {submitted && correct ? <Icon name="check" size={15} /> : null}
                {submitted && selected && !correct ? <Icon name="close" size={15} /> : null}
              </button>
            )
          })}
        </div>
      ) : (
        <div className="lc-short-answer">
          <textarea
            className={cx(codeSubject && 'is-code')}
            aria-label={question.prompt}
            value={value ?? ''}
            onChange={(event) => onChange(event.target.value)}
            rows={codeSubject ? 7 : 3}
            spellCheck={!codeSubject}
            autoCapitalize={codeSubject ? 'off' : undefined}
            autoCorrect={codeSubject ? 'off' : undefined}
            placeholder={codeSubject ? '在这里写代码…（支持换行和缩进）' : '用自己的话写下来…'}
            disabled={submitted}
          />
          {submitted ? <div className="lc-short-meta"><span>参考答案</span><p>{question.answer}</p></div> : null}
        </div>
      )}
      {submitted && question.explanation ? <div className="lc-explanation"><strong>解析</strong><p>{question.explanation}</p></div> : null}
    </div>
  )
}

function ResultReview({ lesson, result }) {
  return (
    <section className="lc-review">
      <div className="lc-review-head">
        <div><span className="lc-eyebrow">REVIEW</span><h2>作业复盘</h2></div>
        <Badge tone={result.passed ? 'green' : 'red'}>{result.passed ? '通过' : '未通过'}</Badge>
      </div>
      <div className="lc-review-feedback">
        {result.feedback.map((line, index) => <div key={index} className="lc-feedback-line"><Icon name={result.passed ? 'check' : 'target'} size={15} /><p>{line}</p></div>)}
      </div>
      <div className="lc-review-list">
        {result.details.map((detail, index) => {
          const question = lesson.practice.find(item => item.id === detail.questionId)
          if (!question) return null
          return (
            <div key={detail.questionId} className={cx('lc-review-row', detail.correct ? 'is-correct' : 'is-wrong')}>
              <span className="lc-review-index">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <strong>{question.prompt}</strong>
                <p>你的作答：{question.type === 'mcq' ? (question.options?.[Number(detail.value)] || '未作答') : (detail.value || '未作答')}</p>
                {!detail.correct ? <p className="lc-review-answer">参考答案：{question.type === 'mcq' ? question.options?.[Number(question.answer)] : question.answer}</p> : null}
              </div>
              <span className="lc-review-score">{detail.earned}/{detail.points}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
