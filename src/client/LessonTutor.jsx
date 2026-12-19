import React, { useMemo, useState } from 'react'
import { RichText } from './richText.jsx'
import { highlightLines } from './highlight.js'
import { Icon } from './icons.jsx'
import { Button, cx } from './common.jsx'
import { deriveWhy, humanTitleFor, topicExtrasFor } from '../data/lessonWhy.js'

/* ------------------------------------------------------------------ */
/* Code                                                                */
/* ------------------------------------------------------------------ */

function CodeBlock({ code, language, caption }) {
  const { lines } = useMemo(() => highlightLines(String(code || ''), language || 'text'), [code, language])
  return (
    <figure className="lc-tutor-code">
      {caption ? <figcaption>{caption}</figcaption> : null}
      <pre aria-label={caption || '代码示例'}>
        {lines.map((line, lineIndex) => (
          <code key={lineIndex} className="lc-tutor-code-line">
            {line.length ? line.map((token, tokenIndex) => (
              <span key={tokenIndex} className={'lc-code-tok-' + token.type}>{token.text}</span>
            )) : ' '}
            {'\n'}
          </code>
        ))}
      </pre>
    </figure>
  )
}

/* ------------------------------------------------------------------ */
/* Interactive: drag x → f(x)                                          */
/* ------------------------------------------------------------------ */

function compileExpression(expression) {
  let source = String(expression || '')
    .replace(/^\s*(?:f\s*\(\s*x\s*\)|y)\s*=\s*/i, '')
    .replace(/Math\./g, '').replace(/π/g, 'pi').replace(/\^/g, '**')
    .replace(/(\d)\s*([xX])/g, '$1*$2')
  if (!/^[0-9xX+\-*/().\s^,a-zA-Z]+$/.test(source)) return null
  const stripped = source.replace(/\b(sin|cos|tan|sqrt|abs|log|exp|pow|min|max|pi|e|x|X)\b/g, '')
  if (/[a-zA-Z]/.test(stripped)) return null
  source = source
    .replace(/\b(sin|cos|tan|sqrt|abs|log|exp|pow|min|max)\b/g, 'Math.$1')
    .replace(/\bpi\b/g, 'Math.PI')
    .replace(/\be\b/g, 'Math.E')
  try {
    const fn = new Function('x', '"use strict"; return (' + source + ')')
    return (value) => {
      try {
        const output = fn(value)
        return typeof output === 'number' && Number.isFinite(output) ? output : null
      } catch { return null }
    }
  } catch { return null }
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return '—'
  const rounded = Math.round(value * 100) / 100
  return Number.isInteger(rounded) ? String(rounded) : String(rounded)
}

