/**
 * Conversational, LLM-driven English placement assessment.
 *
 * One session lives on disk; every step (coach reply, item, grading, verdict,
 * outline) is a separate model call whose JSON is normalized here so the
 * browser half never has to trust raw model output.
 */

import { randomUUID } from 'node:crypto'
import { completeJson } from './llm.js'
import { domainTopicFor, levelsFor, topicsFor } from '../data/rubrics.js'
import {
  cefrOfLevel,
  engineLevelOfLabel,
  levelLabelOf,
  targetCefr,
  coachSystem,
  coachPrompt,
  gradePrompt,
  itemPrompt,
  outlinePrompt,
  appealPrompt,
  pickSkill,
  profileOf,
  skillLabelOf,
  skillsOf,
  verdictPrompt,
} from './prompts.js'

export const MAX_ITEMS = 8
export const MAX_TURNS = 12
export const MIN_ITEMS_TO_FINISH = 3
export const CHAT_TURNS_TO_TEST = 3

const KINDS = new Set(['choice', 'text', 'write'])

const FAILURE_COPY = {
  QUOTA: '模型额度已用完，请稍后重试或检查 DSH 的模型账号。',
  ACCOUNT_QUOTA: '账号额度已用完，请稍后重试或检查 DSH 的模型账号。',
  AUTH: '模型账号登录失效，请到 DSH 设置里重新登录模型账号。',
  ACCOUNT_SIGN_IN_REQUIRED: '还没有登录模型账号，请先在 DSH 设置里登录。',
  ACCOUNT_TOKEN_INVALID: '模型账号凭证失效，请重新登录。',
  MISSING_CREDENTIAL: '没有可用的模型凭证，请检查 DSH 的模型设置。',
  INVALID_CREDENTIAL: '模型凭证无效，请检查 DSH 的模型设置。',
  RATE_LIMIT: '模型调用太频繁，请稍等片刻再试。',
  TIMEOUT: '模型响应超时，请重试。',
  MAX_TOKENS: '模型这次输出太长被截断了，请重试。',
  EMPTY_RESPONSE: '模型没有返回内容，请重试。',
}

/** Turn provider/runtime failures into one actionable Chinese sentence. */
export function friendlyFailure(error, action) {
  const code = error && error.code
  if (error && error.name === 'LlmUnavailableError') return error.message
  if (code && FAILURE_COPY[code]) return FAILURE_COPY[code]
  if (code === 'ABORTED') return '这次生成被中断了，可以重试。'
  const prefix = action || 'AI 调用'
  return prefix + '没有成功，请重试。'
}

export class AssessmentError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.name = 'AssessmentError'
    this.status = status
  }
}

function str(value, max = 4000) {
  return typeof value === 'string' ? value.slice(0, max) : ''
}

function strArray(value, max = 8) {
  if (!Array.isArray(value)) return []
  return value.filter(item => typeof item === 'string' && item.trim()).map(item => item.slice(0, 400)).slice(0, max)
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value) || 0))
}

function now() {
  return new Date().toISOString()
}

function emptyCoverage(profile) {
  const coverage = {}
  for (const skill of profile.skills) coverage[skill.id] = 0
  return coverage
}

/* ------------------------------------------------------------------ */
/* Normalizers                                                         */
/* ------------------------------------------------------------------ */

function normalizeQuestions(raw) {
  const source = Array.isArray(raw) ? raw.slice(0, 5) : []
  const questions = []
  for (const [index, question] of source.entries()) {
    if (!question || typeof question !== 'object') continue
    let kind = KINDS.has(question.kind) ? question.kind : ''
    const options = strArray(question.options, 6)
    if (!kind) kind = options.length >= 2 ? 'choice' : 'text'
    if (kind === 'choice' && options.length < 2) kind = 'text'
    const prompt = str(question.prompt, 1200).trim()
    if (!prompt) continue
    questions.push({
      id: 'q' + (index + 1),
      prompt,
      kind,
      ...(kind === 'choice' ? { options } : {}),
      answerKey: str(question.answerKey, 1200),
      explain: str(question.explain, 600),
      points: Number(question.points) > 0 ? Math.min(40, Math.round(Number(question.points))) : (kind === 'write' ? 20 : 10),
      ...(kind === 'write' ? { minWords: clamp(question.minWords || 40, 10, 300) } : {}),
    })
  }
  if (!questions.length) throw new Error('模型没有给出可用的题目')
  return questions
}

function normalizeItem(raw, skill, profile) {
  if (!raw || typeof raw !== 'object') throw new Error('模型没有返回题目')
  const valid = profile.skills.map(item => item.id)
  const type = str(raw.type, 40).trim() || skill
  const questions = normalizeQuestions(raw.questions)
  return {
    type,
    skill: valid.includes(raw.skill) ? raw.skill : skill,
    cefr: str(raw.cefr, 20).trim() || undefined,
    title: str(raw.title, 120).trim() || skillLabelOf({ subject: profile.id }, skill) + '测评题',
    instructions: str(raw.instructions, 300).trim() || '按要求完成下面的题目。',
    passage: str(raw.passage, 4000) || null,
    audioScript: str(raw.audioScript, 4000) || null,
    minutes: clamp(raw.minutes || 5, 1, 20),
    questions,
  }
}

