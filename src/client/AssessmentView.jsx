import React, { useEffect, useRef, useState } from 'react'
import { useApp } from './App.jsx'
import { Badge, Button, Modal, ProgressBar, cx } from './common.jsx'
import { Icon, SubjectGlyph } from './icons.jsx'
import { stopPlayback, stopPlaybackOf, usePlayingId, playClip } from './playback.js'
import { recognitionSupported, recordingSupported, startRecognition as startSpeechRecognition } from './recognition.js'
import { useHostStt } from './stt.js'
import { canResumeAssessment } from './sessionMatch.js'
import { RichText } from './richText.jsx'
import { highlightLines } from './highlight.js'

/**
 * English AI assessment, staged:
 *   stage 1 — a short full-width calibration chat with the AI coach;
 *   stage 2 — a full-width AI-generated level test (chat hidden in a drawer);
 *   report  — the CEFR verdict + AI outline, full width.
 *
 * All content comes from the Host; this component never fabricates a question,
 * a score, a verdict, or an outline.
 */

const SKILLS = ['listening', 'reading', 'grammar', 'vocab', 'writing', 'speaking']
// CONTRACT.md: the Host caps one session at 8 items / 12 turns and swaps the
// phase from 'chat' to 'test' after the 3rd learner reply.
const MAX_ITEMS = 8
const MAX_TURNS = 12
const MAX_CHAT_TURNS = 3
const CEFR_LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1']
// Engine levels stay 0..4 (A1..C1); a starter verdict is A0 with engineLevel 0.
const ENGINE_CEFR = ['A1', 'A2', 'B1', 'B2', 'C1']
const CEFR_ENGINE_LEVEL = { A0: 0, A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 }

function engineLevelOf(cefr) {
  const level = CEFR_ENGINE_LEVEL[cefr]
  return Number.isFinite(level) ? level : 0
}

function cefrOfEngine(level) {
  const index = Math.max(0, Math.min(ENGINE_CEFR.length - 1, Number(level) || 0))
  return ENGINE_CEFR[index]
}

/** Session levels are display labels; CEFR keeps the engine mapping, LEVEL uses the index. */
function sessionLevelsOf(session) {
  return session && Array.isArray(session.levels) && session.levels.length ? session.levels : CEFR_LEVELS
}

function sessionScaleOf(session) {
  return session && session.scale === 'LEVEL' ? 'LEVEL' : 'CEFR'
}

function engineLevelForLabel(label, levels, scale) {
  if (scale === 'LEVEL') {
    const index = Array.isArray(levels) ? levels.indexOf(label) : -1
    return index >= 0 ? index : 0
  }
  return engineLevelOf(label)
}

