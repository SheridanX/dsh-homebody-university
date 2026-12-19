/**
 * Live lesson tutor: turns one outline lesson into an interactive micro-lesson,
 * grounded in the course outline, the learner profile and a few web sources.
 *
 * The browser asks for a scene when a lesson opens. The Host calls the model
 * once (JSON), validates every block, and returns a renderable scene; follow-up
 * questions go through /lesson/chat and can reference the same outline/sources.
 */

import { completeJson } from './llm.js'
import { deriveWhy, humanTitleFor, topicExtrasFor } from '../data/lessonWhy.js'

const SUBJECT_LABEL = { english: '英语', math: '数学', programming: '编程' }
const ALLOWED_TONES = new Set(['key', 'tip', 'warn'])
const ALLOWED_KINDS = new Set(['function', 'trace', 'dialogue', 'compare', 'steps'])
const MAX_BLOCKS = 14
const CACHE_TTL_MS = 30 * 60 * 1000

function clip(value, max) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, max)
}

function blockText(value, max) {
  return String(value == null ? '' : value).replace(/\r\n/g, '\n').trim().slice(0, max)
}

function safeExpression(raw) {
  const expression = clip(raw, 80).replace(/^\s*(?:f\s*\(\s*x\s*\)|y)\s*=\s*/i, '')
  if (!expression || !/^[0-9xX+\-*/().\s^,a-zA-Z]+$/.test(expression)) return ''
  if (!/[xX]/.test(expression) && !/^[0-9+\-*/().\s^]+$/.test(expression)) return ''
  const stripped = expression
    .replace(/Math\./g, '')
    .replace(/\b(sin|cos|tan|sqrt|abs|log|exp|pow|min|max|pi|e|x|X)\b/g, '')
  if (/[a-zA-Z]/.test(stripped)) return ''
  return expression
}

function numberIn(value, fallback, min, max) {
  const number = Number(value)
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback
}

function codeLanguageOf(raw, ctx) {
  const requested = clip(raw, 16).toLowerCase()
  if (['python', 'cpp', 'c', 'javascript', 'js', 'text', 'bash', 'sql'].includes(requested)) {
    if (requested === 'js') return 'javascript'
    return requested
  }
  if (ctx.subjectId === 'programming') {
    const tracks = ctx.course?.trackIds || []
    if (tracks.includes('cpp')) return 'cpp'
    if (tracks.includes('c')) return 'c'
    return 'python'
  }
  return 'text'
}

function normalizeCheck(raw, ctx) {
  if (!raw || typeof raw !== 'object') return null
  const question = clip(raw.question || raw.prompt, 300)
  const options = (Array.isArray(raw.options) ? raw.options : []).map(option => clip(option, 160)).filter(Boolean).slice(0, 5)
  if (!question || options.length < 2) return null
  let answer = Number(raw.answer)
  if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) {
    const text = clip(raw.answer ?? raw.answerKey, 160)
    answer = options.findIndex(option => option === text)
  }
  if (answer < 0 || answer >= options.length) return null
  return { type: 'check', question, options, answer, explain: clip(raw.explain || raw.explanation, 240) }
}