function normalizeGrade(raw, item) {
  if (!raw || typeof raw !== 'object') throw new Error('模型没有返回评分')
  const byId = new Map()
  if (Array.isArray(raw.questions)) {
    raw.questions.forEach((entry, index) => {
      if (!entry || typeof entry !== 'object') return
      const id = str(entry.questionId, 40) || item.questions[index]?.id
      if (!id) return
      byId.set(id, entry)
    })
  }
  let total = 0
  const questions = item.questions.map((question, index) => {
    const entry = byId.get(question.id) || (Array.isArray(raw.questions) ? raw.questions[index] : null) || {}
    const score = clamp(entry.score ?? (entry.correct ? 100 : 0), 0, 100)
    const correct = typeof entry.correct === 'boolean' ? entry.correct : score >= 60
    total += score
    const options = Array.isArray(question.options) ? question.options : []
    const optionIndex = options.findIndex(option => String(option).trim() === String(question.answerKey || '').trim())
    return {
      questionId: question.id,
      correct,
      score: Math.round(score),
      comment: str(entry.comment, 300).trim() || (correct ? '答对了。' : '答案不正确。'),
      ...(question.answerKey ? { correctAnswer: String(question.answerKey).slice(0, 600) } : {}),
      ...(optionIndex >= 0 ? { correctOption: String.fromCharCode(65 + optionIndex) } : {}),
    }
  })
  const average = Math.round(total / questions.length)
  const action = ['harder', 'steady', 'easier'].includes(raw.action)
    ? raw.action
    : average >= 80 ? 'harder' : average < 50 ? 'easier' : 'steady'
  return {
    itemScore: Math.round(clamp(raw.itemScore ?? average, 0, 100)),
    questions,
    comment: str(raw.comment, 600).trim(),
    level: str(raw.level, 20).trim() || '',
    action,
  }
}

function normalizeDimension(entry, fallbackSkill, profile) {
  const valid = profile.skills.map(item => item.id)
  const skill = valid.includes(entry && entry.skill) ? entry.skill : fallbackSkill
  return {
    skill,
    level: str(entry && (entry.level || entry.cefr), 20).trim() || '',
    confidence: clamp(entry && entry.confidence !== undefined ? entry.confidence : 0.4, 0, 1),
    evidence: str(entry && entry.evidence, 300).trim(),
  }
}

function normalizeVerdict(raw, session) {
  if (!raw || typeof raw !== 'object') throw new Error('模型没有返回测评结论')
  const profile = profileOf(session)
  const sessionSkills = (session.skills && session.skills.length) ? session.skills : profile.skills
  const labels = profile.levels
  const starterLabel = profile.scale === 'CEFR' ? 'A0' : '零基础'
  let overall = str(raw.overall, 20).trim()
  if (!labels.includes(overall) && overall !== starterLabel) overall = targetCefr(session)
  // A true beginner keeps the beginner label even when the model rounds up.
  if (session.starter && engineLevelOfLabel(session, overall) === 0) overall = starterLabel
  const seen = new Set()
  const dimensions = []
  if (Array.isArray(raw.dimensions)) {
    for (const entry of raw.dimensions) {
      if (!entry || typeof entry !== 'object') continue
      const normalized = normalizeDimension(entry, sessionSkills.find(skill => !seen.has(skill.id))?.id || sessionSkills[0].id, { ...profile, skills: sessionSkills })
      if (seen.has(normalized.skill)) continue
      seen.add(normalized.skill)
      dimensions.push(normalized)
    }
  }
  const fallbackLevel = session.starter ? starterLabel : levelLabelOf(session, session.level)
  for (const skill of sessionSkills) {
    if (seen.has(skill.id)) continue
    dimensions.push({ skill: skill.id, level: fallbackLevel, confidence: 0.2, evidence: '证据较少，按对话表现保守估计。' })
  }
  const recommendedTracks = strArray(raw.recommendedTracks, 4).filter(id => profile.trackNames[id])
  return {
    overall,
    engineLevel: engineLevelOfLabel(session, overall),
    summary: str(raw.summary, 1200).trim() || '测评完成。',
    dimensions: sessionSkills.map(skill => dimensions.find(item => item.skill === skill.id)),
    strengths: strArray(raw.strengths, 6),
    gaps: strArray(raw.gaps, 6),
    recommendedTracks: recommendedTracks.length ? recommendedTracks : (session.tracks || []),
    studyAdvice: strArray(raw.studyAdvice, 6),
    createdAt: now(),
  }
}

