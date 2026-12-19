import test from 'node:test'
import assert from 'node:assert/strict'
import { createAssessmentService, ensureFoundation, itemTargetCefr, publicItem, publicSession, testing as assessmentTesting } from '../src/host/assessment.js'
import { extractJsonObject, completeJson } from '../src/host/llm.js'
import { gradePrompt, outlinePrompt } from '../src/host/prompts.js'
import { createCourseFromOutline } from '../src/engine.js'

const COACH_REPLY = '好的，我们先聊聊。**Where did you go last weekend?**'

function itemPayload() {
  return {
    title: '短读：周末计划',
    instructions: '读短文，回答问题。',
    passage: 'Last weekend I visited a small town near the coast and stayed for two nights.',
    audioScript: null,
    minutes: 5,
    questions: [
      { id: 'x1', prompt: 'How long did the writer stay?', kind: 'choice', options: ['One night', 'Two nights', 'Three nights', 'A week'], answerKey: 'Two nights', explain: '原文 for two nights', points: 10 },
      { id: 'x2', prompt: '用一句话概括这段文字。', kind: 'write', answerKey: 'The writer visited a coastal town for a weekend.', explain: '概括主旨', points: 20 },
    ],
  }
}

function gradePayload() {
  return {
    itemScore: 85,
    questions: [
      { questionId: 'q1', correct: true, score: 100, comment: '定位准确。' },
      { questionId: 'q2', correct: true, score: 70, comment: '概括基本到位，注意时态。' },
    ],
    comment: '整体理解不错。',
    level: 'B1+',
    action: 'harder',
  }
}

function appealPayload() {
  return {
    itemScore: 100,
    questions: [
      { questionId: 'q1', correct: true, score: 100, comment: '复核：定位正确。' },
      { questionId: 'q2', correct: true, score: 100, comment: '复核：cout 在循环外只输出一次，6 正确；136 是“输出在循环内”的误解。' },
    ],
    comment: '复核后改判：本题全对。',
    level: 'B1',
    action: 'harder',
  }
}

function verdictPayload() {
  return {
    overall: 'B1',
    summary: '理解能力稳定在 B1，口语需要更多输出练习。',
    dimensions: [
      { skill: 'reading', cefr: 'B1+', confidence: 0.7, evidence: '阅读题基本全对。' },
      { skill: 'speaking', cefr: 'A2', confidence: 0.4, evidence: '回答较短，句子结构简单。' },
    ],
    strengths: ['阅读理解稳定'],
    gaps: ['口语输出句子偏短'],
    recommendedTracks: ['daily', 'workplace'],
    studyAdvice: ['每天用英语复述一段 3 分钟的内容。'],
  }
}

function outlinePayload() {
  return {
    title: 'B1 → B2 · 12 周表达力计划',
    diagnosis: '阅读已到 B1+，短板在口语输出和复杂句。',
    principles: ['先说后改', '每周复述三次'],
    weeklyRhythm: '每周 3 次，每次 40 分钟。',
    modules: [
      {
        title: '模块一：把观点说完整',
        goal: '能用 5 句话表达一个观点',
        weeks: 3,
        lessons: [
          {
            title: '第 1 课：用 because / although 连接观点',
            focus: '原因与让步',
            outcome: '能就一个话题说 5 句连贯的话',
            concepts: [
              { name: 'because 从句', summary: 'because 引导原因状语从句，后面接完整句子。', example: 'I stayed home because it was raining.' },
              { name: 'although 从句', summary: 'although 引导让步状语从句，不能与 but 连用。', example: 'Although it was raining, I went out.' },
            ],
            practice: [
              { kind: 'choice', prompt: 'I stayed home ___ it was raining.', options: ['because', 'but', 'so', 'although'], answer: 'because', explain: '后面是原因。' },
              { kind: 'short', prompt: '用 although 写一句话。', answer: 'Although I was tired, I finished my homework.', explain: '注意不能再用 but。' },
            ],
          },
        ],
      },
    ],
  }
}

function fakeLlm() {
  const calls = []
  return {
    calls,
    available: () => true,
    target: () => ({ provider: 'test', model: 'test-model' }),
    async *streamText(input) {
      calls.push({ kind: 'stream', input })
      const text = COACH_REPLY
      for (const chunk of text.match(/.{1,7}/gs) || []) yield chunk
    },
    async completeText(input) {
      calls.push({ kind: 'complete', input })
      const prompt = String(input.prompt || '') + String(input.system || '')
      if (prompt.includes('复核老师')) return JSON.stringify(appealPayload())
      if (prompt.includes('本次任务：')) return JSON.stringify(itemPayload())
      if (prompt.includes('逐题评分')) return JSON.stringify(gradePayload())
      if (prompt.includes('终审官')) return JSON.stringify(verdictPayload())
      if (prompt.includes('课程设计师')) return JSON.stringify(outlinePayload())
      throw new Error('unexpected prompt')
    },
  }
}