function normalizeVisual(raw, ctx) {
  if (!raw || typeof raw !== 'object') return null
  const kind = clip(raw.kind, 24).toLowerCase()
  if (!ALLOWED_KINDS.has(kind)) return null
  const title = clip(raw.title, 120)
  if (kind === 'function') {
    const expression = safeExpression(raw.expression)
    if (!expression) return null
    const xMin = numberIn(raw.xMin, -5, -20, 20)
    const xMaxRaw = numberIn(raw.xMax, 5, -20, 20)
    const xMax = xMaxRaw > xMin + 0.5 ? xMaxRaw : xMin + 10
    return {
      type: 'visual', kind, title: title || '拖动 x，看看结果怎么变',
      expression, xMin, xMax, x0: numberIn(raw.x0, (xMin + xMax) / 2, xMin, xMax),
      description: clip(raw.description, 300),
    }
  }
  if (kind === 'trace') {
    const code = blockText(raw.code, 900)
    const steps = (Array.isArray(raw.steps) ? raw.steps : []).slice(0, 12).map((step, index) => {
      if (!step || typeof step !== 'object') return null
      const vars = {}
      for (const [key, value] of Object.entries(step.vars && typeof step.vars === 'object' ? step.vars : {}).slice(0, 10)) {
        vars[clip(key, 32)] = clip(value, 80)
      }
      return { line: Math.max(1, Math.round(Number(step.line) || index + 1)), vars, note: clip(step.note, 180) }
    }).filter(Boolean)
    if (!steps.length) return null
    return {
      type: 'visual', kind, title: title || '一步步看程序怎么运行',
      code: code || '// 这里会展示代码执行过程',
      language: codeLanguageOf(raw.language, ctx),
      steps,
    }
  }
  if (kind === 'dialogue') {
    const lines = (Array.isArray(raw.lines) ? raw.lines : []).slice(0, 8).map(line => {
      if (!line || typeof line !== 'object') return null
      const text = clip(line.text, 180)
      if (!text) return null
      return { speaker: clip(line.speaker, 24) || 'A', text, translation: clip(line.translation, 180) }
    }).filter(Boolean)
    if (!lines.length) return null
    return { type: 'visual', kind, title: title || '真实场景对话', lines }
  }
  if (kind === 'compare') {
    const items = (Array.isArray(raw.items) ? raw.items : []).slice(0, 4).map(item => {
      if (!item || typeof item !== 'object') return null
      const text = clip(item.text, 240)
      if (!text) return null
      return { label: clip(item.label, 80), text }
    }).filter(Boolean)
    if (items.length < 2) return null
    return { type: 'visual', kind, title, items }
  }
  const steps = (Array.isArray(raw.steps) ? raw.steps : []).slice(0, 8).map(step => {
    if (typeof step === 'string') return clip(step, 220)
    if (step && typeof step === 'object') return clip(step.text || step.title, 220)
    return ''
  }).filter(Boolean)
  if (!steps.length) return null
  return { type: 'visual', kind: 'steps', title, steps }
}

function normalizeBlock(raw, ctx) {
  if (!raw || typeof raw !== 'object') return null
  const type = clip(raw.type, 24).toLowerCase()
  if (type === 'text') {
    const markdown = blockText(raw.markdown || raw.text, 1200)
    return markdown ? { type: 'text', markdown } : null
  }
  if (type === 'callout') {
    const text = blockText(raw.text || raw.markdown, 600)
    if (!text) return null
    return { type: 'callout', tone: ALLOWED_TONES.has(raw.tone) ? raw.tone : 'tip', title: clip(raw.title, 80), text }
  }
  if (type === 'code') {
    const code = blockText(raw.code, 1200)
    if (!code) return null
    return { type: 'code', language: codeLanguageOf(raw.language, ctx), code, caption: clip(raw.caption, 140) }
  }
  if (type === 'visual') return normalizeVisual(raw, ctx)
  if (type === 'check') return normalizeCheck(raw, ctx)
  if (type === 'error') {
    const message = blockText(raw.message || raw.error, 600)
    if (!message) return null
    return {
      type: 'error',
      kind: raw.kind === 'compile' ? 'compile' : 'runtime',
      message,
      explain: clip(raw.explain || raw.explanation, 320),
    }
  }
  return null
}

function checkFromPractice(lesson) {
  const practice = Array.isArray(lesson?.practice) ? lesson.practice : []
  for (const item of practice) {
    if (!item || item.type !== 'mcq' || !Array.isArray(item.options) || item.options.length < 2) continue
    const options = item.options.map(option => clip(option, 160)).filter(Boolean).slice(0, 5)
    if (options.length < 2) continue
    let answer = options.findIndex(option => option === clip(item.answer, 160))
    if (answer < 0 && Number.isInteger(Number(item.answer)) && Number(item.answer) >= 0 && Number(item.answer) < options.length) answer = Number(item.answer)
    if (answer < 0) answer = 0
    return {
      type: 'check', question: clip(item.prompt || '试试这一题', 300), options, answer,
      explain: clip(item.explain || item.answer || '', 240), source: 'practice',
    }
  }
  return null
}


function moduleFor(ctx = {}) {
  const lesson = ctx.lesson || {}
  const modules = Array.isArray(ctx.course?.modules) ? ctx.course.modules : []
  return modules.find(module => (module.lessonIds || []).includes(lesson.id)) || modules.find(module => {
    const title = clip(lesson.title, 100)
    return (module.lessonIds || []).some(id => clip((ctx.state?.lessons || []).find(item => item.id === id)?.title, 100) === title)
  }) || null
}