function normalizeOutline(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('模型没有返回课程大纲')
  const modules = []
  const rawModules = Array.isArray(raw.modules) ? raw.modules.slice(0, 5) : []
  for (const module of rawModules) {
    if (!module || typeof module !== 'object') continue
    const lessons = []
    for (const lesson of Array.isArray(module.lessons) ? module.lessons.slice(0, 5) : []) {
      if (!lesson || typeof lesson !== 'object') continue
      const concepts = []
      for (const concept of Array.isArray(lesson.concepts) ? lesson.concepts.slice(0, 4) : []) {
        if (!concept || typeof concept !== 'object') continue
        const name = str(concept.name, 120).trim()
        if (!name) continue
        concepts.push({
          name,
          summary: str(concept.summary, 800).trim(),
          example: str(concept.example, 400).trim(),
        })
      }
      if (!concepts.length) continue
      const practice = []
      for (const entry of Array.isArray(lesson.practice) ? lesson.practice.slice(0, 4) : []) {
        if (!entry || typeof entry !== 'object') continue
        const kind = entry.kind === 'choice' ? 'choice' : 'short'
        const prompt = str(entry.prompt, 1200).trim()
        if (!prompt) continue
        const options = strArray(entry.options, 6)
        practice.push({
          kind: kind === 'choice' && options.length >= 2 ? 'choice' : 'short',
          prompt,
          ...(kind === 'choice' && options.length >= 2 ? { options } : {}),
          answer: str(entry.answer, 800).trim(),
          explain: str(entry.explain, 600).trim(),
        })
      }
      lessons.push({
        title: str(lesson.title, 160).trim() || concepts[0].name,
        focus: str(lesson.focus, 300).trim(),
        outcome: str(lesson.outcome, 300).trim(),
        concepts,
        practice,
      })
    }
    if (!lessons.length) continue
    modules.push({
      title: str(module.title, 160).trim() || '学习模块',
      goal: str(module.goal, 400).trim(),
      weeks: clamp(module.weeks || 3, 1, 12),
      lessons,
    })
  }
  if (!modules.length) throw new Error('模型没有给出可用的课程模块')
  return {
    title: str(raw.title, 160).trim() || 'AI 定制学习计划',
    diagnosis: str(raw.diagnosis, 800).trim(),
    principles: strArray(raw.principles, 6),
    weeklyRhythm: str(raw.weeklyRhythm, 600).trim(),
    modules,
  }
}

/* ------------------------------------------------------------------ */
/* Client projections                                                  */
/* ------------------------------------------------------------------ */

/** Remove grading keys before an item leaves the Host; the browser must not see answers. */
export function publicItem(item) {
  if (!item || typeof item !== 'object') return item
  return {
    ...item,
    questions: (item.questions || []).map(question => {
      const { answerKey, ...rest } = question
      return rest
    }),
  }
}

/** Client-safe session: no answer keys, no grader-only fields. */
export function publicSession(session) {
  if (!session || typeof session !== 'object') return session
  return {
    ...session,
    // Sessions created before the staged flow have no phase; anyone with items
    // already belongs in the test stage.
    phase: session.phase || ((session.items || []).length || session.itemsCompleted ? 'test' : 'chat'),
    items: (session.items || []).map(publicItem),
  }
}

/** Level label for one topic (starter A0 until its first pass). */
export function topicLevelLabel(session, topic) {
  if (!topic) return targetCefr(session)
  const profile = profileOf(session)
  if (profile.scale === 'CEFR') {
    if (session.starter && (topic.passed || 0) === 0 && (topic.level || 0) === 0) return 'A0'
    return ['A1', 'A2', 'B1', 'B2', 'C1'][Math.max(0, Math.min(4, topic.level || 0))]
  }
  return profile.levels[Math.max(0, Math.min(profile.levels.length - 1, topic.level || 0))]
}

/** Level label of the next item, using its topic when the session tracks topics. */
export function itemTargetCefr(session, topicId) {
  const topic = (session && session.topics || []).find(entry => entry.id === topicId)
  if (topic) return topicLevelLabel(session, topic)
  return targetCefr(session)
}

/** Pick the next topic: untested first, then ladder a passed topic. */
export function pickTopic(session) {
  const topics = (session && session.topics) || []
  if (!topics.length) return { id: 'general', label: '综合' }
  const profile = profileOf(session)
  const previous = (session.items || []).slice(-1)[0]
  const background = String((session && session.background) || '')
  const affinity = new Set()
  for (const track of (session.tracks || [])) for (const topic of profile.trackAffinity[track] || []) affinity.add(topic)
  const scored = topics.filter(topic => topic.attempts < 2).map(topic => ({
    topic,
    score: topic.attempts * 20
      + (previous && previous.skill === topic.id ? 12 : 0)
      + (topic.level > 0 ? -6 : 0)
      + (affinity.has(topic.id) ? -3 : 0)
      + (topic.id === 'domain' && background ? -4 : 0),
  }))
  scored.sort((a, b) => a.score - b.score)
  return scored.length ? scored[0].topic : topics[0]
}