function fakeStore() {
  const saved = new Map()
  return {
    saved,
    async saveAssessment(session) { saved.set(session.id, structuredClone(session)) },
    async readAssessment(id) { return saved.has(id) ? structuredClone(saved.get(id)) : null },
  }
}

test('extractJsonObject tolerates fences and prose', () => {
  assert.deepEqual(extractJsonObject('好的：\n```json\n{"a":1}\n```'), { a: 1 })
  assert.deepEqual(extractJsonObject('{"a":{"b":"}"}} 后面还有话'), { a: { b: '}' } })
  assert.throws(() => extractJsonObject('没有 json'))
})

test('completeJson retries once on a broken reply', async () => {
  let attempt = 0
  const llm = {
    async completeText() {
      attempt += 1
      return attempt === 1 ? '抱歉，我无法输出 JSON' : '{"ok":true}'
    },
  }
  const result = await completeJson(llm, { prompt: 'x' }, data => data)
  assert.deepEqual(result.data, { ok: true })
  assert.equal(attempt, 2)
})

test('assessment flow: coach turn, item, grading, verdict, outline', async () => {
  const store = fakeStore()
  const llm = fakeLlm()
  const service = createAssessmentService({ store, llm })

  const session = await service.createSession({ subject: 'english', tracks: ['daily'], goal: '敢开口', level: 1, student: { name: '林晓' } })
  assert.equal(session.status, 'active')
  assert.equal(session.dimensions.length, 6)
  assert.equal(session.cefr, 'A2')

  const deltas = []
  const afterGreeting = await service.coachTurn(session.id, '', { onDelta: text => deltas.push(text) })
  assert.ok(deltas.length > 1)
  assert.equal(deltas.join(''), COACH_REPLY)
  assert.equal(afterGreeting.transcript.length, 1)
  assert.equal(afterGreeting.transcript[0].role, 'coach')

  const afterAnswer = await service.coachTurn(session.id, 'I went hiking with my friends.', {})
  assert.equal(afterAnswer.transcript.length, 3)
  assert.equal(afterAnswer.transcript[1].role, 'learner')
  assert.equal(afterAnswer.turns, 1)
  assert.equal(afterAnswer.phase, 'chat')

  // The calibration chat ends after CHAT_TURNS_TO_TEST learner replies.
  await service.coachTurn(session.id, 'I usually read at night.', {})
  const wrapped = await service.coachTurn(session.id, 'Last weekend I cooked with my family.', {})
  assert.equal(wrapped.turns, 3)
  assert.equal(wrapped.phase, 'test', 'the third reply wraps up and opens the test stage')

  const forceTest = await service.startTest(session.id)
  assert.equal(forceTest.phase, 'test')

  const { item } = await service.nextItem(session.id)
  assert.equal(item.skill, 'listening', 'daily track starts with listening')
  assert.equal(item.questions.length, 2)
  assert.deepEqual(item.questions.map(question => question.id), ['q1', 'q2'])
  assert.equal(item.questions[0].kind, 'choice')
  assert.equal(item.questions[1].kind, 'write')
  assert.equal(item.questions[1].minWords, 40)

  const graded = await service.gradeItem(session.id, item.id, { q1: 'Two nights', q2: 'The writer visited a coastal town.' })
  assert.equal(graded.result.itemScore, 85)
  assert.equal(graded.result.nextCefr, 'B1', 'a harder action raises the next target')
  assert.equal(graded.result.questions[0].correctAnswer, 'Two nights')
  assert.equal(graded.result.questions[0].correctOption, 'B')
  assert.equal(graded.session.itemsCompleted, 1)
  assert.equal(graded.session.pendingItemId, null)
  assert.equal(graded.session.coverage.listening, 0.5)
  assert.equal(graded.session.level, 2, 'a high score raises the hypothesis')
  const dimension = graded.session.dimensions.find(entry => entry.skill === 'listening')
  assert.equal(dimension.level, 'B1')

  await assert.rejects(() => service.verdict(session.id), /至少完成 3 道题/)

  for (let index = 0; index < 2; index += 1) {
    const next = await service.nextItem(session.id)
    await service.gradeItem(session.id, next.item.id, { q1: 'Two nights', q2: 'summary sentence' })
  }

  const verdict = await service.verdict(session.id)
  assert.equal(verdict.overall, 'B1')
  assert.equal(verdict.engineLevel, 2)
  assert.equal(verdict.dimensions.length, 6)
  assert.ok(verdict.dimensions.every(entry => entry.skill && entry.level))

  const outline = await service.outline(session.id)
  assert.equal(outline.modules.length, 1)
  assert.equal(outline.modules[0].lessons[0].concepts.length, 2)
  assert.equal(outline.modules[0].lessons[0].practice[0].kind, 'choice')

  const loaded = await service.getSession(session.id)
  assert.equal(loaded.status, 'outline')
  assert.equal(loaded.verdict.overall, 'B1')
})