/**
 * The first thing every lesson must answer: why does this exist, where will I
 * use it, and what will I be able to do? When the model omits it, build a
 * useful version from the learner's project/goal instead of leaving a gap.
 */
export function whyFor(ctx = {}, raw = {}) {
  const lesson = ctx.lesson || {}
  const course = ctx.course || {}
  const student = ctx.student || {}
  const profile = student.profile || {}
  const module = moduleFor(ctx)
  const project = clip(module?.project, 240) || clip((course.modules || []).find(item => item.project)?.project, 240)
  const interests = clip(profile.interests, 200)
  const goal = clip(student.goal || profile.background, 200) || clip(course.goal, 200)
  const rawWhy = raw && typeof raw === 'object' ? raw : {}
  const derived = deriveWhy({ lesson, course, student, module, project, interests, goal })
  return {
    background: clip(rawWhy.background || rawWhy.why, 520) || derived.background,
    use: clip(rawWhy.use || rawWhy.usage, 420) || derived.use,
    outcome: clip(rawWhy.outcome || rawWhy.result, 320) || derived.outcome,
  }
}

function plainFor(ctx = {}) {
  const lesson = ctx.lesson || {}
  const course = ctx.course || {}
  const student = ctx.student || {}
  const profile = student.profile || {}
  const module = moduleFor(ctx)
  const project = clip(module?.project, 240) || clip((course.modules || []).find(item => item.project)?.project, 240)
  const interests = clip(profile.interests, 200)
  const goal = clip(student.goal || profile.background, 200) || clip(course.goal, 200)
  return deriveWhy({ lesson, course, student, module, project, interests, goal }).plain || ''
}

function defaultInteractive(ctx) {
  if (ctx.subjectId === 'math') {
    return {
      type: 'visual', kind: 'function', title: '动手试试：拖动 x，看 y 怎么变',
      expression: 'x*x', xMin: -5, xMax: 5, x0: 1,
      description: '先拖动滑块猜一猜 y 的变化，再回到上面的讲解。',
    }
  }
  if (ctx.subjectId === 'programming') {
    const language = codeLanguageOf('', ctx)
    const lineOne = language === 'python' ? 'x = 2' : language === 'cpp' ? 'int x = 2;' : 'int x = 2;'
    const lineTwo = language === 'python' ? 'print(x * x)' : language === 'cpp' ? 'std::cout << x * x;' : 'printf("%d", x * x);'
    return {
      type: 'visual', kind: 'trace', title: '动手看看：变量是怎么一步步变的',
      code: lineOne + '\n' + lineTwo, language,
      steps: [
        { line: 1, vars: { x: '2' }, note: '先把 2 放进变量 x。' },
        { line: 2, vars: { x: '2' }, note: '计算 x * x，得到 4 并输出。' },
      ],
    }
  }
  return null
}

/** Validate one model-authored scene and force the interactive/source requirements. */
export function normalizeScene(raw, ctx = {}) {
  if (!raw || typeof raw !== 'object') throw new Error('课程场景为空')
  const lesson = ctx.lesson || {}
  const blocks = []
  for (const rawBlock of Array.isArray(raw.blocks) ? raw.blocks : []) {
    const block = normalizeBlock(rawBlock, ctx)
    if (block) blocks.push(block)
    if (blocks.length >= MAX_BLOCKS) break
  }
  const hasInteractive = blocks.some(block => block.type === 'check' || (block.type === 'visual' && ['function', 'trace', 'dialogue', 'compare'].includes(block.kind)))
  if (!hasInteractive) {
    const check = checkFromPractice(lesson)
    const fallback = check || defaultInteractive(ctx)
    if (fallback) blocks.push(fallback)
  }
  if (!blocks.some(block => block.type === 'text')) {
    const lead = clip(lesson.goal || raw.lead || '', 500)
    if (lead) blocks.unshift({ type: 'text', markdown: '**这一课要解决什么？** ' + lead })
  }
  const sources = Array.isArray(ctx.sources) ? ctx.sources : []
  if (sources.length) {
    blocks.push({
      type: 'sources',
      items: sources.slice(0, 4).map(source => ({ title: clip(source.title, 140), url: clip(source.url, 400), note: clip(source.summary, 220) })),
    })
  }
  const takeaways = (Array.isArray(raw.takeaways) ? raw.takeaways : []).map(item => clip(item, 220)).filter(Boolean).slice(0, 5)
  const fallbackTakeaways = (Array.isArray(lesson.keyPoints) ? lesson.keyPoints : []).map(item => clip(item, 220)).filter(Boolean).slice(0, 4)
  return {
    title: clip(raw.title, 120) || clip(lesson.title, 120) || '本课微课',
    lead: clip(raw.lead, 500) || clip(lesson.goal, 500) || '我们从一个小例子开始，把这一课拆开看。',
    why: whyFor(ctx, raw.why || {}),
    blocks: blocks.slice(0, MAX_BLOCKS + 1),
    takeaways: takeaways.length ? takeaways : fallbackTakeaways,
    next: clip(raw.next, 220),
    generatedAt: new Date().toISOString(),
  }
}