const FOUNDATION_MODULES = {
  english: {
    title: '发音与字母基础（从零开始）',
    goal: '认识 26 个字母，分清元音和辅音，拼出第一组单词',
    weeks: 2,
    lessons: [
      {
        title: '第 1 课：字母、元音与辅音',
        focus: '先认识字母，再知道 a/e/i/o/u 是元音字母',
        outcome: '能读出 26 个字母，并说出 5 个元音字母',
        concepts: [
          { name: '26 个字母', summary: '英语用 26 个字母拼写单词，先认字母名，再学它在单词里的发音。', example: 'A, B, C … Z' },
          { name: '元音与辅音', summary: 'a/e/i/o/u 的发音是元音，其他多是辅音；不用背符号，先听出区别。', example: 'cat 里 a 是元音，c、t 是辅音。' },
        ],
        practice: [
          { kind: 'choice', prompt: '下面哪个是元音字母？', options: ['b', 'e', 'k', 't'], answer: 'e', explain: 'a/e/i/o/u 是元音字母。' },
          { kind: 'short', prompt: '写出 5 个元音字母。', answer: 'a e i o u', explain: '元音字母是 a、e、i、o、u。' },
        ],
      },
      {
        title: '第 2 课：拼出第一组单词',
        focus: '把字母音连起来读 c-a-t',
        outcome: '能拼读 cat、map、sun',
        concepts: [
          { name: '拼读', summary: '辅音 + 元音 + 辅音可以拼出最简单的单词：c-a-t → cat。', example: 'c-a-t → cat' },
          { name: '音节', summary: '单词里有几个元音发音，通常就有几个音节。', example: 'cat 一个音节，water 两个音节。' },
        ],
        practice: [
          { kind: 'choice', prompt: 'c-a-t 拼出来是哪个词？', options: ['cat', 'cut', 'map', 'sun'], answer: 'cat', explain: 'c+a+t = cat。' },
          { kind: 'short', prompt: '拼读并写出：m-a-p。', answer: 'map', explain: 'm+a+p = map。' },
        ],
      },
      {
        title: '第 3 课：说出第一句话',
        focus: 'I am … / This is … / I like …',
        outcome: '能说出 3–5 个词的完整句子',
        concepts: [
          { name: '主语 + 动词', summary: '英语句子至少要有主语和动词；I am … 就是最短的完整句子。', example: 'I am a student.' },
          { name: '一次只说一句', summary: '先把一句说清楚，不追求长句，也不要求连读。', example: 'I like coffee.' },
        ],
        practice: [
          { kind: 'choice', prompt: '哪一句是完整的英语句子？', options: ['I am a student.', 'Am student.', 'I student a.', 'Student I am'], answer: 'I am a student.', explain: '完整句子需要主语和动词。' },
          { kind: 'short', prompt: '用 I am … 写一句关于自己的话。', answer: 'I am a student.', explain: '例如 I am a student. / I am happy.' },
        ],
      },
    ],
  },
  math: {
    title: '数与运算基础（从零开始）',
    goal: '会数数、比较大小、20 以内加减和乘法表',
    weeks: 2,
    lessons: [
      {
        title: '第 1 课：数数与比较大小',
        focus: '看到数字能读出来，知道哪个多哪个少',
        outcome: '能比较 20 以内的两个数，并做 10 以内加减',
        concepts: [
          { name: '数数', summary: '从 0 数到 20，知道数字的大小顺序；数得越多，数量越大。', example: '3 个苹果比 2 个苹果多。' },
          { name: '10 以内加减', summary: '加法是把两堆合起来，减法是从一堆里拿走；可以用手指或实物帮忙。', example: '3 + 2 = 5；5 − 2 = 3。' },
        ],
        practice: [
          { kind: 'choice', prompt: '3 + 2 等于几？', options: ['4', '5', '6', '7'], answer: '5', explain: '3 和 2 合起来是 5。' },
          { kind: 'short', prompt: '5 − 2 = ?', answer: '3', explain: '从 5 里拿走 2 个，还剩 3 个。' },
        ],
      },
      {
        title: '第 2 课：乘法表与分组',
        focus: '乘法就是同样的数加几次',
        outcome: '能背 1–5 的乘法表并算一步乘法',
        concepts: [
          { name: '乘法是重复加法', summary: '3 × 4 就是 4 个 3 相加；记住乘法表能算得更快。', example: '3 × 4 = 3 + 3 + 3 + 3 = 12。' },
          { name: '分组', summary: '把东西平均分组时用除法；分不完剩下的就是余数。', example: '12 个苹果分给 3 人，每人 4 个。' },
        ],
        practice: [
          { kind: 'choice', prompt: '3 × 4 等于几？', options: ['7', '12', '10', '14'], answer: '12', explain: '3 个 4 相加是 12。' },
          { kind: 'short', prompt: '2 × 5 = ?', answer: '10', explain: '2 个 5 是 10。' },
        ],
      },
      {
        title: '第 3 课：用算式解决一件事',
        focus: '把一句话变成一道算式',
        outcome: '能解一步加减应用题',
        concepts: [
          { name: '读题找数字', summary: '先找出题目里的数字和问题，再判断用加法还是减法。', example: '有 5 个苹果，吃了 2 个，还剩几个？5 − 2 = 3。' },
          { name: '写答案带单位', summary: '做完算式，把答案写成一句完整的话，带上单位。', example: '还剩 3 个苹果。' },
        ],
        practice: [
          { kind: 'choice', prompt: '有 6 个包子，吃了 2 个，还剩几个？', options: ['3', '4', '5', '8'], answer: '4', explain: '6 − 2 = 4。' },
          { kind: 'short', prompt: '有 4 个苹果，又买了 3 个，一共有几个？', answer: '7', explain: '4 + 3 = 7。' },
        ],
      },
    ],
  },
  programming: {
    title: '第一段代码（从零开始）',
    goal: '知道程序是什么，用 print 输出，用变量存数据',
    weeks: 2,
    lessons: [
      {
        title: '第 1 课：让电脑输出一句话',
        focus: 'print("hi") 就是让电脑说话',
        outcome: '能写出第一行 print 代码并说出输出',
        concepts: [
          { name: '程序是什么', summary: '程序就是给电脑的一串指令，电脑从上到下按顺序执行。', example: 'print("hi") 会让屏幕显示 hi。' },
          { name: 'print 输出', summary: 'print 把括号里的内容显示出来；文字要加引号，数字不用。', example: 'print("hello") / print(3)' },
        ],
        practice: [
          { kind: 'choice', prompt: 'print("hi") 会输出什么？', options: ['hi', '"hi"', 'print', '什么都没有'], answer: 'hi', explain: 'print 会显示括号里的内容，不显示引号。' },
          { kind: 'short', prompt: '写一行代码，输出你的名字。', answer: 'print("小明")', explain: '例如 print("小明")。' },
        ],
      },
      {
        title: '第 2 课：给数据起名字（变量）',
        focus: '变量就是装数据的盒子',
        outcome: '能赋值并说出变量的值',
        concepts: [
          { name: '变量', summary: '变量是一个名字，用来存一个值；赋值用等号，右边先算，再放进左边。', example: 'x = 3；y = x + 1，y 是 4。' },
          { name: '数据有类型', summary: '数字和文字是不同的类型：3 是数字，"3" 是文字。', example: '3 + 1 = 4；"3" + "1" = "31"。' },
        ],
        practice: [
          { kind: 'choice', prompt: 'x = 3 之后，x 是几？', options: ['0', '3', 'x', '错误'], answer: '3', explain: '等号把 3 放进变量 x。' },
          { kind: 'short', prompt: '写两行代码：x = 5，然后输出 x。', answer: 'x = 5\nprint(x)', explain: '先赋值，再 print(x)。' },
        ],
      },
      {
        title: '第 3 课：让程序按顺序做事',
        focus: '代码从上到下执行',
        outcome: '能预测三行代码的输出顺序',
        concepts: [
          { name: '顺序执行', summary: '没有分支和循环时，代码一行一行从上往下执行。', example: 'print("a")\nprint("b") 输出 a 然后 b。' },
          { name: '先存再算', summary: '后面的代码可以使用前面变量里的值。', example: 'x = 2\ny = x * 3\nprint(y) → 6' },
        ],
        practice: [
          { kind: 'choice', prompt: 'print("a") 后接 print("b")，输出是什么？', options: ['a 然后 b', 'b 然后 a', 'ab 一行', '错误'], answer: 'a 然后 b', explain: '代码从上到下执行。' },
          { kind: 'short', prompt: 'x = 2；y = x * 3；print(y) 输出什么？', answer: '6', explain: '先算 2 × 3 = 6。' },
        ],
      },
    ],
  },
}