test('assessment prompts frame discovery, allow “I don’t know”, and keep module projects', async () => {
  const service = createAssessmentService({ store: fakeStore(), llm: fakeLlm() })
  const session = await service.createSession({
    subject: 'programming', tracks: ['python'], goal: '做一个小游戏',
    background: '在职后端，想用 Python 做小工具', level: 1, student: { name: 'Jay' },
  })
  const grade = gradePrompt(session, {
    cefr: 'A2', skill: 'syntax', title: '变量',
    questions: [{ id: 'q1', prompt: 'x 的值？', kind: 'choice', options: ['1', '2'], answerKey: '1' }],
  }, { q1: "I don't know" })
  assert.match(grade, /I don't know/)
  assert.match(grade, /还没接触/)
  const outline = outlinePrompt(session, { overall: '入门', summary: '基础可用', dimensions: [], gaps: [], strengths: [], studyAdvice: [] })
  assert.match(outline, /"project"/)
  assert.match(outline, /项目/)
  const built = createCourseFromOutline({
    subjectId: 'programming', level: 1, trackIds: ['python'], studentId: 's1', goal: '做一个小游戏',
    outline: {
      title: 'Python 小工具', diagnosis: '基础可用',
      modules: [{
        title: '从脚本到小工具', goal: '写出第一个小工具', project: '做一个命令行待办工具', weeks: 2,
        lessons: [{
          title: '读写文件', focus: '读写', outcome: '保存待办',
          concepts: [{ name: 'open', summary: '打开文件', example: 'open("todo.txt", "w")' }],
          practice: [{ kind: 'short', prompt: '把待办写进文件', answer: 'open', explain: '用 open' }],
        }],
      }],
    },
  })
  assert.equal(built.course.modules[0].project, '做一个命令行待办工具')
  assert.equal(built.course.aiOutline.modules[0].project, '做一个命令行待办工具')
  assert.equal(built.lessons.length, 1)
})

test('assessment rejects a second answer for the same item', async () => {
  const service = createAssessmentService({ store: fakeStore(), llm: fakeLlm() })
  const session = await service.createSession({ tracks: [] })
  await assert.rejects(() => service.startTest(session.id), /先和教练聊一两句/)
  await service.coachTurn(session.id, 'Hello there.', {})
  assert.equal((await service.startTest(session.id)).phase, 'test')
  const { item } = await service.nextItem(session.id)
  await service.gradeItem(session.id, item.id, {})
  const again = await service.gradeItem(session.id, item.id, {})
  assert.equal(again.session.itemsCompleted, 1)
})

test('normalizers reject unusable model output', () => {
  assert.throws(() => assessmentTesting.normalizeItem({ questions: [] }, 'reading', { id: 'english', skills: [{ id: 'reading' }] }), /没有给出可用的题目/)
  assert.throws(() => assessmentTesting.normalizeOutline({ modules: [] }), /没有给出可用的课程模块/)
  const item = assessmentTesting.normalizeItem({ questions: [{ prompt: 'Q', options: ['a', 'b'], answerKey: 'a' }] }, 'grammar', { id: 'english', skills: [{ id: 'grammar' }] })
  assert.equal(item.questions[0].kind, 'choice')
  assert.equal(item.cefr, undefined)
})

test('client projections never leak answer keys', () => {
  const item = {
    id: 'itm_1',
    questions: [
      { id: 'q1', prompt: 'Pick one', kind: 'choice', options: ['a', 'b'], answerKey: 'b', explain: 'because' },
    ],
    result: null,
  }
  const safe = publicItem(item)
  assert.equal(safe.questions[0].answerKey, undefined)
  assert.equal(item.questions[0].answerKey, 'b', 'the stored item keeps its key')
  const session = publicSession({ id: 'asm_1', items: [item], transcript: [] })
  assert.equal(session.items[0].questions[0].answerKey, undefined)
  assert.equal(session.id, 'asm_1')
})

test('zero-beginner sessions stay at A0/A1 and start from letters', async () => {
  const service = createAssessmentService({ store: fakeStore(), llm: fakeLlm() })
  const session = await service.createSession({ subject: 'english', starter: true, tracks: [] })
  assert.equal(session.starter, true)
  assert.equal(session.level, 0)
  assert.equal(session.cefr, 'A0')
  assert.equal(itemTargetCefr(session, session.topics[0].id), 'A0')
  assert.equal(itemTargetCefr({ ...session, topics: [{ ...session.topics[0], level: 1, passed: 1 }] }, session.topics[0].id), 'A2')

  const { item } = await service.nextItem(session.id)
  assert.equal(item.cefr, 'A0')
  const graded = await service.gradeItem(session.id, item.id, { q1: 'Two nights' })
  assert.ok(graded.session.level <= 1, 'a starter cannot jump past A2 on one item')
  assert.match(graded.result.nextCefr, /A0|A1|A2/)

  const outline = ensureFoundation({ modules: [
    { title: '连读与弱读', goal: '', weeks: 2, lessons: [
      { title: '连读', focus: '连读', outcome: '', concepts: [{ name: '连读', summary: 'x' }], practice: [] },
    ] },
    { title: '日常表达', goal: '', weeks: 2, lessons: [
      { title: '打招呼', focus: '', outcome: '', concepts: [{ name: 'hello', summary: '你好' }], practice: [] },
    ] },
  ] }, true)
  assert.match(outline.modules[0].title, /发音与字母基础/)
  assert.equal(outline.modules.length, 2, 'the connected-speech module is dropped')
  const verdict = assessmentTesting.normalizeVerdict({ overall: 'A0', summary: '零基础起步' }, session)
  assert.equal(verdict.overall, 'A0')
  assert.equal(verdict.engineLevel, 0)
  assert.equal(verdict.starter, undefined, 'starter flag is attached by the service, not the normalizer')
})


test('a disputed item can be re-graded after an appeal', async () => {
  const service = createAssessmentService({ store: fakeStore(), llm: fakeLlm() })
  const session = await service.createSession({ tracks: [] })
  await service.coachTurn(session.id, 'hello', {})
  await service.coachTurn(session.id, 'hi', {})
  await service.coachTurn(session.id, 'yes', {})
  const { item } = await service.nextItem(session.id)
  const first = await service.gradeItem(session.id, item.id, { q1: 'Two nights', q2: 'x' })
  assert.equal(first.result.questions[1].correct, true, 'fake grade marks both correct')
  await assert.rejects(() => service.appealItem(session.id, item.id, '   '), /原因/)
  const appealed = await service.appealItem(session.id, item.id, 'cout 在循环外，只输出一次，所以是 6')
  const appealedItem = appealed.session.items.find(entry => entry.id === item.id)
  assert.equal(appealedItem.appeals, 1)
  assert.equal(appealed.result.questions[1].comment.includes('复核'), true)
  assert.equal(appealed.session.status, 'active')
  await service.appealItem(session.id, item.id, '再复核一次')
  await assert.rejects(() => service.appealItem(session.id, item.id, '第三次'), /两次/)
})

test('programming topics follow the learner background', async () => {
  const service = createAssessmentService({ store: fakeStore(), llm: fakeLlm() })
  const game = await service.createSession({ subject: 'programming', tracks: ['cpp'], background: '我在做游戏开发，平时用 Unreal 引擎写玩法' })
  const gameDomain = game.skills.find(skill => skill.id === 'domain')
  assert.ok(gameDomain, 'a domain topic is added')
  assert.match(gameDomain.label, /游戏/)
  const qt = await service.createSession({ subject: 'programming', tracks: ['cpp'], background: '在职员工，目前做 Qt 界面开发' })
  assert.match(qt.skills.find(skill => skill.id === 'domain').label, /Qt/)
  const generic = await service.createSession({ subject: 'programming', tracks: ['cpp'] })
  assert.equal(generic.skills.find(skill => skill.id === 'domain').label, '工程实践')
  assert.equal(game.skills.filter(skill => skill.id === 'domain').length, 1)
  assert.ok(game.skills.some(skill => skill.id === 'memory'), 'base C++ topics are kept')
})