// Code *statements*, not any sentence that happens to mention `int` or a brace:
// prose such as "要求：定义函数 sumEven(int n)…" must stay readable text.
const CODE_LINE_PATTERN = /(^\s*#include\b|^\s*#define\b|^\s*using\s+namespace\b|^\s*(const|let|var|function|def|class|for|while|if|elif|else|return|import|from|print|console|public|static|void|int|float|double|char|str|bool|SELECT|INSERT|UPDATE)\b|\/\/|\/\*|[{};]\s*$)/
const CJK_PATTERN = /[\u3400-\u9fff]/
// Only tasks that ask the learner to *write* code get the large code editor;
// "which line is wrong?" stays a one-line answer.
const CODE_ANSWER_PATTERN = /(写出|补全|填写|编写|实现|修改|改成|改好|write\b|implement)/i

/** Decide whether one line is code, given whether the previous line was. */
function codeLine(line, previousIsCode) {
  const raw = String(line || '')
  const text = raw.trim()
  if (!text) return false
  // Numbered listings ("6     return x;") keep their code formatting.
  const stripped = text.replace(/^\d+[.:)]?\s+/, '')
  if (CJK_PATTERN.test(stripped)) {
    // A Chinese comment inside a code listing stays code; Chinese prose does not.
    return /^(\/\/|#|\/\*|\*)/.test(stripped)
  }
  if (CODE_LINE_PATTERN.test(stripped)) return true
  if (/[{}[\];=<>]/.test(stripped)) return true
  // An indented line inside a code run continues that run (e.g. names.append(x)).
  if (previousIsCode && /^\s/.test(raw)) return true
  return false
}

/**
 * Readable rendering for math/programming items: keeps line breaks, code
 * fences and code-looking lines in a monospace block (no dependencies).
 */
function HighlightedCode({ code, language }) {
  const { language: detected, lines } = highlightLines(code, language)
  const nodes = []
  lines.forEach((tokens, lineIndex) => {
    tokens.forEach((token, tokenIndex) => {
      nodes.push(token.type === 'plain'
        ? token.text
        : <span key={lineIndex + '-' + tokenIndex} className={'lc-code-tok-' + token.type}>{token.text}</span>)
    })
    if (lineIndex < lines.length - 1) nodes.push('\n')
  })
  return <pre className="lc-ai-code-block" data-lang={detected}>{nodes}</pre>
}

function CodeAwareText({ text, language = '' }) {
  const source = String(text || '')
  if (!source) return null
  const blocks = []
  let buffer = []
  let isCode = false
  let inFence = false
  const flush = () => {
    if (!buffer.length) return
    if (isCode) blocks.push(<HighlightedCode key={blocks.length} code={buffer.join('\n')} language={language} />)
    else blocks.push(<span key={blocks.length} className="lc-ai-text-line">{buffer.join('\n')}</span>)
    buffer = []
  }
  for (const line of source.split('\n')) {
    if (/^\s*```/.test(line)) { flush(); inFence = !inFence; continue }
    const code = inFence || codeLine(line, isCode)
    if (code !== isCode) { flush(); isCode = code }
    buffer.push(line)
  }
  flush()
  return <>{blocks}</>
}
// One key so a refresh/ESC/reopen can resume the unfinished assessment.
const RESUME_STORAGE_KEY = 'homebody-university:ai-assessment'
const CAP_MESSAGE_PATTERN = /上限|题目已经够了|已经结束/

function isCapMessage(message) {
  return CAP_MESSAGE_PATTERN.test(String(message || ''))
}

function readResumePoint() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    const raw = window.localStorage.getItem(RESUME_STORAGE_KEY)
    if (!raw) return null
    const point = JSON.parse(raw)
    if (!point || typeof point.sessionId !== 'string' || !point.sessionId) return null
    return point
  } catch {
    return null
  }
}

function writeResumePoint(point) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify({ ...point, updatedAt: new Date().toISOString() }))
  } catch { /* storage may be unavailable/over quota: resume is a bonus, not a requirement */ }
}

function clearResumePoint() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.removeItem(RESUME_STORAGE_KEY)
  } catch { /* noop */ }
}

const SKILL_LABEL_KEY = {
  listening: 'aiSkillListening', reading: 'aiSkillReading', grammar: 'aiSkillGrammar',
  vocab: 'aiSkillVocab', writing: 'aiSkillWriting', speaking: 'aiSkillSpeaking',
}
const TYPE_LABEL_KEY = {
  reading: 'aiTypeReading', cloze: 'aiTypeCloze', grammar: 'aiTypeGrammar', vocab: 'aiTypeVocab',
  writing: 'aiTypeWriting', listening: 'aiTypeListening', speaking: 'aiTypeSpeaking',
}
const ACTION_LABEL_KEY = { harder: 'aiHarder', much_harder: 'aiHarder', easier: 'aiEasier', much_easier: 'aiEasier', keep: 'aiKeep', same: 'aiKeep', steady: 'aiKeep' }
const ACTION_ICON = { harder: 'up', easier: 'down', keep: 'right' }

function errorText(error) {
  if (!error) return ''
  if (typeof error === 'string') return error
  const message = error instanceof Error ? error.message : String(error)
  return message || '发生未知错误，请重试。'
}

function skillLabel(t, skill) {
  const key = SKILL_LABEL_KEY[skill]
  return key ? t(key) : String(skill || '')
}

function typeLabel(t, type) {
  const key = TYPE_LABEL_KEY[type]
  return key ? t(key) : String(type || '')
}

function phaseOf(session) {
  return session && session.phase === 'test' ? 'test' : 'chat'
}

/** The item the server says is currently unanswered (`pendingItemId`). */
function itemForSession(session) {
  if (!session || !session.pendingItemId) return null
  const items = Array.isArray(session.items) ? session.items : []
  return items.find(entry => entry && entry.id === session.pendingItemId) || null
}

function isAnswered(question, value) {
  if (value === undefined || value === null) return false
  return String(value).trim() !== ''
}

function allAnswered(questions, answers) {
  if (!questions.length) return false
  return questions.every(question => isAnswered(question, answers[question.id]))
}

function countWords(value) {
  const text = String(value || '').trim()
  if (!text) return 0
  return text.split(/\s+/).filter(Boolean).length
}

/** Tiny markdown-ish renderer: imported from richText.jsx. */

function InlineError({ message, retryLabel, onRetry, t }) {
  return (
    <div className="lc-ai-error" role="alert">
      <Icon name="info" size={15} />
      <div>
        <strong>{t('aiPaneError')}</strong>
        <p>{message}</p>
      </div>
      {onRetry ? <Button variant="ghost" size="sm" icon="refresh" onClick={onRetry}>{retryLabel || t('aiRetry')}</Button> : null}
    </div>
  )
}

function LoadingBlock({ label, skeleton = false }) {
  return (
    <div className="lc-ai-loading">
      <span><span className="lc-spinner" /> {label}</span>
      {skeleton ? (
        <div className="lc-ai-skeleton" aria-hidden="true">
          <div className="lc-ai-skeleton-line" />
          <div className="lc-ai-skeleton-line" />
          <div className="lc-ai-skeleton-line" />
          <div className="lc-ai-skeleton-line" />
        </div>
      ) : null}
    </div>
  )
}

function HostLocked({ t, onUseBuiltinTest }) {
  return (
    <div className="lc-ai-locked" role="alert">
      <div className="lc-ai-locked-icon"><Icon name="info" size={22} /></div>
      <h3>{t('aiNeedHostTitle')}</h3>
      <p>{t('aiNeedHostBody')}</p>
      <div className="lc-ai-locked-actions">
        <Button variant="ghost" onClick={onUseBuiltinTest}>{t('aiUseBuiltin')}</Button>
      </div>
    </div>
  )
}

function BootState({ t, error, onRetry, onUseBuiltinTest }) {
  if (!error) {
    return (
      <div className="lc-ai-boot">
        <div className="lc-loader"><span /><span /><span /></div>
        <h3>{t('aiConnecting')}</h3>
        <p>{t('aiSubtitle')}</p>
      </div>
    )
  }
  return (
    <div className="lc-ai-boot">
      <div className="lc-ai-locked-icon"><Icon name="info" size={22} /></div>
      <h3>{t('aiBootFailed')}</h3>
      <p>{error}</p>
      <div className="lc-ai-locked-actions">
        <Button icon="refresh" onClick={onRetry}>{t('aiRestart')}</Button>
        <Button variant="ghost" onClick={onUseBuiltinTest}>{t('aiUseBuiltin')}</Button>
      </div>
    </div>
  )
}

/** 1 → 2 stage indicator in the header. */
function StepIndicator({ active, t }) {
  const testActive = active !== 'chat'
  return (
    <div className="lc-ai-steps" aria-label={t('aiSteps')}>
      <span className={cx('lc-ai-step', !testActive && 'is-active', testActive && 'is-done')}>
        <em>1</em>{t('aiStepChat')}
      </span>
      <Icon name="right" size={12} className="lc-ai-step-sep" />
      <span className={cx('lc-ai-step', testActive && 'is-active')}>
        <em>2</em>{t('aiStepTest')}
      </span>
    </div>
  )
}

function AudioPlayer({ script, t }) {
  const { persistence } = useApp()
  const clipId = 'assessment-audio'
  const playingId = usePlayingId()
  const playing = playingId === clipId
  const [audioError, setAudioError] = useState('')
  useEffect(() => () => { stopPlaybackOf(clipId) }, [])
  useEffect(() => { stopPlaybackOf(clipId) }, [script])
  const toggle = () => {
    if (playing) {
      stopPlaybackOf(clipId)
      return
    }
    if (!script) return
    setAudioError('')
    // playClip owns the single audio channel: a double click while the Host is
    // still synthesizing replaces the pending clip instead of stacking voices.
    void playClip(persistence, script, {
      id: clipId,
      speed: 0.88,
      onError: () => setAudioError(t('aiAudioError')),
    })
  }
  return (
    <div className="lc-ai-audio">
      <button type="button" className={cx('lc-ai-audio-btn', playing && 'is-playing')} onClick={() => void toggle()}
        aria-label={playing ? t('aiStopAudio') : t('aiPlayAudio')} aria-pressed={playing}>
        <Icon name={playing ? 'stop' : 'volume'} size={16} />
      </button>
      <div className="lc-ai-audio-copy">
        <strong>{playing ? t('aiStopAudio') : t('aiPlayAudio')}</strong>
        <small>{audioError || t('aiScriptHidden')}</small>
      </div>
    </div>
  )
}


/**
 * Speaking answer control. Prefers browser speech recognition (streams the
 * transcript straight into the answer), and degrades to MediaRecorder playback
 * when recognition is unavailable. The textarea is always the final answer.
 */
function SpeakingAnswer({ onChange, disabled, t }) {
  const { persistence } = useApp()
  const host = useHostStt(persistence)
  const hostReadyRef = useRef(false)
  useEffect(() => { hostReadyRef.current = host.ready }, [host.ready])
  const [mode, setMode] = useState('idle') // idle | listening | recording | transcribing | recorded
  const [error, setError] = useState('')
  const [audioUrl, setAudioUrl] = useState('')
  const recognitionRef = useRef(null)
  const mediaRef = useRef(null)
  const chunksRef = useRef([])
  const hasRecognition = recognitionSupported()
  const hasRecorder = recordingSupported()

  const stopRecognition = () => {
    try { recognitionRef.current?.stop?.() } catch { /* noop */ }
    recognitionRef.current = null
  }
  const stopRecording = () => {
    try { mediaRef.current?.recorder?.stop?.() } catch { /* noop */ }
  }
  const stopAll = () => {
    stopRecognition()
    stopRecording()
    try { mediaRef.current?.stream?.getTracks?.().forEach(track => track.stop()) } catch { /* noop */ }
    mediaRef.current = null
  }

  useEffect(() => () => {
    // Stop the mic / recorder when the item changes or the view unmounts.
    stopAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // Submitting locks the item: stop capture, keep the typed transcript.
    if (disabled) stopAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled])

  useEffect(() => () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
  }, [audioUrl])

  const startRecognition = () => {
    setError('')
    const handle = startSpeechRecognition({
      lang: 'en-US',
      onTranscript: (text) => onChange(text),
      onState: (state) => setMode(current => state === 'listening' ? 'listening' : (current === 'recording' ? current : 'idle')),
      onError: (info) => {
        setMode('idle')
        setError(info.permission ? t('aiSpeakPermission') : t('aiSpeakRecognitionError') + '：' + info.message)
        // The desktop shell's online recognizer fails with `network`; recording
        // is the offline path that still lets the learner answer.
        if (info.fallback === 'record' && hasRecorder) void startRecording()
      },
    })
    recognitionRef.current = handle
    setMode('listening')
  }

  const startRecording = async () => {
    if (!hasRecorder) {
      setError(t('aiSpeakUnavailable'))
      return
    }
    try {
      setError('')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data) }
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' })
        setAudioUrl(URL.createObjectURL(blob))
        try { stream.getTracks().forEach(track => track.stop()) } catch { /* noop */ }
        mediaRef.current = null
        if (!hostReadyRef.current) { setMode('recorded'); return }
        setMode('transcribing')
        try {
          const text = await host.transcribe(blob, 'en')
          setMode('recorded')
          if (text) onChange(text)
          else setError(t('aiSpeakNoRecognition'))
        } catch (cause) {
          setMode('recorded')
          setError((cause instanceof Error ? cause.message : String(cause)) + ' ' + t('aiSpeakHint'))
        }
      }
      mediaRef.current = { recorder, stream }
      recorder.start()
      setMode('recording')
    } catch (cause) {
      setMode('idle')
      setError(t('aiSpeakRecordError') + ': ' + (cause instanceof Error ? cause.message : String(cause)))
    }
  }

  const toggle = () => {
    if (disabled) return
    if (mode === 'listening') {
      stopRecognition()
      setMode('idle')
      return
    }
    if (mode === 'recording') {
      stopRecording()
      return
    }
    if (mode === 'transcribing') return
    if (host.ready) { void startRecording(); return }
    if (hasRecognition) startRecognition()
    else void startRecording()
  }

  const buttonLabel = mode === 'listening'
    ? t('aiSpeakStopRecognition')
    : mode === 'recording'
      ? t('aiSpeakStopRecording')
      : mode === 'transcribing'
        ? t('aiSpeakRecording').replace('…', '') + '…'
        : host.ready ? t('aiSpeakStartRecord') : hasRecognition ? t('aiSpeakStart') : t('aiSpeakStartRecord')

  return (
    <div className="lc-ai-speaking">
      <div className="lc-ai-speaking-row">
        <Button
          size="sm"
          icon={mode === 'idle' || mode === 'recorded' ? 'mic' : 'stop'}
          variant={mode === 'idle' || mode === 'recorded' ? 'primary' : 'danger'}
          onClick={toggle}
          disabled={disabled}
          aria-label={buttonLabel}
        >
          {buttonLabel}
        </Button>
        <small>{host.ready ? '本机 SenseVoice 识别，不联网' : hasRecognition ? t('aiSpeakHint') : t('aiSpeakNoRecognition')}</small>
      </div>
      {host.supported && !host.ready ? (
        <div className="lc-ai-media-note is-setup">
          {host.busy || host.preparing ? (
            <span><span className="lc-spinner" /> {host.progress && host.progress.total > 0 ? '正在下载识别模型 ' + host.progress.percent + '%' : '正在准备本地识别…'}</span>
          ) : (
            <Button size="sm" variant="ghost" icon="download" onClick={() => void host.prepare()} disabled={disabled}>启用本地识别（约 239 MB）</Button>
          )}
        </div>
      ) : null}
      {mode === 'listening' ? <div className="lc-ai-speaking-live"><span className="lc-ai-live-dot" /> {t('aiSpeakListening')}</div> : null}
      {mode === 'recording' ? <div className="lc-ai-speaking-live is-record"><span className="lc-ai-live-dot" /> {t('aiSpeakRecording')}</div> : null}
      {mode === 'transcribing' ? <div className="lc-ai-speaking-live"><span className="lc-spinner" /> 正在本地识别这段录音…</div> : null}
      {audioUrl ? <audio className="lc-ai-speaking-audio" controls src={audioUrl} aria-label={t('aiSpeakPlayback')} /> : null}
      {error ? <div className="lc-ai-media-note"><Icon name="info" size={13} /> {error}</div> : null}
      {!hasRecognition && !hasRecorder ? <div className="lc-ai-media-note"><Icon name="info" size={13} /> {t('aiSpeakUnavailable')}</div> : null}
    </div>
  )
}

function QuestionResult({ result, question, t }) {
  if (!result) return null
  const score = Number.isFinite(Number(result.score)) ? Math.round(Number(result.score)) : null
  const kind = question.kind || (Array.isArray(question.options) && question.options.length ? 'choice' : 'text')
  const correctOption = result.correctOption ? String(result.correctOption) : ''
  const correctAnswer = result.correctAnswer ? String(result.correctAnswer) : ''
  const answerText = correctOption && correctAnswer
    ? correctOption + '. ' + correctAnswer
    : (correctAnswer || correctOption)
  return (
    <div className={cx('lc-ai-q-result', result.correct ? 'is-correct' : 'is-wrong')}>
      <Icon name={result.correct ? 'check' : 'close'} size={13} />
      <div>
        <strong>
          {result.correct ? t('aiCorrect') : t('aiWrong')}
          {score !== null ? ' · ' + score : ''}
        </strong>
        {result.comment ? <p>{result.comment}</p> : null}
        {!result.correct && kind === 'choice' && answerText ? (
          <p className="lc-ai-correct-answer">{t('aiCorrectAnswer')}：{answerText}</p>
        ) : null}
        {!result.correct && question.explain ? <p>{t('aiExplanation')}：{question.explain}</p> : null}
        {kind !== 'choice' && answerText ? (
          <details className="lc-ai-reference">
            <summary>{t('aiShowReference')}</summary>
            <p>{answerText}</p>
          </details>
        ) : null}
      </div>
    </div>
  )
}

/** Score / comment / next-CEFR summary. Actions live in the pinned stage footer. */
function ItemResultSummary({ result, t }) {
  const action = String(result.action || 'keep')
  const actionKey = ACTION_LABEL_KEY[action] || 'aiKeep'
  const scoreValue = Math.round(Number(result.itemScore) || 0)
  const band = scoreValue >= 80 ? 'is-good' : scoreValue >= 50 ? 'is-mid' : 'is-low'
  const nextCefr = result.nextCefr ? String(result.nextCefr) : ''
  return (
    <div className={cx('lc-ai-item-result', band)} role="status">
      <div className="lc-ai-item-result-head">
        <span className="lc-ai-item-score">{scoreValue}<small>/100</small></span>
        <div>
          <strong>{t('aiScore')}</strong>
          <span className="lc-ai-action-row">
            {nextCefr ? (
              <><Icon name="target" size={13} /><span>{t('aiNextTarget')}：<strong>{nextCefr}</strong></span></>
            ) : (
              <><Icon name={ACTION_ICON[action] || 'right'} size={13} />{t(actionKey)}</>
            )}
            {result.level ? <Badge tone="blue">{result.level}</Badge> : null}
          </span>
        </div>
      </div>
      {result.comment ? <p className="lc-ai-item-comment">{result.comment}</p> : null}
    </div>
  )
}

function ItemView({ item, answers, onChange, submitting, t, skillLabelOf, isEnglishSubject, codeLanguage = '' }) {
  const questions = Array.isArray(item.questions) ? item.questions : []
  const result = item.result || null
  const resultById = new Map()
  for (const entry of (result && Array.isArray(result.questions) ? result.questions : [])) {
    if (entry && entry.questionId) resultById.set(entry.questionId, entry)
  }
  const locked = Boolean(result)
  // Code-shaped tasks need a multi-line editor: a single-line input cannot show
  // a loop, an if, or a whole mini project.
  const codeItem = item.type === 'project' || item.type === 'debug'
  const isSpeakingItem = isEnglishSubject && (item.skill === 'speaking' || item.type === 'speaking')
  const hasAudio = isEnglishSubject && Boolean(item.audioScript) && (item.type === 'listening' || !item.passage)
  const skillText = skillLabelOf(item.skill || item.type)
  const kindLabel = isEnglishSubject ? typeLabel(t, item.type) : skillText
  return (
    <div className="lc-ai-item">
      <div className="lc-ai-item-meta">
        <Badge tone="blue">{kindLabel}</Badge>
        {isEnglishSubject && item.skill ? <Badge tone="neutral">{skillLabel(t, item.skill)}</Badge> : null}
        {item.cefr ? <Badge tone="neutral">{item.cefr}</Badge> : null}
        {item.minutes ? <span className="lc-ai-chip">{item.minutes} {t('minuteUnit')}</span> : null}
      </div>
      {item.title ? <h3 className="lc-ai-item-title">{item.title}</h3> : null}
      {item.instructions ? <div className="lc-ai-instructions"><CodeAwareText text={item.instructions} language={codeLanguage} /></div> : null}
      {codeItem ? <div className="lc-ai-code-hint"><Icon name="code" size={13} /> {t('aiCodeHint')}</div> : null}
      {item.passage ? (
        <div className="lc-ai-passage">
          <span className="lc-ai-passage-label">{isEnglishSubject ? kindLabel : skillText}</span>
          <CodeAwareText text={item.passage} language={codeLanguage} />
        </div>
      ) : null}
      {hasAudio ? <AudioPlayer script={item.audioScript} t={t} /> : null}
      {questions.map((question, index) => {
        const questionResult = resultById.get(question.id) || null
        const value = answers[question.id]
        const choiceOptions = Array.isArray(question.options) ? question.options : []
        const displayOptions = choiceOptions.length ? [...choiceOptions, t('aiDontKnow')] : []
        const rawKind = question.kind || (choiceOptions.length ? 'choice' : 'text')
        const kind = item.type === 'writing' && rawKind !== 'choice' ? 'write' : rawKind
        const codeAnswer = codeItem && (kind === 'write' || CODE_ANSWER_PATTERN.test(String(question.prompt || '')))
        return (
          <div key={question.id || index} className={cx('lc-ai-q', questionResult && 'is-graded')}>
            <div className="lc-ai-q-head">
              <span className="lc-ai-q-no">{index + 1}</span>
              <div className="lc-ai-q-prompt"><CodeAwareText text={question.prompt} language={codeLanguage} /></div>
              {question.points ? <span className="lc-ai-q-points">{question.points} {t('score')}</span> : null}
            </div>
            {kind === 'choice' ? (
              <div className="lc-ai-choices" role="radiogroup" aria-label={question.prompt}>
                {displayOptions.map((option, optionIndex) => (
                  <label key={optionIndex} className={cx('lc-ai-choice', Number(value) === optionIndex && 'is-selected', optionIndex === choiceOptions.length && 'is-unsure')}>
                    <input
                      type="radio"
                      name={'lc-ai-' + item.id + '-' + question.id}
                      checked={Number(value) === optionIndex}
                      disabled={locked || submitting}
                      onChange={() => onChange(question.id, optionIndex)}
                    />
                    <span className="lc-ai-choice-letter">{optionIndex === choiceOptions.length ? '?' : String.fromCharCode(65 + optionIndex)}</span>
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            ) : null}
            {kind === 'text' ? (
              codeAnswer ? (
                <textarea
                  className="lc-ai-input is-code"
                  aria-label={question.prompt}
                  value={value === undefined ? '' : String(value)}
                  disabled={locked || submitting}
                  rows={3}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                  placeholder={t('aiCodePlaceholder')}
                  onChange={(event) => onChange(question.id, event.target.value)}
                />
              ) : (
                <input
                  className="lc-ai-input"
                  aria-label={question.prompt}
                  value={value === undefined ? '' : String(value)}
                  disabled={locked || submitting}
                  placeholder={t('aiTextPlaceholder')}
                  onChange={(event) => onChange(question.id, event.target.value)}
                />
              )
            ) : null}
            {kind === 'write' ? (
              <div>
                {isSpeakingItem ? (
                  <SpeakingAnswer
                    key={item.id + ':' + question.id}
                    disabled={locked || submitting}
                    onChange={(text) => onChange(question.id, text)}
                    t={t}
                  />
                ) : null}
                <textarea
                  className={cx('lc-ai-textarea', codeAnswer && 'is-code')}
                  aria-label={question.prompt}
                  value={value === undefined ? '' : String(value)}
                  disabled={locked || submitting}
                  rows={codeAnswer ? 9 : item.type === 'writing' ? 6 : 4}
                  spellCheck={!codeAnswer}
                  autoCapitalize={codeAnswer ? 'off' : undefined}
                  autoCorrect={codeAnswer ? 'off' : undefined}
                  placeholder={codeAnswer ? t('aiCodePlaceholder') : isEnglishSubject ? t('aiWritingPlaceholder') : t('aiAnswerPlaceholder')}
                  onChange={(event) => onChange(question.id, event.target.value)}
                />
                {isEnglishSubject ? (
                  <div className="lc-ai-wordcount">
                    <span><em>{countWords(value)}</em> {t('aiWords')}</span>
                    <span>{t('aiMinWords')} {question.minWords || (item.type === 'writing' ? 60 : 15)} {t('aiWords')}</span>
                  </div>
                ) : null}
              </div>
            ) : null}
            <QuestionResult result={questionResult} question={question} t={t} />
          </div>
        )
      })}
      {isEnglishSubject && result && item.audioScript ? (
        <div>
          <span className="lc-ai-passage-label">{t('aiScriptTitle')}</span>
          <p className="lc-ai-script">{item.audioScript}</p>
        </div>
      ) : null}
    </div>
  )
}

function VerdictCard({ verdict, t, skillLabelOf, overallLabel, definition }) {
  const dimensions = Array.isArray(verdict.dimensions) ? verdict.dimensions : []
  const strengths = Array.isArray(verdict.strengths) ? verdict.strengths : []
  const gaps = Array.isArray(verdict.gaps) ? verdict.gaps : []
  const advice = Array.isArray(verdict.studyAdvice) ? verdict.studyAdvice : []
  return (
    <div className="lc-ai-verdict">
      <div className="lc-ai-verdict-head">
        <div className="lc-ai-verdict-overall">
          <strong>{verdict.overall || '—'}</strong>
          <small>{overallLabel || t('aiOverall')}</small>
        </div>
        {verdict.summary ? <p className="lc-ai-verdict-summary">{verdict.summary}</p> : null}
      </div>
      {definition ? (
        <div className="lc-ai-level-definition">
          <span className="lc-ai-list-title">{t('aiLevelDefinition')}</span>
          <strong>{definition.name || definition.id || verdict.overall}</strong>
          <div className="lc-ai-rubric-cols">
            {Array.isArray(definition.can) && definition.can.length ? (
              <div>
                <span className="lc-ai-list-title">{t('aiRubricCan')}</span>
                <ul>{definition.can.map((entry, index) => <li key={index}>{entry}</li>)}</ul>
              </div>
            ) : null}
            {Array.isArray(definition.cannot) && definition.cannot.length ? (
              <div>
                <span className="lc-ai-list-title">{t('aiRubricCannot')}</span>
                <ul>{definition.cannot.map((entry, index) => <li key={index}>{entry}</li>)}</ul>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
      {dimensions.length ? (
        <>
          <span className="lc-ai-list-title">{t('aiDimensions')}</span>
          <div className="lc-ai-dims">
            {dimensions.map((dimension, dimensionIndex) => {
              const confidence = Number(dimension && dimension.confidence)
              const percent = Number.isFinite(confidence) ? Math.max(0, Math.min(100, Math.round(confidence * 100))) : null
              return (
                <div className="lc-ai-dim" key={dimension.skill || dimensionIndex}>
                  <div className="lc-ai-dim-head">
                    <span>{skillLabelOf ? skillLabelOf(dimension.skill) : skillLabel(t, dimension.skill)}</span>
                    <strong>{dimension.level || dimension.cefr || '—'}</strong>
                  </div>
                  {percent !== null ? <ProgressBar value={percent} height={4} /> : null}
                  <small>
                    {percent !== null ? t('aiConfidence') + ' ' + percent + '%' : ''}
                    {dimension.evidence ? (percent !== null ? ' · ' : '') + dimension.evidence : ''}
                  </small>
                </div>
              )
            })}
          </div>
        </>
      ) : null}
      {strengths.length || gaps.length ? (
        <div className="lc-ai-dims">
          {strengths.length ? (
            <div className="lc-ai-list">
              <span className="lc-ai-list-title">{t('aiStrengths')}</span>
              <ul>{strengths.map((entry, index) => <li key={index}>{entry}</li>)}</ul>
            </div>
          ) : null}
          {gaps.length ? (
            <div className="lc-ai-list">
              <span className="lc-ai-list-title">{t('aiGaps')}</span>
              <ul>{gaps.map((entry, index) => <li key={index}>{entry}</li>)}</ul>
            </div>
          ) : null}
        </div>
      ) : null}
      {advice.length ? (
        <div className="lc-ai-list">
          <span className="lc-ai-list-title">{t('aiStudyAdvice')}</span>
          <ul>{advice.map((entry, index) => <li key={index}>{entry}</li>)}</ul>
        </div>
      ) : null}
    </div>
  )
}

export function OutlineCard({ outline, t, onContinue }) {
  const modules = Array.isArray(outline.modules) ? outline.modules : []
  const principles = Array.isArray(outline.principles) ? outline.principles : []
  return (
    <div className="lc-ai-outline">
      <h3 className="lc-ai-outline-title">{outline.title || t('aiOutline')}</h3>
      {outline.diagnosis ? <p className="lc-ai-outline-diagnosis">{outline.diagnosis}</p> : null}
      {principles.length ? <div className="lc-ai-tags">{principles.map((entry, index) => <span className="lc-ai-tag" key={index}>{entry}</span>)}</div> : null}
      {outline.weeklyRhythm ? (
        <div className="lc-ai-outline-rhythm"><Icon name="clock" size={14} /><span>{outline.weeklyRhythm}</span></div>
      ) : null}
      <span className="lc-ai-list-title">{t('aiModules')}</span>
      {modules.map((module, moduleIndex) => (
        <div className="lc-ai-module" key={moduleIndex}>
          <div className="lc-ai-module-head">
            <span>{String(moduleIndex + 1).padStart(2, '0')}</span>
            <strong>{module.title || ''}</strong>
            {module.weeks ? <small>{module.weeks} 周</small> : null}
          </div>
          {module.goal ? <p className="lc-ai-module-goal">{t('aiGoal')}：{module.goal}</p> : null}
          {module.project ? <div className="lc-ai-module-project"><span>{t('aiProject')}</span><p>{module.project}</p></div> : null}
          <div className="lc-ai-lessons">
            {(Array.isArray(module.lessons) ? module.lessons : []).map((lesson, lessonIndex) => (
              <div className="lc-ai-lesson" key={lessonIndex}>
                <strong>{lesson.title || ''}</strong>
                {lesson.focus ? <small>{lesson.focus}</small> : null}
                {lesson.outcome ? <em>{t('aiGoal')}：{lesson.outcome}</em> : null}
              </div>
            ))}
          </div>
        </div>
      ))}
      {onContinue ? (
        <div className="lc-ai-actions">
          <Button icon="calendar" onClick={onContinue}>{t('aiContinueSchedule')}</Button>
        </div>
      ) : null}
    </div>
  )
}

export function AssessmentView({
  subject,
  trackIds = [],
  goal = '',
  level = 0,
  initialSessionId = null,
  starter = false,
  background = '',
  onSessionChange,
  onUseBuiltinTest,
  onComplete,
  onBack = null,
}) {
  const { t, persistence, student, mode, notify } = useApp()
  // Prefer the app's probe state: it is reactive, while getMode() is only a snapshot.
  const hostMode = mode ? mode === 'host' : persistence.getMode() === 'host'
  const [session, setSession] = useState(null)
  const [item, setItem] = useState(null)
  const [answers, setAnswers] = useState({})
  const [input, setInput] = useState('')
  const [pendingUser, setPendingUser] = useState('')
  const [streamText, setStreamText] = useState('')
  const [busy, setBusy] = useState('')
  const [bootError, setBootError] = useState(null)
  const [coachError, setCoachError] = useState(null)
  const [itemError, setItemError] = useState(null)
  const [phaseError, setPhaseError] = useState(null)
  const [verdict, setVerdict] = useState(null)
  const [outline, setOutline] = useState(null)
  const [verdictError, setVerdictError] = useState(null)
  const [outlineError, setOutlineError] = useState(null)
  const [meta, setMeta] = useState(null)
  const [resumeNotice, setResumeNotice] = useState(false)
  const [manualLevel, setManualLevel] = useState('')
  const [appealOpen, setAppealOpen] = useState(false)
  const [appealNote, setAppealNote] = useState('')
  const [appealBusy, setAppealBusy] = useState(false)
  const [appealError, setAppealError] = useState('')
  const [showCoachLog, setShowCoachLog] = useState(false)
  const [transition, setTransition] = useState(false)
  const [localChat, setLocalChat] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [rubricOpen, setRubricOpen] = useState(false)

  const sessionIdRef = useRef(initialSessionId || null)
  const transcriptRef = useRef(null)
  const itemIdRef = useRef(null)
  const itemGradedRef = useRef(false)
  const testBodyRef = useRef(null)
  const composerRef = useRef(null)
  const streamAbortRef = useRef(null)
  const mountedRef = useRef(false)
  const startedRef = useRef(false)
  const lastSendRef = useRef('')
  const phaseRef = useRef('chat')
  const localChatRef = useRef(false)

  const applySession = (next) => {
    if (!next || !next.id) return
    sessionIdRef.current = next.id
    setSession(next)
    if (!next.status || next.status === 'active') {
      writeResumePoint({
        sessionId: next.id,
        subjectId: (subject && subject.id) || 'english',
        studentId: student ? student.id : null,
        tracks: Array.isArray(next.tracks) ? next.tracks : trackIds,
        starter: next.starter === true,
      })
    }
    if (onSessionChange) onSessionChange(next.id)
  }

  const submitAppeal = async () => {
    const sessionId = sessionIdRef.current
    if (!item || !item.result || !sessionId || !appealNote.trim()) return
    setAppealBusy(true)
    setAppealError('')
    try {
      const data = await persistence.appealAssessmentItem(sessionId, item.id, appealNote.trim())
      if (!mountedRef.current) return
      if (data.session) applySession(data.session)
      setItem(previous => previous && previous.id === item.id
        ? { ...previous, result: data.result, appeals: (previous.appeals || 0) + 1 }
        : previous)
      setAppealOpen(false)
      setAppealNote('')
      if (notify) notify('已重新复核，分数已更新')
    } catch (error) {
      if (!mountedRef.current) return
      setAppealError(errorText(error))
    } finally {
      if (mountedRef.current) setAppealBusy(false)
    }
  }

  const loadNextItem = async (explicitSessionId) => {
    const sessionId = explicitSessionId || sessionIdRef.current
    if (!sessionId) return
    setBusy('item')
    setItemError(null)
    setItem(null)
    setAnswers({})
    try {
      const data = await persistence.nextAssessmentItem(sessionId)
      if (!mountedRef.current) return
      if (data.session) applySession(data.session)
      setItem(data.item)
    } catch (error) {
      if (!mountedRef.current) return
      setItemError({ message: errorText(error), action: 'item' })
    } finally {
      if (mountedRef.current) setBusy('')
    }
  }

  /** Leave the transition card / local chat and enter the item stage. */
  const enterTestStage = () => {
    setTransition(false)
    setLocalChat(false)
    localChatRef.current = false
    setDrawerOpen(false)
    phaseRef.current = 'test'
    setCoachError(null)
    if (!itemIdRef.current && !itemGradedRef.current) void loadNextItem()
  }

  const keepChatting = () => {
    setTransition(false)
    setLocalChat(true)
    localChatRef.current = true
  }

  /** "直接开始做题": ask the Host to move to phase 'test', then enter stage 2. */
  const requestStartTest = async () => {
    const sessionId = sessionIdRef.current
    if (!sessionId || busy) return
    setPhaseError(null)
    setBusy('phase')
    let started = false
    try {
      const data = await persistence.startTest(sessionId)
      if (!mountedRef.current) return
      if (data.session) applySession(data.session)
      phaseRef.current = 'test'
      started = true
    } catch (error) {
      if (!mountedRef.current) return
      setPhaseError({ message: errorText(error), action: 'phase' })
    } finally {
      if (mountedRef.current) setBusy('')
    }
    if (started && mountedRef.current) enterTestStage()
  }

  const startFromChat = () => {
    if (phaseOf(session) === 'test') enterTestStage()
    else void requestStartTest()
  }

  const syncAfterTurn = (next, previousPhase) => {
    setStreamText('')
    setPendingUser('')
    if (!next) return
    const status = next.status || 'active'
    if (status !== 'active') return
    const nextPhase = phaseOf(next)
    const pending = itemForSession(next)
    if (nextPhase === 'chat') return
    if (previousPhase !== 'test' && !localChatRef.current) {
      // Host says the calibration chat is over: show the transition card and
      // wait for an explicit click. Never yank the learner into the test.
      phaseRef.current = 'test'
      setTransition(true)
      return
    }
    if (localChatRef.current) return
    if (next.pendingItemId && pending) {
      // A chat turn keeps the pending item; do not clear half-typed answers.
      const sameItem = itemIdRef.current === pending.id
      setItem(previous => previous && previous.id === pending.id ? previous : pending)
      if (!sameItem) setAnswers({})
      return
    }
    // A graded item stays on screen until the learner clicks "生成下一题".
    if (itemGradedRef.current) return
    if ((Number(next.itemsCompleted) || 0) >= MAX_ITEMS) { setItem(null); return }
    setItem(null)
    void loadNextItem(next.id)
  }

  const sendMessage = async (rawText, options = {}) => {
    const sessionId = options.sessionId || sessionIdRef.current
    if (!sessionId) return
    const text = String(rawText ?? '')
    lastSendRef.current = text
    setCoachError(null)
    setStreamText('')
    setPendingUser(text)
    setBusy('message')
    streamAbortRef.current?.abort()
    const controller = new AbortController()
    streamAbortRef.current = controller
    let nextSession = null
    let failed = false
    try {
      const payload = await persistence.assessmentMessage(sessionId, text, {
        signal: controller.signal,
        onMeta: (data) => { if (mountedRef.current) setMeta(data || null) },
        onDelta: (piece) => { if (mountedRef.current && piece) setStreamText(previous => previous + piece) },
      })
      nextSession = payload && payload.session ? payload.session : null
    } catch (error) {
      if (!mountedRef.current) return
      if (error && error.name === 'AbortError') return
      failed = true
      setStreamText('')
      setPendingUser('')
      setCoachError({ message: errorText(error), action: 'message' })
    } finally {
      if (streamAbortRef.current === controller) streamAbortRef.current = null
      if (mountedRef.current) setBusy('')
    }
    if (!failed && nextSession) {
      const previousPhase = phaseRef.current
      applySession(nextSession)
      syncAfterTurn(nextSession, previousPhase)
    }
  }

  const submitAnswers = async () => {
    const currentItem = item
    const sessionId = sessionIdRef.current
    if (!currentItem || !sessionId) return
    const questions = Array.isArray(currentItem.questions) ? currentItem.questions : []
    if (currentItem.result || !allAnswered(questions, answers)) return
    // Choice answers are sent as the option text: the Host grader compares
    // against the answer key text, not the option index used by this UI.
    const payload = {}
    for (const question of questions) {
      const value = answers[question.id]
      if (Array.isArray(question.options) && question.options.length) {
        const index = Number(value)
        if (Number.isInteger(index) && index === question.options.length) payload[question.id] = "I don't know"
        else payload[question.id] = Number.isInteger(index) ? String(question.options[index] ?? '') : String(value ?? '')
      } else {
        payload[question.id] = String(value ?? '')
      }
    }
    setBusy('answer')
    setItemError(null)
    try {
      const data = await persistence.answerAssessmentItem(sessionId, currentItem.id, payload)
      if (!mountedRef.current) return
      if (data.session) applySession(data.session)
      setItem(previous => previous && previous.id === currentItem.id ? { ...previous, result: data.result } : previous)
    } catch (error) {
      if (!mountedRef.current) return
      setItemError({ message: errorText(error), action: 'answer' })
    } finally {
      if (mountedRef.current) setBusy('')
    }
  }

  const requestVerdict = async () => {
    const sessionId = sessionIdRef.current
    if (!sessionId) return
    setBusy('verdict')
    setVerdictError(null)
    try {
      const data = await persistence.requestVerdict(sessionId)
      if (!mountedRef.current) return
      if (data.session) applySession(data.session)
      setVerdict(data.verdict)
      setItem(null)
      setItemError(null)
      setTransition(false)
      setLocalChat(false)
      localChatRef.current = false
      setDrawerOpen(false)
      setPhaseError(null)
    } catch (error) {
      if (!mountedRef.current) return
      setVerdictError({ message: errorText(error), action: 'verdict' })
    } finally {
      if (mountedRef.current) setBusy('')
    }
  }

  const requestOutline = async () => {
    const sessionId = sessionIdRef.current
    if (!sessionId) return
    setBusy('outline')
    setOutlineError(null)
    try {
      const data = await persistence.requestOutline(sessionId)
      if (!mountedRef.current) return
      if (data.session) applySession(data.session)
      setOutline(data.outline)
    } catch (error) {
      if (!mountedRef.current) return
      setOutlineError({ message: errorText(error), action: 'outline' })
    } finally {
      if (mountedRef.current) setBusy('')
    }
  }

  const boot = async (options = {}) => {
    if (!hostMode) return
    setBootError(null)
    setBusy('boot')
    const resumeContext = {
      subjectId: (subject && subject.id) || 'english',
      trackIds,
      starter: starter === true,
      studentId: student ? student.id : null,
    }
    try {
      let restored = null
      let restoredFromStorage = false
      if (initialSessionId && options.ignoreInitial !== true) {
        try { restored = await persistence.getAssessment(initialSessionId) } catch { restored = null }
        if (restored && !canResumeAssessment(restored, resumeContext)) restored = null
        if (!mountedRef.current) return
      }
      // localStorage resume: any refresh / ESC / reopen goes through here.
      if (!restored && options.resume !== false) {
        const point = readResumePoint()
        if (point && point.sessionId) {
          const currentSubject = (subject && subject.id) || 'english'
          const studentMatches = !point.studentId || !student || point.studentId === student.id
          if ((point.subjectId || 'english') === currentSubject && studentMatches) {
            try {
              const candidate = await persistence.getAssessment(point.sessionId)
              if (!mountedRef.current) return
              if (candidate && canResumeAssessment(candidate, resumeContext)) {
                restored = candidate
                restoredFromStorage = true
              } else if (!candidate || (candidate.status && candidate.status !== 'active')) {
                clearResumePoint()
                // An active session for another course or language is kept on disk,
                // but never resumed into this assessment; this wizard starts its own.
              }
            } catch {
              clearResumePoint()
            }
          }
        }
      }
      if (restored) {
        applySession(restored)
        setBusy('')
        setResumeNotice(restoredFromStorage)
        setTransition(false)
        setLocalChat(false)
        localChatRef.current = false
        setDrawerOpen(false)
        const status = restored.status || 'active'
        const restoredPhase = phaseOf(restored)
        phaseRef.current = restoredPhase
        if (status === 'verdict' || status === 'outline') {
          // Resuming a finished session: restore cached cards when the Host
          // returns them, otherwise ask for the cached verdict again.
          const cachedVerdict = restored.verdict && typeof restored.verdict === 'object' ? restored.verdict : null
          const cachedOutline = restored.outline && typeof restored.outline === 'object' ? restored.outline : null
          if (cachedVerdict) {
            setVerdict(cachedVerdict)
            if (cachedOutline) setOutline(cachedOutline)
          } else {
            requestVerdict()
          }
          return
        }
        const pending = itemForSession(restored)
        if (pending) {
          setItem(pending)
          if (pending.answers && typeof pending.answers === 'object') setAnswers({ ...pending.answers })
          return
        }
        if (restoredPhase === 'test') {
          // Resume lands directly in the item stage; fetch the first item.
          void loadNextItem(restored.id)
          return
        }
        // Calibration chat resume: never request items in phase 'chat'.
        if (restored.transcript && restored.transcript.length) return
        await sendMessage('', { sessionId: restored.id })
        return
      }
      const started = await persistence.startAssessment({
        subject: subject && subject.id ? subject.id : 'english',
        tracks: trackIds,
        goal,
        student: student ? { id: student.id, name: student.name, grade: student.grade } : null,
        level: Number(level) || 0,
        starter: starter === true,
        background: String(background || '').trim().slice(0, 600),
      })
      if (!mountedRef.current) return
      const next = started && started.session
      if (!next) throw new Error(t('aiStartFailed'))
      phaseRef.current = phaseOf(next)
      applySession(next)
      setBusy('')
      await sendMessage('', { sessionId: next.id })
    } catch (error) {
      if (!mountedRef.current) return
      setBusy('')
      setBootError(errorText(error))
    }
  }

  const restartAssessment = () => {
    if (typeof window !== 'undefined' && typeof window.confirm === 'function' && !window.confirm('重新开始这次了解？当前的对话和记录会清空。')) return
    clearResumePoint()
    setResumeNotice(false)
    setManualLevel('')
    setShowCoachLog(false)
    setSession(null)
    setItem(null)
    setAnswers({})
    setVerdict(null)
    setOutline(null)
    setVerdictError(null)
    setOutlineError(null)
    setItemError(null)
    setCoachError(null)
    setPhaseError(null)
    setStreamText('')
    setPendingUser('')
    setInput('')
    setMeta(null)
    setBootError(null)
    setTransition(false)
    setLocalChat(false)
    localChatRef.current = false
    phaseRef.current = 'chat'
    setDrawerOpen(false)
    itemIdRef.current = null
    itemGradedRef.current = false
    if (streamAbortRef.current) {
      try { streamAbortRef.current.abort() } catch { /* noop */ }
      streamAbortRef.current = null
    }
    startedRef.current = true
    void boot({ resume: false, ignoreInitial: true })
  }

  const finishAssessment = (payload) => {
    clearResumePoint()
    if (onComplete) onComplete(payload)
  }

  /** Complete with the manually chosen CEFR level (keeps a generated outline as-is). */
  const completeAtChosenLevel = (outlineValue) => {
    if (!verdict) return
    const levels = sessionLevelsOf(session)
    const scale = sessionScaleOf(session)
    const fallbackLabel = scale === 'LEVEL'
      ? levels[Math.max(0, Math.min(levels.length - 1, Number(verdict.engineLevel) || 0))]
      : cefrOfEngine(verdict.engineLevel)
    const chosen = manualLevel || verdict.overall || fallbackLabel || levels[0] || 'B1'
    const edited = {
      ...verdict,
      overall: chosen,
      engineLevel: levels.includes(chosen) ? engineLevelForLabel(chosen, levels, scale) : (Number(verdict.engineLevel) || 0),
    }
    finishAssessment({ verdict: edited, outline: outlineValue, level: edited.engineLevel })
  }

  const openDrawer = () => {
    if (!sessionIdRef.current) return
    setCoachError(null)
    setDrawerOpen(true)
  }
  const closeDrawer = () => setDrawerOpen(false)

  /** Item result → open the chat drawer and ask the coach about this item. */
  const askCoachAboutItem = () => {
    if (!item || !item.result || busy === 'message') return
    setDrawerOpen(true)
    const score = Math.round(Number(item.result.itemScore) || 0)
    const skill = skillLabel(t, item.skill || item.type)
    void sendMessage('我刚做完右栏这道' + skill + '题，得了 ' + score + ' 分。请讲一下我错在哪，并给一个例子。')
  }

  const retryAction = (action) => {
    if (action === 'boot') void boot()
    else if (action === 'message') void sendMessage(lastSendRef.current)
    else if (action === 'item') void loadNextItem()
    else if (action === 'answer') void submitAnswers()
    else if (action === 'verdict') void requestVerdict()
    else if (action === 'outline') void requestOutline()
    else if (action === 'phase') void requestStartTest()
  }

  const send = () => {
    const text = input.trim()
    if (!text || !sessionIdRef.current) return
    // Block the send (not the textarea) while a coach turn streams.
    if (busy === 'message' || verdict || (Number(session && session.turns) || 0) >= MAX_TURNS) return
    setInput('')
    void sendMessage(text)
    composerRef.current?.focus?.()
  }

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (streamAbortRef.current) {
        try { streamAbortRef.current.abort() } catch { /* noop */ }
        streamAbortRef.current = null
      }
      stopPlayback()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!hostMode || startedRef.current) return
    startedRef.current = true
    void boot()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hostMode])

  const transcriptVersion = session && Array.isArray(session.transcript) ? session.transcript.length : 0
  useEffect(() => {
    const element = transcriptRef.current
    if (element) element.scrollTop = element.scrollHeight
  }, [transcriptVersion, streamText, pendingUser, busy, drawerOpen, transition, localChat])

  useEffect(() => {
    if (!item || drawerOpen) return
    const element = testBodyRef.current
    if (!element || typeof element.focus !== 'function') return
    try { element.focus({ preventScroll: true }) } catch { element.focus() }
  }, [item && item.id, drawerOpen])

  useEffect(() => {
    itemIdRef.current = item && item.id ? item.id : null
    itemGradedRef.current = Boolean(item && item.result)
    setAppealOpen(false)
    setAppealNote('')
    setAppealError('')
  }, [item])

  useEffect(() => {
    localChatRef.current = localChat
  }, [localChat])

  useEffect(() => {
    if (session) phaseRef.current = phaseOf(session)
  }, [session && session.phase])

  useEffect(() => {
    if (!drawerOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        setDrawerOpen(false)
      }
    }
    document.addEventListener('keydown', onKey, true)
    const timer = setTimeout(() => { composerRef.current?.focus?.() }, 30)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      clearTimeout(timer)
    }
  }, [drawerOpen])

  if (!hostMode) {
    return (
      <div className="lc-ai">
        <HostLocked t={t} onUseBuiltinTest={onUseBuiltinTest} />
      </div>
    )
  }

  if (bootError !== null) {
    return (
      <div className="lc-ai">
        <BootState t={t} error={bootError} onRetry={() => void boot()} onUseBuiltinTest={onUseBuiltinTest} />
      </div>
    )
  }

  if (!session) {
    return <div className="lc-ai"><BootState t={t} onRetry={() => void boot()} onUseBuiltinTest={onUseBuiltinTest} /></div>
  }

  const transcript = Array.isArray(session.transcript) ? session.transcript : []
  const messages = transcript.filter(entry => entry && (entry.role === 'coach' || entry.role === 'learner') && entry.text)
  const itemsDone = Number(session.itemsCompleted) || 0
  const turns = Number(session.turns) || 0
  const itemFull = itemsDone >= MAX_ITEMS
  const turnCap = turns >= MAX_TURNS
  const canFinish = itemsDone >= 3 || session.canFinish === true
  const estimatedLevel = session.cefr || session.levelLabel || ''
  const coverage = (session && session.coverage) || (meta && meta.coverage) || {}
  const streaming = busy === 'message'
  const sessionLevels = sessionLevelsOf(session)
  const scale = sessionScaleOf(session)
  const sessionSkills = Array.isArray(session.skills) && session.skills.length
    ? session.skills.map(skill => ({ id: skill.id, label: skill.label || String(skill.id) }))
    : SKILLS.map(id => ({ id, label: skillLabel(t, id) }))
  const subjectKey = session.subject || (subject && subject.id) || 'english'
  const isEnglishSubject = subjectKey === 'english'
  // C++ / C / Python for the code highlighter; empty for non-code subjects.
  const codeLanguage = subjectKey === 'programming'
    ? (((session.tracks || [])[0]) || (trackIds || [])[0] || 'cpp')
    : ''
  const subjectName = subject && subject.name ? subject.name : ''
  const subjectLabel = session.subjectName || subjectName
  const skillLabelOf = (id) => {
    const found = sessionSkills.find(skill => skill.id === id)
    return found ? found.label : skillLabel(t, id)
  }
  const sessionEngineLevel = Math.max(0, Number(session.levelIndex ?? session.level) || 0)
  const levelFallback = scale === 'LEVEL'
    ? sessionLevels[Math.max(0, Math.min(sessionLevels.length - 1, sessionEngineLevel))]
    : cefrOfEngine(sessionEngineLevel)
  const chosenLevel = manualLevel || (verdict && verdict.overall) || levelFallback || sessionLevels[0] || 'B1'
  const levelChanged = Boolean(verdict && verdict.overall && chosenLevel !== verdict.overall)
  const overallLabel = scale === 'LEVEL' ? t('aiOverallLevel') : t('aiOverall')
  const rubricLevels = session.rubric && Array.isArray(session.rubric.levels) && session.rubric.levels.length
    ? session.rubric.levels
    : null
  const levelDefinition = (() => {
    if (verdict && verdict.definition && typeof verdict.definition === 'object') return verdict.definition
    if (!rubricLevels || !verdict) return null
    return rubricLevels.find(item => item && (item.id === verdict.overall || item.name === verdict.overall)) || null
  })()
  const backgroundText = session.background ? String(session.background) : ''
  const trackNames = trackIds
    .map(id => (subject && Array.isArray(subject.tracks) ? subject.tracks.find(track => track.id === id) : null))
    .filter(Boolean)
    .map(track => track.name)

  const serverPhase = phaseOf(session)
  const stage = verdict ? 'report' : transition ? 'transition' : (serverPhase === 'test' && !localChat) ? 'test' : 'chat'
  const stageActive = stage === 'test' || stage === 'transition' ? 'test' : 'chat'
  const chatTurnsShown = Math.min(turns, MAX_CHAT_TURNS)
  const stageSubtitle = stage === 'test' ? t('aiTestStageHint') : stage === 'report' ? t('aiSubtitle') : t('aiChatStageHint')
  const answerReady = Boolean(item && Array.isArray(item.questions) && item.questions.length && allAnswered(item.questions, answers))
  const currentQuestions = item && Array.isArray(item.questions) ? item.questions : []

  const renderBubbles = (entries) => entries.map((message, index) => (
    <div key={index} className={cx('lc-ai-msg', message.role === 'learner' ? 'is-learner' : 'is-coach')}>
      <span className="lc-ai-avatar"><Icon name={message.role === 'learner' ? 'user' : 'brain'} size={13} /></span>
      <div className="lc-ai-bubble"><RichText text={String(message.text || '')} /></div>
    </div>
  ))

  const renderStreamingTail = () => (
    <>
      {pendingUser ? (
        <div className="lc-ai-msg is-learner">
          <span className="lc-ai-avatar"><Icon name="user" size={13} /></span>
          <div className="lc-ai-bubble"><RichText text={pendingUser} /></div>
        </div>
      ) : null}
      {streaming ? (
        <div className="lc-ai-msg is-coach">
          <span className="lc-ai-avatar"><Icon name="brain" size={13} /></span>
          <div className="lc-ai-bubble">
            {streamText ? <><RichText text={streamText} /><span className="lc-ai-cursor" /></> : (
              <span className="lc-ai-typing" aria-label={t('aiThinking')}><i /><i /><i /></span>
            )}
          </div>
        </div>
      ) : null}
    </>
  )

  const renderTranscript = (label) => (
    <div className="lc-ai-transcript" ref={transcriptRef} aria-live="polite" aria-relevant="additions text" aria-label={label}>
      {messages.length ? renderBubbles(messages) : (
        <div className="lc-ai-empty"><span className="lc-spinner" /> {t('aiCoachEmpty')}</div>
      )}
      {renderStreamingTail()}
    </div>
  )

  const renderComposer = () => (
    <div className="lc-ai-composer is-embedded">
      <textarea
        ref={composerRef}
        value={input}
        aria-label={t('aiCoachPlaceholder')}
        placeholder={t('aiCoachPlaceholder')}
        disabled={turnCap}
        rows={2}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault()
            send()
          }
        }}
      />
      <div className="lc-ai-composer-row">
        {turnCap ? <small className="lc-ai-cap-inline">{t('aiTurnCap')}</small> : <small>{t('aiEnterHint')}</small>}
        <Button size="sm" icon="arrow" onClick={send} disabled={streaming || turnCap || !input.trim()}>{t('aiSend')}</Button>
      </div>
    </div>
  )

  const renderChatStage = () => (
    <>
      <div className="lc-ai-stage-toolbar">
        <span className="lc-ai-pane-icon"><Icon name="brain" size={15} /></span>
        <strong>{t('aiCoach')}</strong>
        <Badge tone="neutral">{t('aiTurns')} · {turns}</Badge>
        <small>{t('aiCoachHint')}</small>
        {turns >= 1 ? (
          <Button variant="ghost" size="sm" icon="arrow" className="lc-ai-toolbar-action" onClick={startFromChat} disabled={Boolean(busy)}>
            {serverPhase === 'test' ? t('aiStartTest') : t('aiDirectStart')}
          </Button>
        ) : null}
      </div>
      {renderTranscript(t('aiCoach'))}
      <div className="lc-ai-stage-foot">
        {phaseError ? (
          <InlineError message={phaseError.message} retryLabel={t('aiRetry')} onRetry={() => retryAction('phase')} t={t} />
        ) : null}
        {coachError ? (
          <InlineError
            message={coachError.message}
            retryLabel={t('aiRetryTurn')}
            onRetry={isCapMessage(coachError.message) ? undefined : () => retryAction(coachError.action)}
            t={t}
          />
        ) : null}
        {renderComposer()}
      </div>
    </>
  )

  const renderTestStage = () => (
    <>
      <div className="lc-ai-test-body" ref={testBodyRef} tabIndex={-1} aria-label={t('aiLiveTest')}>
        {verdictError ? (
          <InlineError message={verdictError.message} retryLabel={t('aiRetryVerdict')} onRetry={() => retryAction('verdict')} t={t} />
        ) : null}
        {busy === 'verdict' ? <LoadingBlock label={t('aiGeneratingVerdict')} skeleton /> : null}
        {busy === 'item' ? <LoadingBlock label={t('aiGeneratingItem')} skeleton /> : null}
        {item ? (
          <ItemView
            item={item}
            answers={answers}
            onChange={(questionId, value) => setAnswers(previous => ({ ...previous, [questionId]: value }))}
            submitting={busy === 'answer'}
            t={t}
            skillLabelOf={skillLabelOf}
            isEnglishSubject={isEnglishSubject}
            codeLanguage={codeLanguage}
          />
        ) : null}
        {item && item.result ? (
          <>
            <ItemResultSummary result={item.result} t={t} />
            <div className="lc-ai-appeal">
              {item.appeals ? <span className="lc-ai-appeal-note">{t('aiAppealDone')}（{item.appeals}/2）</span> : null}
              {appealOpen ? (
                <div className="lc-ai-appeal-box">
                  <textarea
                    value={appealNote}
                    onChange={(event) => setAppealNote(event.target.value)}
                    rows={2}
                    placeholder={t('aiAppealHint')}
                    aria-label={t('aiAppealHint')}
                    disabled={appealBusy}
                  />
                  {appealError ? <InlineError message={appealError} retryLabel={t('aiAppealSubmit')} onRetry={() => void submitAppeal()} t={t} /> : null}
                  <div className="lc-ai-appeal-actions">
                    <Button variant="ghost" size="sm" onClick={() => { setAppealOpen(false); setAppealError('') }} disabled={appealBusy}>{t('cancel')}</Button>
                    <Button size="sm" icon="refresh" onClick={() => void submitAppeal()} disabled={appealBusy || !appealNote.trim()}>
                      {appealBusy ? t('aiSubmitting') : t('aiAppealSubmit')}
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="lc-text-link"
                  onClick={() => setAppealOpen(true)}
                  disabled={(item.appeals || 0) >= 2}
                >
                  <Icon name="info" size={13} /> {t('aiAppeal')}
                </button>
              )}
            </div>
          </>
        ) : null}
        {item && itemError ? (
          <InlineError
            message={itemError.message}
            retryLabel={itemError.action === 'answer' ? t('aiRetryGrade') : t('aiRetryItem')}
            onRetry={isCapMessage(itemError.message) ? undefined : () => retryAction(itemError.action)}
            t={t}
          />
        ) : null}
        {!item && !busy && !itemError ? (
          <div className="lc-ai-empty">
            <Icon name="info" size={15} /> {itemFull ? t('aiItemsFull') : t('aiNoPendingItem')}
            {!itemFull ? (
              <Button size="sm" variant="ghost" icon="plus" onClick={() => void loadNextItem()} disabled={Boolean(busy)}>{t('aiNextItem')}</Button>
            ) : null}
          </div>
        ) : null}
        {!item && itemError && !busy ? (
          <InlineError
            message={itemError.message}
            retryLabel={t('aiRetryItem')}
            onRetry={isCapMessage(itemError.message) ? undefined : () => retryAction(itemError.action)}
            t={t}
          />
        ) : null}
      </div>
      <div className="lc-ai-stage-foot">
        {item && !item.result ? (
          <div className="lc-ai-foot-row">
            <small>{answerReady ? ' ' : t('aiSubmitHint')}</small>
            <Button icon="check" onClick={() => void submitAnswers()} disabled={!answerReady || busy === 'answer'}>
              {busy === 'answer' ? t('aiSubmitting') : t('aiSubmit')}
            </Button>
          </div>
        ) : item && item.result ? (
          <div className="lc-ai-foot-row">
            <Button variant="ghost" size="sm" icon="brain" onClick={askCoachAboutItem} disabled={streaming}>{t('aiAskCoach')}</Button>
            {itemFull ? (
              <span className="lc-ai-cap-note"><Icon name="info" size={14} /> {t('aiItemsFull')}</span>
            ) : (
              <Button icon="arrow" onClick={() => void loadNextItem()} disabled={Boolean(busy)}>{t('aiNextItem')}</Button>
            )}
          </div>
        ) : (
          <div className="lc-ai-foot-row">
            <small>{busy === 'item' ? t('aiGeneratingItem') : itemFull ? t('aiItemsFull') : t('aiNoPendingItem')}</small>
            {!itemFull && !busy ? (
              <Button size="sm" variant="ghost" icon="plus" onClick={() => void loadNextItem()}>{t('aiNextItem')}</Button>
            ) : null}
          </div>
        )}
      </div>
    </>
  )

  const renderDrawer = () => (
    <div className="lc-ai-drawer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDrawer() }}>
      <div className="lc-ai-drawer-panel" role="dialog" aria-modal="true" aria-label={t('aiCoach')}>
        <div className="lc-ai-drawer-head">
          <span className="lc-ai-pane-icon"><Icon name="brain" size={15} /></span>
          <strong>{t('aiCoach')}</strong>
          <Badge tone="neutral">{t('aiTurns')} · {turns}</Badge>
          <Button variant="ghost" size="sm" icon="close" aria-label={t('close')} className="lc-ai-drawer-close" onClick={closeDrawer}>{t('close')}</Button>
        </div>
        {renderTranscript(t('aiCoach'))}
        <div className="lc-ai-stage-foot">
          {coachError ? (
            <InlineError
              message={coachError.message}
              retryLabel={t('aiRetryTurn')}
              onRetry={isCapMessage(coachError.message) ? undefined : () => retryAction(coachError.action)}
              t={t}
            />
          ) : null}
          {renderComposer()}
        </div>
      </div>
    </div>
  )

  const renderReport = () => (
    <div className="lc-ai-report" aria-busy={busy === 'outline'}>
      {outlineError ? (
        <InlineError message={outlineError.message} retryLabel={t('aiRetryOutline')} onRetry={() => retryAction('outline')} t={t} />
      ) : null}
      {backgroundText ? (
        <div className="lc-ai-background">
          <span className="lc-ai-list-title">{t('aiYourBackground')}</span>
          <p title={backgroundText}>{backgroundText.length > 140 ? backgroundText.slice(0, 139) + '…' : backgroundText}</p>
        </div>
      ) : null}
      <VerdictCard verdict={verdict} t={t} skillLabelOf={skillLabelOf} overallLabel={overallLabel} definition={levelDefinition} />
      <div className="lc-ai-level-fix">
        <label htmlFor="lc-ai-level-select">{t('aiLevelWrong')}</label>
        <select
          id="lc-ai-level-select"
          value={chosenLevel}
          aria-label={scale === 'LEVEL' ? t('aiLevelSelectLevel') : t('aiLevelSelect')}
          onChange={(event) => setManualLevel(event.target.value)}
        >
          {sessionLevels.map(entry => <option key={entry} value={entry}>{entry === 'A0' ? t('starterLevelA0') : entry}</option>)}
        </select>
        <Button variant="ghost" size="sm" icon="check" onClick={() => completeAtChosenLevel(outline || null)}>{t('aiLevelContinue')}</Button>
        {levelChanged ? (
          <small className="lc-ai-level-note">{t('aiLevelOutlineNote')}（{verdict.overall}）</small>
        ) : null}
      </div>
      <div className="lc-ai-report-actions">
        {outline ? (
          <>
            <Button icon="calendar" onClick={() => completeAtChosenLevel(outline)}>{t('aiContinueToSchedule')}</Button>
            <Button variant="ghost" onClick={() => completeAtChosenLevel(null)}>{t('aiUseBuiltinOutline')}</Button>
          </>
        ) : (
          <>
            <Button variant={outlineError ? 'ghost' : 'primary'} icon="spark" onClick={() => void requestOutline()} disabled={busy === 'outline'}>
              {busy === 'outline' ? t('aiGeneratingOutline') : t('aiArrangeOutline')}
            </Button>
            <Button variant={outlineError ? 'primary' : 'ghost'} onClick={() => completeAtChosenLevel(null)}>{t('aiUseBuiltinOutline')}</Button>
          </>
        )}
      </div>
      {busy === 'outline' ? <LoadingBlock label={t('aiGeneratingOutline')} skeleton /> : null}
      {!outline && busy !== 'outline' ? <p className="lc-ai-report-note">{t('aiEndedHint')}</p> : null}
      {outline ? <OutlineCard outline={outline} t={t} /> : null}
      {outline ? (
        <div className="lc-ai-report-next">
          <div>
            <strong>{t('aiOutlineNextTitle')}</strong>
            <p>{t('aiOutlineNextHint')}</p>
          </div>
          <Button icon="calendar" onClick={() => completeAtChosenLevel(outline)}>{t('aiContinueToSchedule')}</Button>
        </div>
      ) : null}
      <div className="lc-ai-composer-ended">
        <Icon name="check" size={15} />
        <div><strong>{t('aiEnded')}</strong><span>{t('aiEndedHint')}</span></div>
      </div>
      <div className="lc-ai-report-coach">
        <div className="lc-ai-coach-summary">
          <Icon name="brain" size={15} />
          <span>{t('aiChatSummary')} · {messages.length}</span>
          <Button variant="ghost" size="sm" onClick={() => setShowCoachLog(previous => !previous)}>
            {showCoachLog ? t('aiHideChat') : t('aiShowChat')}
          </Button>
        </div>
        {showCoachLog ? (
          <div className="lc-ai-report-transcript" aria-live="polite">
            {messages.length ? renderBubbles(messages) : <div className="lc-ai-empty">{t('aiCoachEmpty')}</div>}
          </div>
        ) : null}
      </div>
    </div>
  )

  return (
    <div className={cx('lc-ai', 'is-' + stage)}>
      <div className="lc-ai-head">
        <div className="lc-ai-head-main">
          <span className="lc-ai-head-mark"><SubjectGlyph subjectId={subjectKey} size={19} /></span>
          <div className="lc-ai-head-copy">
            <strong>{subjectLabel ? subjectLabel + ' · ' : ''}{t('aiSubjectAssessment')}</strong>
            <small>{stageSubtitle}</small>
            <div className="lc-ai-meta-row">
              <span className="lc-ai-chip">{subjectLabel}</span>
              {trackNames.map(name => <span className="lc-ai-chip is-track" key={name}>{name}</span>)}
              {session.starter ? <span className="lc-ai-chip is-starter">{t('starterBadge')}</span> : null}
              {resumeNotice ? <span className="lc-ai-chip is-resumed">{t('aiResumedShort')}</span> : null}
              {stage !== 'report' ? <StepIndicator active={stageActive} t={t} /> : null}
            </div>
          </div>
        </div>
        <div className="lc-ai-head-stats">
          {stage === 'chat' ? (
            <div className="lc-ai-stat">
              <span>{t('aiChatTurns')}</span>
              <strong>{chatTurnsShown} / {MAX_CHAT_TURNS}</strong>
            </div>
          ) : (
            <div className="lc-ai-stat">
              <span>{t('aiItemsCompleted')}</span>
              <strong>{itemsDone} / {MAX_ITEMS}<small> {t('aiItemsUnit')}</small></strong>
            </div>
          )}
          <div className="lc-ai-stat">
            <span>{t('aiEstLevel')}</span>
            <strong>{estimatedLevel || '—'}</strong>
          </div>
        </div>
        <div className="lc-ai-head-actions">
          {onBack ? <Button variant="ghost" size="sm" icon="left" onClick={onBack} disabled={Boolean(busy)}>{t('back')}</Button> : null}
          <Button variant="ghost" size="sm" icon="refresh" onClick={restartAssessment} disabled={Boolean(busy)}>{t('aiRestartAssessment')}</Button>
          {rubricLevels ? <Button variant="ghost" size="sm" icon="info" onClick={() => setRubricOpen(true)}>{t('aiRubricOpen')}</Button> : null}
          {stage === 'test' ? (
            <>
              <Button variant="ghost" size="sm" icon="brain" onClick={openDrawer} disabled={!sessionIdRef.current}>{t('aiAskCoachShort')}</Button>
              <Button icon="spark" onClick={() => void requestVerdict()} disabled={!canFinish || Boolean(busy)} title={canFinish ? undefined : t('aiFinishHint')}>
                {busy === 'verdict' ? t('aiGeneratingVerdict') : t('aiFinish')}
              </Button>
            </>
          ) : null}
        </div>
      </div>

      <div className="lc-ai-coverage" aria-label={t('aiCoverage')}>
        {sessionSkills.map(skill => {
          const raw = Number(coverage[skill.id])
          const percent = Number.isFinite(raw) ? Math.max(0, Math.min(100, Math.round(raw * 100))) : 0
          return (
            <div className="lc-ai-cov" key={skill.id}>
              <div className="lc-ai-cov-head"><span>{skill.label}</span><em>{percent}%</em></div>
              <ProgressBar value={percent} height={4} />
            </div>
          )
        })}
      </div>

      {stage === 'report' ? (
        <div className="lc-ai-stage-area">
          <section className="lc-ai-stage is-report">
            <div className="lc-ai-report-scroll">
              {renderReport()}
            </div>
          </section>
        </div>
      ) : (
        <div className="lc-ai-stage-area">
          {stage === 'transition' ? (
            <section className="lc-ai-stage is-transition">
              <div className="lc-ai-transition">
                <div className="lc-ai-transition-icon"><Icon name="spark" size={26} /></div>
                <h3>{t('aiTransitionTitle')}</h3>
                <p>{t('aiTransitionBody')}</p>
                <div className="lc-ai-transition-actions">
                  <Button icon="arrow" onClick={enterTestStage} disabled={Boolean(busy)}>{t('aiStartTest')}</Button>
                  <Button variant="ghost" onClick={keepChatting}>{t('aiChatMore')}</Button>
                </div>
                <small>{t('aiTransitionReady')}</small>
              </div>
            </section>
          ) : (
            <section
              className={cx('lc-ai-stage', stage === 'chat' ? 'is-chat' : 'is-test')}
              aria-busy={stage === 'chat' ? (streaming || busy === 'phase') : (busy === 'item' || busy === 'answer' || busy === 'verdict')}
            >
              {stage === 'chat' ? renderChatStage() : renderTestStage()}
            </section>
          )}
          {stage === 'test' && drawerOpen ? renderDrawer() : null}
        </div>
      )}

      {rubricLevels && rubricOpen ? (
        <Modal
          open
          title={t('aiRubricTitle')}
          subtitle={t('aiRubricSubtitle')}
          onClose={() => setRubricOpen(false)}
          width={680}
          footer={<Button onClick={() => setRubricOpen(false)}>{t('close')}</Button>}
        >
          <div className="lc-ai-rubric">
            {rubricLevels.map((level, index) => (
              <section className="lc-ai-rubric-level" key={level.id || level.name || index}>
                <h3>{level.name || level.id || ''}</h3>
                <div className="lc-ai-rubric-cols">
                  {Array.isArray(level.can) && level.can.length ? (
                    <div>
                      <span className="lc-ai-list-title">{t('aiRubricCan')}</span>
                      <ul>{level.can.map((entry, itemIndex) => <li key={itemIndex}>{entry}</li>)}</ul>
                    </div>
                  ) : null}
                  {Array.isArray(level.cannot) && level.cannot.length ? (
                    <div>
                      <span className="lc-ai-list-title">{t('aiRubricCannot')}</span>
                      <ul>{level.cannot.map((entry, itemIndex) => <li key={itemIndex}>{entry}</li>)}</ul>
                    </div>
                  ) : null}
                </div>
              </section>
            ))}
            <div className="lc-ai-rubric-topics">
              <span className="lc-ai-list-title">{t('aiRubricTopics')}</span>
              <div className="lc-ai-tags">{sessionSkills.map(skill => <span className="lc-ai-tag" key={skill.id}>{skill.label}</span>)}</div>
            </div>
            <p className="lc-ai-report-note">{t('aiTopicsCovered')}</p>
          </div>
        </Modal>
      ) : null}

    </div>
  )
}