const FOUNDATION_META = {
  english: { re: /字母|音标|发音|元音|辅音|拼读/, forbidden: /连读|弱读|吞音|语调/ },
  math: { re: /数与运算|数数|加减|乘法表/, forbidden: /方程|函数|几何证明|负指数|二次根式/ },
  programming: { re: /第一段代码|print|程序是什么/, forbidden: /指针|数组|复杂度|框架|面向对象/ },
}

/**
 * Guarantee that a zero-beginner outline starts from the subject's foundation
 * even when the model ignores the prompt.
 */
export function ensureFoundation(outline, starter, subject = 'english') {
  if (!starter || !outline || !Array.isArray(outline.modules)) return outline
  const meta = FOUNDATION_META[subject] || FOUNDATION_META.english
  const cleaned = outline.modules
    .map(module => ({
      ...module,
      lessons: (module.lessons || []).filter(lesson => !meta.forbidden.test(
        [lesson.title, lesson.focus, ...(lesson.concepts || []).map(concept => concept.name)].filter(Boolean).join(' '),
      )),
    }))
    .filter(module => module.lessons.length)
  const hasFoundation = cleaned.some(module => meta.re.test(module.title))
  const foundation = structuredClone(FOUNDATION_MODULES[subject] || FOUNDATION_MODULES.english)
  return { ...outline, modules: hasFoundation ? cleaned : [foundation, ...cleaned] }
}

/* ------------------------------------------------------------------ */
/* Service                                                             */
/* ------------------------------------------------------------------ */