/** Deterministic scene used when no model is available or the model output is unusable. */
export function fallbackScene(ctx = {}) {
  const lesson = ctx.lesson || {}
  const blocks = []
  const extras = topicExtrasFor(lesson)
  const points = Array.isArray(lesson.keyPoints) ? lesson.keyPoints.filter(Boolean).slice(0, 5) : []
  const plain = plainFor(ctx)
  if (plain && !extras.blocks.length) blocks.push({ type: 'text', markdown: '**先用人话讲**：' + plain })
  if (extras.blocks.length) {
    blocks.push(...extras.blocks)
  } else {
    const concepts = Array.isArray(lesson.concepts) ? lesson.concepts.slice(0, 4) : []
    for (const concept of concepts) {
      const summary = clip(concept.summary, 700)
      if (!summary) continue
      blocks.push({ type: 'text', markdown: '**' + clip(concept.name, 80) + '**\n' + summary })
      if (concept.example) blocks.push({ type: 'callout', tone: 'key', title: '例子', text: blockText(concept.example, 400) })
    }
    if (points.length) blocks.push({ type: 'callout', tone: 'tip', title: '本课要点', text: points.map(point => '• ' + clip(point, 220)).join('\n') })
  }
  const check = checkFromPractice(lesson)
  if (check) blocks.push(check)
  else if (defaultInteractive(ctx)) blocks.push(defaultInteractive(ctx))
  if (!blocks.length) {
    const goal = clip(lesson.goal, 600)
    blocks.push({ type: 'text', markdown: goal || '打开本课教材，先看看这一课的目标和知识点。' })
  }
  const sources = Array.isArray(ctx.sources) ? ctx.sources : []
  if (sources.length) blocks.push({ type: 'sources', items: sources.slice(0, 4).map(source => ({ title: clip(source.title, 140), url: clip(source.url, 400), note: clip(source.summary, 220) })) })
  return {
    title: humanTitleFor(lesson) || clip(lesson.title, 120) || '本课微课',
    lead: '先别急着背术语。这一课我们先把“为什么需要它、你能拿它做什么”说清楚，再看具体例子。',
    why: whyFor(ctx),
    blocks,
    takeaways: points.slice(0, 4),
    next: '',
    generatedAt: new Date().toISOString(),
  }
}