function FunctionLab({ block, onAsk }) {
  const [x, setX] = useState(Number.isFinite(Number(block.x0)) ? Number(block.x0) : 0)
  const fn = useMemo(() => compileExpression(block.expression), [block.expression])
  const xMin = Number.isFinite(Number(block.xMin)) ? Number(block.xMin) : -5
  const xMax = Number.isFinite(Number(block.xMax)) && Number(block.xMax) > xMin ? Number(block.xMax) : xMin + 10
  const curve = useMemo(() => {
    if (!fn) return { points: '', yMin: -1, yMax: 1 }
    const samples = []
    for (let index = 0; index <= 120; index += 1) {
      const sampleX = xMin + (xMax - xMin) * (index / 120)
      const sampleY = fn(sampleX)
      if (sampleY !== null) samples.push({ x: sampleX, y: sampleY })
    }
    if (!samples.length) return { points: '', yMin: -1, yMax: 1 }
    let yMin = Math.min(...samples.map(point => point.y), 0)
    let yMax = Math.max(...samples.map(point => point.y), 0)
    if (yMax - yMin < 0.5) { yMin -= 1; yMax += 1 }
    const pad = (yMax - yMin) * 0.12
    yMin -= pad
    yMax += pad
    const width = 560; const height = 230; const left = 34; const right = 16; const top = 16; const bottom = 28
    const toX = value => left + ((value - xMin) / (xMax - xMin)) * (width - left - right)
    const toY = value => top + ((yMax - value) / (yMax - yMin)) * (height - top - bottom)
    const points = samples.map(point => toX(point.x).toFixed(1) + ',' + toY(point.y).toFixed(1)).join(' ')
    return { points, yMin, yMax, toX, toY, width, height, left, right, top, bottom, xMin, xMax }
  }, [fn, xMin, xMax])
  const y = fn ? fn(x) : null
  const point = fn && curve.toX && y !== null ? { cx: curve.toX(x), cy: curve.toY(y) } : null
  const zeroY = curve.toY ? curve.toY(0) : 0
  const zeroX = curve.toX ? curve.toX(0) : 0
  return (
    <div className="lc-lab lc-lab-function">
      <div className="lc-lab-head">
        <div><span className="lc-lab-badge"><Icon name="spark" size={13} /> 动手试试</span><strong>{block.title || '拖动 x，看结果怎么变'}</strong></div>
        {block.description ? <p>{block.description}</p> : null}
      </div>
      {fn ? (
        <>
          <div className="lc-lab-formula">
            <span>f(x) = <code>{block.expression}</code></span>
            <strong>x = {formatNumber(x)} → f(x) = {y === null ? '—' : formatNumber(y)}</strong>
          </div>
          <svg className="lc-lab-graph" viewBox={'0 0 ' + curve.width + ' ' + curve.height} role="img" aria-label={'函数图像 f(x)=' + block.expression}>
            {[0.25, 0.5, 0.75].map(ratio => (
              <g key={ratio}>
                <line x1={curve.left} x2={curve.width - curve.right} y1={curve.top + ratio * (curve.height - curve.top - curve.bottom)} y2={curve.top + ratio * (curve.height - curve.top - curve.bottom)} className="lc-lab-grid" />
                <line y1={curve.top} y2={curve.height - curve.bottom} x1={curve.left + ratio * (curve.width - curve.left - curve.right)} x2={curve.left + ratio * (curve.width - curve.left - curve.right)} className="lc-lab-grid" />
              </g>
            ))}
            {curve.toY ? <line x1={curve.left} x2={curve.width - curve.right} y1={zeroY} y2={zeroY} className="lc-lab-axis" /> : null}
            {curve.toX ? <line y1={curve.top} y2={curve.height - curve.bottom} x1={zeroX} x2={zeroX} className="lc-lab-axis" /> : null}
            <polyline points={curve.points} className="lc-lab-curve" />
            {point ? <><line x1={point.cx} x2={point.cx} y1={point.cy} y2={curve.height - curve.bottom} className="lc-lab-drop" /><circle cx={point.cx} cy={point.cy} r="6" className="lc-lab-point" /></> : null}
            <text x={curve.left} y={curve.height - 8} className="lc-lab-tick">{formatNumber(xMin)}</text>
            <text x={curve.width - curve.right} y={curve.height - 8} textAnchor="end" className="lc-lab-tick">{formatNumber(xMax)}</text>
          </svg>
          <div className="lc-lab-controls">
            <label htmlFor={'lc-x-' + block.expression}><span>拖动 x</span><input id={'lc-x-' + block.expression} type="range" min={xMin} max={xMax} step={(xMax - xMin) / 100} value={x} onChange={(event) => setX(Number(event.target.value))} /></label>
            <div className="lc-lab-pills">
              {[xMin, 0, xMax].map((value, index) => <button type="button" key={index} className={cx('lc-lab-pill', Math.abs(x - value) < 0.02 && 'is-active')} onClick={() => setX(value)}>{index === 0 ? '最小' : index === 1 ? 'x = 0' : '最大'}</button>)}
            </div>
          </div>
          {onAsk ? <button type="button" className="lc-lab-ask" onClick={() => onAsk('看着这个图像，我还是不太明白 ' + block.expression + ' 的变化规律，能结合图再讲讲吗？')}><Icon name="brain" size={13} /> 图没看懂，问导师</button> : null}
        </>
      ) : (
        <div className="lc-lab-broken">这个互动例子暂时无法计算，先看上面的讲解。<code>{block.expression}</code></div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Interactive: trace code step by step                                */
/* ------------------------------------------------------------------ */

function TraceLab({ block, onAsk }) {
  const steps = Array.isArray(block.steps) ? block.steps : []
  const [index, setIndex] = useState(0)
  const active = steps[Math.min(index, steps.length - 1)] || null
  const { lines } = useMemo(() => highlightLines(String(block.code || ''), block.language || 'text'), [block.code, block.language])
  return (
    <div className="lc-lab lc-lab-trace">
      <div className="lc-lab-head">
        <div><span className="lc-lab-badge"><Icon name="spark" size={13} /> 动手试试</span><strong>{block.title || '一步步看程序怎么运行'}</strong></div>
        <p>拖动时间轴，观察每一步的变量值；先自己猜一步，再点下一步。</p>
      </div>
      <div className="lc-trace-grid">
        <div className="lc-trace-code">
          <pre>
            {lines.map((line, lineIndex) => (
              <code key={lineIndex} className={cx('lc-tutor-code-line', active && active.line === lineIndex + 1 && 'is-current')}>
                <span className="lc-trace-ln">{lineIndex + 1}</span>
                {line.length ? line.map((token, tokenIndex) => <span key={tokenIndex} className={'lc-code-tok-' + token.type}>{token.text}</span>) : ' '}
                {'\n'}
              </code>
            ))}
          </pre>
        </div>
        <div className="lc-trace-side">
          <div className="lc-trace-vars">
            {active && Object.keys(active.vars || {}).length ? Object.entries(active.vars).map(([name, value]) => (
              <div key={name} className="lc-trace-var"><span>{name}</span><strong>{String(value)}</strong></div>
            )) : <span className="lc-trace-empty">这一行还没有变量变化</span>}
          </div>
          {active && active.note ? <p className="lc-trace-note"><Icon name="info" size={13} /> {active.note}</p> : null}
          <div className="lc-trace-controls">
            <Button size="sm" variant="ghost" icon="left" onClick={() => setIndex(value => Math.max(0, value - 1))} disabled={index <= 0}>上一步</Button>
            <span className="lc-trace-count">{steps.length ? Math.min(index, steps.length - 1) + 1 : 0} / {steps.length}</span>
            <Button size="sm" icon="arrow" onClick={() => setIndex(value => Math.min(steps.length - 1, value + 1))} disabled={index >= steps.length - 1}>下一步</Button>
          </div>
          <input className="lc-trace-range" type="range" min="0" max={Math.max(0, steps.length - 1)} step="1" value={Math.min(index, Math.max(0, steps.length - 1))} onChange={(event) => setIndex(Number(event.target.value))} aria-label="代码执行步骤" />
        </div>
      </div>
      {onAsk ? <button type="button" className="lc-lab-ask" onClick={() => onAsk('第 ' + (Math.min(index, steps.length - 1) + 1) + ' 步为什么是这个结果？我还是没懂，能再拆开讲一下吗？')}><Icon name="brain" size={13} /> 这一步没懂，问导师</button> : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Other blocks                                                        */
/* ------------------------------------------------------------------ */

function DialogueLab({ block }) {
  const [showTranslation, setShowTranslation] = useState(true)
  return (
    <div className="lc-lab lc-lab-dialogue">
      <div className="lc-lab-head">
        <div><span className="lc-lab-badge"><Icon name="mic" size={13} /> 真实场景</span><strong>{block.title || '真实场景对话'}</strong></div>
        <button type="button" className="lc-lab-toggle" onClick={() => setShowTranslation(value => !value)}>{showTranslation ? '隐藏翻译' : '显示翻译'}</button>
      </div>
      <div className="lc-dialogue-list">
        {(block.lines || []).map((line, index) => (
          <div key={index} className="lc-dialogue-row">
            <span className="lc-dialogue-avatar">{String(line.speaker || 'A').slice(0, 2)}</span>
            <div><strong>{line.text}</strong>{showTranslation && line.translation ? <small>{line.translation}</small> : null}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function CompareLab({ block }) {
  return (
    <div className="lc-lab lc-lab-compare">
      <div className="lc-lab-head"><div><span className="lc-lab-badge"><Icon name="list" size={13} /> 对比</span><strong>{block.title || '放在一起看'}</strong></div></div>
      <div className="lc-compare-grid">
        {(block.items || []).map((item, index) => (
          <div key={index} className="lc-compare-card"><span>{item.label || '方面 ' + (index + 1)}</span><p>{item.text}</p></div>
        ))}
      </div>
    </div>
  )
}

function StepsLab({ block }) {
  return (
    <div className="lc-lab lc-lab-steps">
      <div className="lc-lab-head"><div><span className="lc-lab-badge"><Icon name="target" size={13} /> 步骤</span><strong>{block.title || '一步一步来'}</strong></div></div>
      <ol>{(block.steps || []).map((step, index) => <li key={index}><span>{index + 1}</span><p>{step}</p></li>)}</ol>
    </div>
  )
}

function CheckCard({ block }) {
  const [selected, setSelected] = useState(null)
  const answered = selected !== null
  const correct = selected === block.answer
  return (
    <div className="lc-lab lc-lab-check">
      <div className="lc-lab-head"><div><span className="lc-lab-badge"><Icon name="spark" size={13} /> 试一试 · 不计分</span><strong>{block.question}</strong></div></div>
      <div className="lc-check-options">
        {(block.options || []).map((option, index) => (
          <button type="button" key={index} className={cx('lc-check-option', selected === index && (index === block.answer ? 'is-correct' : 'is-wrong'), answered && index === block.answer && 'is-answer')} onClick={() => setSelected(index)}>
            <span>{String.fromCharCode(65 + index)}</span><em>{option}</em>
          </button>
        ))}
      </div>
      {answered ? (
        <div className={cx('lc-check-result', correct ? 'is-correct' : 'is-wrong')}>
          <strong>{correct ? '对了，继续往下看。' : '没关系，先看看这里。'}</strong>
          <p>{block.explain || (correct ? '你的判断是对的。' : '回到上面的讲解，再试一次。')}</p>
          <button type="button" className="lc-text-link" onClick={() => setSelected(null)}>再试一次</button>
        </div>
      ) : null}
    </div>
  )
}

function SourcesBlock({ block }) {
  return (
    <div className="lc-tutor-sources">
      <span className="lc-tutor-sources-label"><Icon name="book" size={13} /> 参考来源</span>
      {(block.items || []).map((item, index) => (
        <a key={index} href={item.url} target="_blank" rel="noreferrer noopener">
          <strong>{item.title || item.url}</strong>
          {item.note ? <small>{item.note}</small> : null}
          <span className="lc-tutor-source-host">{item.url}</span>
        </a>
      ))}
    </div>
  )
}

function ErrorBlock({ block }) {
  const compile = block.kind === 'compile'
  return (
    <div className="lc-scene-error" role="note" aria-label={compile ? '编译错误' : '运行报错'}>
      <div className="lc-scene-error-head"><span className="lc-scene-error-dot" /><span>{compile ? '编译错误' : '运行报错'}</span><code>{compile ? 'compile error' : 'runtime error'}</code></div>
      <pre>{block.message}</pre>
      {block.explain ? <p><strong>为什么：</strong>{block.explain}</p> : null}
    </div>
  )
}

function SceneBlock({ block, onAsk }) {
  if (!block || typeof block !== 'object') return null
  if (block.type === 'text') return <div className="lc-scene-text"><RichText text={block.markdown} /></div>
  if (block.type === 'callout') return <div className={cx('lc-scene-callout', 'is-' + (block.tone || 'tip'))}><strong>{block.title || '提示'}</strong><p>{block.text}</p></div>
  if (block.type === 'code') return <CodeBlock code={block.code} language={block.language} caption={block.caption} />
  if (block.type === 'check') return <CheckCard block={block} />
  if (block.type === 'error') return <ErrorBlock block={block} />
  if (block.type === 'sources') return <SourcesBlock block={block} />
  if (block.type === 'visual') {
    if (block.kind === 'function') return <FunctionLab block={block} onAsk={onAsk} />
    if (block.kind === 'trace') return <TraceLab block={block} onAsk={onAsk} />
    if (block.kind === 'dialogue') return <DialogueLab block={block} />
    if (block.kind === 'compare') return <CompareLab block={block} />
    if (block.kind === 'steps') return <StepsLab block={block} />
  }
  return null
}

function WhyCard({ why }) {
  if (!why || typeof why !== 'object') return null
  const rows = [
    { label: '为什么会有它', text: why.background },
    { label: '会用在哪', text: why.use },
    { label: '学完你能', text: why.outcome },
  ].filter(row => row.text)
  if (!rows.length) return null
  return (
    <div className="lc-scene-why">
      <div className="lc-scene-why-head"><Icon name="target" size={14} /><strong>先搞清楚：为什么学这一课？</strong></div>
      {rows.map(row => (
        <div key={row.label} className="lc-scene-why-row">
          <span>{row.label}</span>
          <p>{row.text}</p>
        </div>
      ))}
    </div>
  )
}

/** A local, no-model guide used when the Host is old/unreachable. It still
 * answers “why / where / what can I do” instead of dumping raw textbook copy. */
export function buildLocalScene({ lesson, course, student } = {}) {
  if (!lesson) return null
  const profile = student?.profile || {}
  const courseModules = Array.isArray(course?.modules) ? course.modules : []
  const module = courseModules.find(item => (item.lessonIds || []).includes(lesson.id)) || null
  const project = module?.project || courseModules.find(item => item.project)?.project || ''
  const interests = profile.interests || ''
  const goal = student?.goal || course?.goal || ''
  const conceptName = lesson.concepts?.[0]?.name || lesson.title
  const derived = deriveWhy({ lesson, course, student, module, project, interests, goal })
  const extras = topicExtrasFor(lesson)
  const why = { background: derived.background, use: derived.use, outcome: derived.outcome }
  const blocks = []
  const points = Array.isArray(lesson.keyPoints) ? lesson.keyPoints.filter(Boolean).slice(0, 5) : []
  if (derived.plain && !extras.blocks.length) blocks.push({ type: 'text', markdown: '**先用人话讲**：' + derived.plain })
  if (extras.blocks.length) {
    blocks.push(...extras.blocks)
  } else {
    const concepts = Array.isArray(lesson.concepts) ? lesson.concepts.slice(0, 4) : []
    for (const concept of concepts) {
      if (concept.summary) blocks.push({ type: 'text', markdown: '**' + (concept.name || '概念') + '**\n' + concept.summary })
      if (concept.example) blocks.push({ type: 'callout', tone: 'key', title: '例子', text: concept.example })
    }
    if (points.length) blocks.push({ type: 'callout', tone: 'tip', title: '本课要点', text: points.map(point => '• ' + point).join('\n') })
  }
  const practice = Array.isArray(lesson.practice) ? lesson.practice : []
  const mcq = practice.find(item => item && (item.type === 'mcq' || (Array.isArray(item.options) && item.options.length >= 2)))
  if (mcq && Array.isArray(mcq.options) && mcq.options.length >= 2) {
    let answer = mcq.options.findIndex(option => String(option) === String(mcq.answer))
    if (answer < 0 && Number.isInteger(Number(mcq.answer))) answer = Number(mcq.answer)
    if (answer < 0 || answer >= mcq.options.length) answer = 0
    blocks.push({ type: 'check', question: mcq.prompt || '试试这一题', options: mcq.options.slice(0, 5), answer, explain: mcq.explain || mcq.answer || '' })
  }
  if (!blocks.length) blocks.push({ type: 'text', markdown: lesson.goal || '先看这一课的目标和知识点。' })
  return {
    title: humanTitleFor(lesson) || lesson.title || '这一课',
    lead: '先别急着背术语。这一课我们先把“为什么需要它、你能拿它做什么”说清楚，再看具体例子。',
    why,
    blocks,
    takeaways: points.slice(0, 4),
    next: '',
  }
}

export function LessonScene({ scene, onAsk, onRegenerate, regenerating = false }) {
  if (!scene || typeof scene !== 'object') return null
  const blocks = Array.isArray(scene.blocks) ? scene.blocks : []
  return (
    <div className="lc-tutor-scene">
      <div className="lc-tutor-scene-head">
        <div>
          <span className="lc-eyebrow">LIVE MICRO-LESSON</span>
          <h2>{scene.title || '这一课'}</h2>
          {scene.lead ? <p>{scene.lead}</p> : null}
        </div>
        {onRegenerate ? <Button size="sm" variant="ghost" icon="refresh" onClick={onRegenerate} disabled={regenerating}>{regenerating ? '重新设计…' : '换一种讲法'}</Button> : null}
      </div>
      <WhyCard why={scene.why} />
      <div className="lc-tutor-blocks">
        {blocks.map((block, index) => <SceneBlock key={index} block={block} onAsk={onAsk} />)}
      </div>
      {Array.isArray(scene.takeaways) && scene.takeaways.length ? (
        <div className="lc-tutor-takeaways">
          <span><Icon name="check" size={14} /> 这一课带走</span>
          <ul>{scene.takeaways.map((item, index) => <li key={index}>{item}</li>)}</ul>
        </div>
      ) : null}
      {scene.next ? <div className="lc-tutor-next"><Icon name="arrow" size={14} /> {scene.next}</div> : null}
      {onAsk ? <div className="lc-tutor-scene-foot"><span>还有哪里没懂？直接问导师，或者点下面的问题。</span><button type="button" className="lc-text-link" onClick={() => onAsk('这一课我还有点没懂，你能用更简单的例子再讲一遍吗？')}><Icon name="brain" size={13} /> 请导师换个例子</button></div> : null}
    </div>
  )
}

export { CodeBlock, CheckCard }