export function createAssessmentService({ store, llm, log = () => {} }) {
  function assertActive(session) {
    if (!session) throw new AssessmentError('测评会话不存在或已过期，请重新开始', 404)
    if (session.status === 'verdict' || session.status === 'outline') {
      throw new AssessmentError('这个测评已经结束，请重新开始一次新的测评')
    }
  }

  function recordCoach(session, text) {
    const clean = String(text || '').trim()
    if (!clean) return
    session.transcript.push({ role: 'coach', text: clean, at: now() })
    session.transcript = session.transcript.slice(-40)
  }

  async function save(session) {
    session.updatedAt = now()
    await store.saveAssessment(session)
    return session
  }

  async function createSession(input = {}) {
    const profile = profileOf({ subject: str(input.subject) || 'english' })
    const tracks = strArray(input.tracks, 4).filter(id => profile.trackNames[id])
    const starter = input.starter === true
    const maxLevel = profile.levels.length - 1
    const startLevel = starter ? 0 : clamp(input.level === undefined ? 1 : input.level, 0, maxLevel)
    const topics = topicsFor(profile.id, tracks).slice()
    const domain = domainTopicFor(profile.id, str(input.background, 600))
    if (domain) topics.push(domain)
    const levelText = (level, passed) => {
      if (profile.scale === 'CEFR') {
        if (starter && level === 0 && !passed) return 'A0'
        return ['A1', 'A2', 'B1', 'B2', 'C1'][Math.max(0, Math.min(4, level))]
      }
      return profile.levels[Math.max(0, Math.min(profile.levels.length - 1, level))]
    }
    const student = input.student && typeof input.student === 'object' ? input.student : {}
    const session = {
      id: 'asm_' + randomUUID().replace(/-/g, '').slice(0, 12),
      subject: profile.id,
      subjectName: profile.name,
      scale: profile.scale,
      levels: profile.levels.slice(),
      skills: topics.map(topic => ({ id: topic.id, label: topic.label })),
      rubric: { levels: levelsFor(profile.id), topics },
      topics: topics.map(topic => ({
        id: topic.id,
        label: topic.label,
        hint: topic.hint || '',
        level: startLevel,
        levelLabel: levelText(startLevel, 0),
        attempts: 0,
        passed: 0,
      })),
      tracks,
      goal: str(input.goal, 400),
      background: str(input.background, 600),
      student: {
        id: str(student.id, 80),
        name: str(student.name, 80),
        grade: str(student.grade, 40),
      },
      starter,
      level: startLevel,
      startLevel,
      levelLabel: levelText(startLevel, 0),
      cefr: levelText(startLevel, 0),
      dimensions: topics.map(topic => ({ skill: topic.id, label: topic.label, level: levelText(startLevel, 0), confidence: 0, evidence: '' })),
      phase: 'chat',
      transcript: [],
      items: [],
      pendingItemId: null,
      turns: 0,
      itemsCompleted: 0,
      status: 'active',
      coverage: Object.fromEntries(topics.map(topic => [topic.id, 0])),
      createdAt: now(),
      updatedAt: now(),
    }
    await save(session)
    return session
  }

  async function getSession(id) {
    const session = await store.readAssessment(id)
    if (!session) throw new AssessmentError('测评会话不存在或已过期，请重新开始', 404)
    if (!session.phase) {
      session.phase = (session.items || []).length || session.itemsCompleted ? 'test' : 'chat'
    }
    return session
  }

  async function coachTurn(id, text, { onDelta, signal } = {}) {
    const session = await getSession(id)
    assertActive(session)
    if (session.turns >= MAX_TURNS) throw new AssessmentError('对话轮数已达上限，请直接生成测评报告')
    const learnerText = str(text, 2000).trim()
    if (learnerText) {
      session.transcript.push({ role: 'learner', text: learnerText, at: now() })
      session.turns += 1
    }
    // The chat phase is a short calibration: the reply after the last allowed
    // turn wraps up, and the session moves on to the test phase.
    const wrapUp = session.phase === 'chat' && session.turns >= CHAT_TURNS_TO_TEST
    let reply = ''
    try {
      for await (const delta of llm.streamText({
        system: coachSystem(session),
        prompt: coachPrompt(session, learnerText, { wrapUp }),
        maxTokens: 700,
        temperature: 0.75,
        signal,
        timeoutMs: 90_000,
      })) {
        reply += delta
        if (typeof onDelta === 'function') onDelta(delta)
      }
    } catch (error) {
      log('[assessment] coach failed:', error)
      throw new AssessmentError('AI 教练暂时没有回复。' + friendlyFailure(error, '回复'), 502)
    }
    if (!reply.trim()) throw new AssessmentError('AI 教练没有返回内容，请重试', 502)
    recordCoach(session, reply)
    if (wrapUp) session.phase = 'test'
    await save(session)
    return session
  }

  /** Move from the calibration chat to the test stage. */
  async function startTest(id) {
    const session = await getSession(id)
    assertActive(session)
    if (session.phase !== 'test') {
      if (session.turns < 1) throw new AssessmentError('先和教练聊一两句，再开始做题')
      session.phase = 'test'
      await save(session)
    }
    return session
  }

  async function nextItem(id, { signal } = {}) {
    const session = await getSession(id)
    assertActive(session)
    if (session.pendingItemId) {
      const existing = session.items.find(item => item.id === session.pendingItemId)
      if (existing) return { item: existing, session }
    }
    if (session.itemsCompleted >= MAX_ITEMS) throw new AssessmentError('本次测评的题目已经够了，请生成测评报告')
    const topic = pickTopic(session)
    const skill = topic.id
    const cefr = itemTargetCefr(session, skill)
    let raw
    const request = (compact) => completeJson(llm, {
      prompt: itemPrompt(session, skill, cefr) + (compact
        ? '\n\n上一次输出被截断了。这次必须更短：材料不超过 110 词或 2 行代码，3 个小题，解析每条不超过 30 字，不要省略 JSON 结构。'
        : ''),
      maxTokens: 4000,
      temperature: 0.55,
      timeoutMs: 120_000,
    }, parsed => normalizeItem(parsed, skill, profileOf(session)))
    try {
      raw = (await request(false)).data
    } catch (error) {
      if (error && error.code === 'MAX_TOKENS') {
        try {
          raw = (await request(true)).data
        } catch (retryError) {
          log('[assessment] item failed:', retryError)
          throw new AssessmentError('AI 出题失败。' + friendlyFailure(retryError, '出题'), 502)
        }
      } else {
        log('[assessment] item failed:', error)
        throw new AssessmentError('AI 出题失败。' + friendlyFailure(error, '出题'), 502)
      }
    }
    const item = {
      ...raw,
      id: 'itm_' + randomUUID().replace(/-/g, '').slice(0, 8),
      cefr: raw.cefr || cefr,
      result: null,
      createdAt: now(),
    }
    session.items.push(item)
    session.pendingItemId = item.id
    await save(session)
    return { item, session }
  }

  async function gradeItem(id, itemId, answers, { signal } = {}) {
    const session = await getSession(id)
    assertActive(session)
    const item = session.items.find(entry => entry.id === itemId)
    if (!item) throw new AssessmentError('没有找到这道题，请刷新后重试', 404)
    if (item.result) return { result: item.result, session }
    const clean = {}
    for (const question of item.questions || []) {
      const value = answers && answers[question.id]
      clean[question.id] = typeof value === 'string' ? value.slice(0, 4000) : String(value ?? '').slice(0, 4000)
    }
    let result
    try {
      const graded = await completeJson(llm, {
        prompt: gradePrompt(session, item, clean),
        maxTokens: 2400,
        temperature: 0.2,
        timeoutMs: 120_000,
      }, parsed => normalizeGrade(parsed, item))
      result = graded.data
    } catch (error) {
      log('[assessment] grading failed:', error)
      throw new AssessmentError('AI 评分失败。' + friendlyFailure(error, '评分'), 502)
    }
    item.result = result
    item.answers = clean
    item.gradedAt = now()
    session.pendingItemId = null
    session.itemsCompleted += 1
    recomputeSession(session)
    result.nextCefr = itemTargetCefr(session, item.skill)
    await save(session)
    return { result, session }
  }

  async function verdict(id, { signal } = {}) {
    const session = await getSession(id)
    if (session.verdict && session.status !== 'active') return session.verdict
    if (session.itemsCompleted < MIN_ITEMS_TO_FINISH) {
      throw new AssessmentError('至少完成 ' + MIN_ITEMS_TO_FINISH + ' 道题才能生成测评报告')
    }
    let result
    const request = (compact) => completeJson(llm, {
      prompt: verdictPrompt(session) + (compact
        ? '\n\n上一次输出被截断了。这次必须更精简：summary 不超过 120 字；每个 dimension 的 evidence 不超过 25 字；不要省略 JSON 结构。'
        : ''),
      maxTokens: 5000,
      temperature: 0.3,
      timeoutMs: 120_000,
    }, raw => normalizeVerdict(raw, session))
    try {
      result = (await request(false)).data
    } catch (error) {
      if (error && error.code === 'MAX_TOKENS') {
        try {
          result = (await request(true)).data
        } catch (retryError) {
          log('[assessment] verdict failed:', retryError)
          throw new AssessmentError('AI 生成测评报告失败。' + friendlyFailure(retryError, '生成报告'), 502)
        }
      } else {
        log('[assessment] verdict failed:', error)
        throw new AssessmentError('AI 生成测评报告失败。' + friendlyFailure(error, '生成报告'), 502)
      }
    }
    result.starter = Boolean(session.starter) || result.overall === 'A0' || result.overall === '零基础'
    session.verdict = result
    session.status = 'verdict'
    session.level = result.engineLevel
    session.levelLabel = result.overall
    session.cefr = result.overall
    await save(session)
    return result
  }

  async function outline(id, { signal } = {}) {
    const session = await getSession(id)
    if (session.outline) return session.outline
    if (!session.verdict) throw new AssessmentError('请先生成测评报告，再生成课程大纲')
    let result
    const request = async (compact) => completeJson(llm, {
      prompt: outlinePrompt(session, session.verdict) + (compact
        ? '\n\n上一次输出被截断了。这次必须更精简：只写 3 个模块、每模块 3 节课；每节课 summary 不超过 45 字；explain 不超过 15 字；不要省略 JSON 结构。'
        : ''),
      maxTokens: 7000,
      temperature: 0.5,
      timeoutMs: 240_000,
    }, normalizeOutline)
    try {
      result = (await request(false)).data
    } catch (error) {
      if (error && error.code === 'MAX_TOKENS') {
        try {
          result = (await request(true)).data
        } catch (retryError) {
          log('[assessment] outline failed:', retryError)
          throw new AssessmentError('AI 生成课程大纲失败。' + friendlyFailure(retryError, '生成大纲'), 502)
        }
      } else {
        log('[assessment] outline failed:', error)
        throw new AssessmentError('AI 生成课程大纲失败。' + friendlyFailure(error, '生成大纲'), 502)
      }
    }
    result.modules = ensureFoundation(result, Boolean(session.starter) || session.verdict.overall === 'A0' || session.verdict.overall === '零基础', session.subject).modules
    session.outline = result
    session.status = 'outline'
    await save(session)
    return result
  }

  /**
   * Rebuild per-topic levels, coverage, the overall level and the dimensions
   * from every graded item, so a re-graded item can raise or lower a topic.
   */
  function recomputeSession(session) {
    const profile = profileOf(session)
    const maxLevel = session.starter ? Math.min(1, profile.levels.length - 1) : profile.levels.length - 1
    const base = clamp(Number(session.startLevel) || 0, 0, maxLevel)
    const topics = session.topics || []
    for (const topic of topics) {
      topic.attempts = 0
      topic.passed = 0
      topic.level = base
    }
    for (const entry of session.items.filter(item => item.result)) {
      const topic = topics.find(entry2 => entry2.id === entry.skill)
      if (!topic) continue
      topic.attempts += 1
      const score = Number(entry.result.itemScore) || 0
      if (score >= 80) {
        topic.passed += 1
        topic.level = clamp(topic.level + 1, 0, maxLevel)
      } else if (score < 50) {
        topic.level = clamp(topic.level - 1, 0, maxLevel)
      }
      topic.levelLabel = topicLevelLabel(session, topic)
      entry.result.nextCefr = topic.levelLabel
    }
    for (const topic of topics) topic.levelLabel = topicLevelLabel(session, topic)
    const attempted = topics.filter(topic => topic.attempts)
    for (const topic of topics) session.coverage[topic.id] = Math.min(1, topic.attempts / 2)
    const overall = attempted.length
      ? Math.round(attempted.reduce((sum, topic) => sum + topic.level, 0) / attempted.length)
      : base
    session.level = overall
    session.cefr = profile.scale === 'CEFR'
      ? (session.starter && overall === 0 ? 'A0' : cefrOfLevel(overall))
      : profile.levels[overall]
    session.levelLabel = session.cefr
    session.dimensions = topics.map(topic => topic.attempts
      ? {
          skill: topic.id,
          label: topic.label,
          level: topic.levelLabel,
          confidence: Math.min(1, 0.3 + 0.35 * topic.attempts),
          evidence: '测了 ' + topic.attempts + ' 题，当前 ' + topic.levelLabel,
        }
      : { skill: topic.id, label: topic.label, level: '证据不足', confidence: 0, evidence: '' })
  }

  async function appealItem(id, itemId, note, { signal } = {}) {
    const session = await getSession(id)
    assertActive(session)
    const item = session.items.find(entry => entry.id === itemId)
    if (!item) throw new AssessmentError('没有找到这道题，请刷新后重试', 404)
    if (!item.result) throw new AssessmentError('这道题还没有评分，不能复核')
    if ((item.appeals || 0) >= 2) throw new AssessmentError('这道题已经复核过两次了')
    const noteText = str(note, 2000).trim()
    if (!noteText) throw new AssessmentError('请先写下你认为判错的原因')
    let result
    try {
      const parsed = await completeJson(llm, {
        prompt: appealPrompt(session, item, item.answers || {}, item.result, noteText),
        maxTokens: 2400,
        temperature: 0.1,
        timeoutMs: 120_000,
      }, raw => normalizeGrade(raw, item))
      result = parsed.data
    } catch (error) {
      log('[assessment] appeal failed:', error)
      throw new AssessmentError('复核没有成功。' + friendlyFailure(error, '复核'), 502)
    }
    item.result = result
    item.appeals = (item.appeals || 0) + 1
    item.appealNote = noteText
    item.appealedAt = now()
    recomputeSession(session)
    await save(session)
    return { result, session }
  }

  return { createSession, getSession, coachTurn, startTest, nextItem, gradeItem, appealItem, verdict, outline, normalizeItem, normalizeGrade, normalizeVerdict, normalizeOutline }
}

export const testing = { normalizeItem, normalizeGrade, normalizeVerdict, normalizeOutline, publicItem, publicSession, itemTargetCefr, ensureFoundation, MAX_ITEMS, MAX_TURNS, MIN_ITEMS_TO_FINISH, CHAT_TURNS_TO_TEST }