export function scenePrompt(ctx = {}) {
  const lesson = ctx.lesson || {}
  const course = ctx.course || {}
  const student = ctx.student || {}
  const profile = student.profile || {}
  const subjectId = ctx.subjectId || course.subjectId || lesson.subjectId || 'english'
  const subject = SUBJECT_LABEL[subjectId] || subjectId
  const modules = (Array.isArray(course.modules) ? course.modules : []).map((module, index) => ({
    index: index + 1,
    title: clip(module.title, 100),
    goal: clip(module.goal, 200),
    project: clip(module.project, 240),
    lessons: (module.lessonIds || []).map(id => {
      const item = (ctx.state?.lessons || []).find(entry => entry.id === id)
      return item ? clip(item.title, 100) : id
    }),
  }))
  const courseLessons = Array.isArray(course.lessonIds) ? course.lessonIds : []
  const position = courseLessons.indexOf(lesson.id) + 1
  const module = modules.find(entry => entry.lessons.some(title => title === clip(lesson.title, 100))) || null
  const concepts = (Array.isArray(lesson.concepts) ? lesson.concepts : []).slice(0, 5).map(concept => ({
    name: clip(concept.name, 80), summary: clip(concept.summary, 240), example: clip(concept.example, 200),
  }))
  const practice = (Array.isArray(lesson.practice) ? lesson.practice : []).slice(0, 3).map(item => ({
    type: item.type, prompt: clip(item.prompt, 240), options: Array.isArray(item.options) ? item.options.slice(0, 4) : undefined,
  }))
  const sources = (Array.isArray(ctx.sources) ? ctx.sources : []).slice(0, 4).map((source, index) => ({
    index: index + 1, title: clip(source.title, 140), url: source.url, summary: clip(source.summary, 420),
  }))
  return [
    '请为这位学习者现场设计一节互动微课。',
    '',
    '【学生画像】',
    '姓名：' + (clip(student.name, 40) || '这位学习者'),
    '身份/阶段：' + (clip(profile.role, 160) || clip(student.grade, 80) || '未填写'),
    '兴趣与想做的项目：' + (clip(profile.interests, 240) || '未填写；请用中性、实用的场景'),
    '学习目标：' + (clip(student.goal || profile.goal, 240) || '未填写'),
    '偏好的学习方式：' + (Array.isArray(profile.learningStyles) && profile.learningStyles.length ? profile.learningStyles.join('、') : '未填写'),
    '',
    '【课程与大纲】',
    '课程：' + (clip(course.title, 120) || '本课程') + '（' + subject + '，' + clip(lesson.levelLabel || '', 40) + '）',
    '课程目标/学生背景：' + (clip(course.goal, 260) || '未填写'),
    '课程诊断：' + (clip(course.summary || course.aiOutline?.diagnosis, 300) || '无'),
    '本课位置：第 ' + (position || 1) + ' / ' + (courseLessons.length || 1) + ' 节' + (module ? '，所属模块「' + module.title + '」' : ''),
    '所属模块项目：' + (module?.project ? clip(module.project, 260) : '未提供；请结合学生兴趣设计一个可动手的小任务'),
    '大纲模块：' + JSON.stringify(modules).slice(0, 1800),
    '',
    '【本课】',
    '标题：' + clip(lesson.title, 120),
    '目标：' + clip(lesson.goal, 300),
    '知识点：' + JSON.stringify(concepts),
    '本课要点：' + JSON.stringify((Array.isArray(lesson.keyPoints) ? lesson.keyPoints : []).slice(0, 5).map(point => clip(point, 200))),
    '原教材练习：' + JSON.stringify(practice),
    '',
    '【网络参考资料】',
    sources.length
      ? sources.map(source => '[' + source.index + '] ' + source.title + ' — ' + source.url + '\n' + source.summary).join('\n')
      : '没有网络资料。请只依据大纲和本课知识点，不要编造引用。',
    '',
    '【设计要求】',
    '- 这是“现场生成的互动微课”，不是复述原教材，也不是考试。像一对一导师一样：先接住学生的兴趣/项目，再建立直觉，再拆解，再动手。',
    '- **第一屏必须先回答“为什么学”**：为什么会有这个知识点、不学它会在哪踩坑、学完能用来做什么、在真实项目/学生想做的项目里用在哪。用学生听得懂的大白话，不要一上来抛定义或术语。这些内容写进 why 字段，正文也要自然呼应。',
    '- 每个术语第一次出现，必须立刻用一句人话解释（可以打比方）；宁可多解释一句，也不要让没基础的人看不懂。',
    '- 标题不要只写术语，尽量写成学生一眼能懂的问题或场景。例如把“双下划线名称改写”写成“为什么类里的 __x 在类外读不到？”；把“指针与内存”写成“变量住在哪：为什么改一个值会影响另一个？”。',
    '- 不要照抄原教材的“本课目标/知识点/本课要点”当正文，不要用教案口吻；用你自己的话、具体例子和生活/项目场景重讲。',
    '- 至少给 2 个具体例子或场景，其中至少 1 个来自学生的兴趣、项目或真实开发场景；说明“不学这个会怎样”。',
    '- 对抽象知识点（如名称改写、异常捕获、指针、线程、函数），先讲“它解决什么问题”，再讲“它是怎么做的”。',
    '- 如果是编程课：必须用真实、可运行的代码把前因后果演一遍。先给一段会踩坑的代码（code 块，语言正确），紧跟 error 块写真实报错（Python 是运行时错误，kind 填 runtime；C/C++ 编译错误填 compile），再用一个 text/callout 解释为什么报错，然后给修正后的 code 块和结果。代码必须完整到能照着敲，不要只给伪代码。',
    '- 不要堆定义和要点；正文要像在跟学生面对面讲，有起承转合：场景 → 问题 → 直觉 → 机制 → 例子 → 动手 → 带走。',
    '- 必须包含至少 1 个互动块：' + (subjectId === 'math'
      ? '优先用 visual.function，让学生拖动 x 实时看函数值/图像变化（例如 expression 用 x*x、2*x+1、x*x-2*x）。'
      : subjectId === 'programming'
        ? '优先用 visual.trace 展示变量/循环一步步变化，或 check 让学生先猜输出；代码要能对应本课语言。'
        : '优先用 visual.dialogue 展示真实对话（带中文翻译），或 check 做一个小判断。'),
    '- 至少 2 个不同内容块；正文用短段落；给一个真实、具体的例子，再给一个“轮到你试试”。',
    '- 可以引用上面的网络资料，但只能使用给定 URL；资料与知识点冲突时以本课知识点为准。',
    '- 不要出考试题；check 只是“试一试”，语气友好，允许学生答错后再看解释。',
    '- 全部用中文讲解；英文例句、代码、数学式保持原样。不要使用 LaTeX。',
    '- 只输出一个 JSON 对象，不要 Markdown 围栏，不要额外解释。',
    '',
    '【JSON 结构】',
    '{',
    '  "title": "本课微课标题（可与课时标题不同，但要点明本课核心）",',
    '  "lead": "开场 1–2 句，接住学生兴趣，说明这一课在整个项目里的位置",',
    '  "why": { "background": "为什么会有这个知识点/不学它会在哪踩坑（2–3 句大白话）", "use": "在真实项目/学生项目里用在哪（1–2 句）", "outcome": "学完这一课能做什么（1 句）" },',
    '  "blocks": [',
    '    { "type": "text", "markdown": "短正文，支持 **粗体** 和短列表" },',
    '    { "type": "callout", "tone": "key|tip|warn", "title": "短标题", "text": "提醒/关键结论" },',
    '    { "type": "code", "language": "python|cpp|c|text", "code": "多行代码", "caption": "一句说明" },',
    '    { "type": "error", "kind": "runtime|compile", "message": "真实报错信息（原样）", "explain": "用一句人话说明为什么会出现这个错" },',
    '    { "type": "visual", "kind": "function", "title": "拖动 x 看变化", "expression": "x*x", "xMin": -5, "xMax": 5, "x0": 1, "description": "让学生观察什么" },',
    '    { "type": "visual", "kind": "trace", "title": "一步步看变量", "language": "python", "code": "x = 2\\nprint(x * x)", "steps": [{ "line": 1, "vars": { "x": "2" }, "note": "这一步做了什么" }] },',
    '    { "type": "visual", "kind": "dialogue", "title": "真实对话", "lines": [{ "speaker": "A", "text": "英文句子", "translation": "中文" }] },',
    '    { "type": "visual", "kind": "compare", "title": "对比", "items": [{ "label": "左边", "text": "说明" }, { "label": "右边", "text": "说明" }] },',
    '    { "type": "visual", "kind": "steps", "title": "步骤", "steps": ["第一步", "第二步"] },',
    '    { "type": "check", "question": "小问题", "options": ["选项 A", "选项 B", "选项 C"], "answer": 1, "explain": "为什么" }',
    '  ],',
    '  "takeaways": ["带走 2–4 条关键结论"],',
    '  "next": "一句预告或下一步行动，可留空"',
    '}',
  ].join('\n')
}

const SCENE_SYSTEM = [
  '你是「家里蹲大学」的互动课程设计师和一对一导师。你擅长把抽象概念讲成人话，并设计可动手的互动小实验。',
  '你只输出一个合法 JSON 对象；不要输出 Markdown 围栏、解释或多余文字。',
  '课程内容必须准确、围绕给定大纲和本课知识点；可以引用给定网络资料，但不能编造 URL 或事实。',
  '反对照本宣科和刷题考试：先建立直觉，再拆解，再动手。互动块不是装饰，要服务于本课核心概念。',
].join('\n')

function normalizeSources(raw) {
  if (!Array.isArray(raw)) return []
  const seen = new Set()
  const sources = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    let url = clip(item.url, 500)
    try { url = new URL(url).href } catch { continue }
    if (!/^https?:/i.test(url) || seen.has(url)) continue
    seen.add(url)
    sources.push({
      title: clip(item.title, 140) || url,
      url,
      summary: clip(item.summary || item.snippet || item.extract, 500),
    })
    if (sources.length >= 4) break
  }
  return sources
}

async function withTimeout(promise, ms) {
  let timer
  try {
    return await Promise.race([
      promise,
      new Promise(resolve => { timer = setTimeout(() => resolve(null), ms) }),
    ])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

/** Search a few public sources for this lesson; never let search break the page. */
export async function researchLesson(web, ctx = {}) {
  if (!web || typeof web.search !== 'function') return []
  const lesson = ctx.lesson || {}
  const subject = SUBJECT_LABEL[ctx.subjectId] || SUBJECT_LABEL[ctx.course?.subjectId] || '学习'
  const concepts = (Array.isArray(lesson.concepts) ? lesson.concepts : []).slice(0, 2).map(concept => clip(concept.name, 40))
  const query = [subject, '教程', clip(lesson.title, 80), ...concepts, '例子'].filter(Boolean).join(' ')
  const requests = [
    { query, maxResults: 5, llmProvider: 'deepseek-account' },
    { query, maxResults: 5 },
  ]
  for (const request of requests) {
    try {
      const result = await withTimeout(web.search(request), 6000)
      if (!result) continue
      const sources = normalizeSources(result.sources)
      if (sources.length) return sources
    } catch { /* try the other route */ }
  }
  return []
}

/**
 * @param {{store?: any, llm?: any, web?: any|(()=>any), log?: Function}} deps
 */
export function createTutorService({ store, llm, web, log = () => {} } = {}) {
  const cache = new Map()

  async function locate(lessonId, fallback = {}) {
    let state = null
    try {
      const record = await store?.readState?.()
      state = record?.state || null
    } catch { /* browser-provided fallback still works */ }
    const lesson = state?.lessons?.find(item => item.id === lessonId) || fallback.lesson || null
    if (!lesson) return null
    const course = state?.courses?.find(item => item.id === lesson.courseId) || fallback.course || null
    const student = state?.students?.find(item => item.id === lesson.studentId) || fallback.student || null
    return { lesson, course, student, state }
  }

  async function context(lessonId, fallback = {}) {
    const located = await locate(lessonId, fallback)
    if (!located) return null
    const subjectId = located.course?.subjectId || located.lesson.subjectId || 'english'
    return { ...located, subjectId }
  }

  async function scene(input = {}) {
    const ctx = await context(input.lessonId, input)
    if (!ctx) throw new Error('找不到这节课，可能已经被删除')
    const key = [ctx.lesson.id, ctx.lesson.title, ctx.course?.id || '', ctx.student?.id || ''].join('::')
    const cached = cache.get(key)
    if (!input.force && cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.value

    const webService = typeof web === 'function' ? web() : web
    const sources = await researchLesson(webService, ctx)
    const sceneCtx = { ...ctx, sources }
    let sceneData = null
    let generatedBy = 'fallback'
    let warning = ''
    if (llm && typeof llm.available === 'function' && llm.available()) {
      try {
        const { data } = await completeJson(
          llm,
          { system: SCENE_SYSTEM, prompt: scenePrompt(sceneCtx), maxTokens: 4200, temperature: 0.7, timeoutMs: 120000 },
          raw => normalizeScene(raw, sceneCtx),
        )
        sceneData = data
        generatedBy = 'ai'
      } catch (error) {
        warning = 'AI 微课生成失败，先显示本课教材：' + (error instanceof Error ? error.message : String(error))
        log(warning)
      }
    } else {
      warning = '当前 DSH 环境没有可用的模型服务；先显示本课教材和练习。'
    }
    if (!sceneData) sceneData = fallbackScene(sceneCtx)
    const value = {
      ok: true,
      scene: sceneData,
      sources,
      generatedBy,
      warning,
      model: llm && typeof llm.target === 'function' ? llm.target() : null,
      fetchedAt: new Date().toISOString(),
    }
    cache.set(key, { at: Date.now(), value })
    return value
  }

  return { scene, context, locate, clearCache: () => cache.clear() }
}

export const testing = { normalizeScene, fallbackScene, normalizeBlock, researchLesson, scenePrompt, SCENE_SYSTEM }
