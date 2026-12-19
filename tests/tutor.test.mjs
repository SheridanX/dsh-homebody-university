import test from 'node:test'
import assert from 'node:assert/strict'
import { createTutorService, fallbackScene, normalizeScene, testing as tutorTesting } from '../src/host/tutor.js'

const lesson = {
  id: 'ai-l1', courseId: 'course_1', studentId: 'student_1', subjectId: 'math',
  title: '把函数当成机器', goal: '理解 f(x) 的输入输出', levelLabel: '基础',
  concepts: [{ id: 'c1', name: '函数', summary: '输入 x，按规则得到 y。', example: 'f(x)=x*x' }],
  keyPoints: ['同一个输入只有一个输出'],
  practice: [{ id: 'p1', type: 'mcq', prompt: 'f(3)=?', options: ['3', '6', '9'], answer: '9', explain: '3×3=9' }],
}
const course = {
  id: 'course_1', subjectId: 'math', title: '数学 · 函数入门', studentId: 'student_1', trackIds: [],
  summary: '从直觉理解函数', lessonIds: ['ai-l1'], modules: [{ title: '函数', goal: '会读会算', project: '做一个函数小计算器', weeks: 1, lessonIds: ['ai-l1'] }],
  aiOutline: { diagnosis: '需要建立直觉', principles: [], studyAdvice: [] },
}
const student = {
  id: 'student_1', name: 'Jay', grade: '自学', goal: '做一个小游戏',
  profile: { role: '后端在职', interests: '想做小游戏', learningStyles: ['动手做项目'], background: '会 C++ 想学数学' },
}
const store = { async readState() { return { state: { lessons: [lesson], courses: [course], students: [student] } } } }
const web = {
  async search() {
    return { sources: [{ title: '函数入门', url: 'https://example.com/functions', summary: '函数是输入到输出的映射。' }] }
  },
}
const aiRaw = {
  title: '函数机器', lead: '把函数想成一台机器。',
  blocks: [
    { type: 'text', markdown: '**直觉**：放进去一个 x，得到一个 y。' },
    { type: 'visual', kind: 'function', title: '拖动 x', expression: 'x*x', xMin: -5, xMax: 5, x0: 1, description: '看图像' },
    { type: 'check', question: 'f(3)=?', options: ['3', '6', '9'], answer: 2, explain: '3×3=9' },
  ],
  takeaways: ['函数是一种规则'],
}
function fakeLlm(available = true) {
  return {
    available: () => available,
    target: () => ({ provider: 'test', model: 'test-model' }),
    async completeText() { return JSON.stringify(aiRaw) },
  }
}

test('normalizeScene forces an interactive block and appends sources', () => {
  const scene = normalizeScene({
    title: 'x', lead: 'y',
    blocks: [{ type: 'text', markdown: '**hello**' }, { type: 'visual', kind: 'function', expression: 'x*x', xMin: -3, xMax: 3, x0: 1 }, { type: 'check', question: 'q', options: ['a', 'b'], answer: 1 }],
  }, { lesson, subjectId: 'math', sources: [{ title: '来源', url: 'https://example.com/a', summary: 's' }] })
  assert.ok(scene.blocks.some(block => block.type === 'check'))
  assert.ok(scene.blocks.some(block => block.type === 'visual' && block.kind === 'function'))
  assert.ok(scene.blocks.some(block => block.type === 'sources' && block.items[0].url === 'https://example.com/a'))
  assert.equal(scene.title, 'x')
  assert.equal(scene.lead, 'y')
  assert.ok(scene.why && scene.why.background && scene.why.use && scene.why.outcome, 'every scene answers why / where / what you can do')
})

test('normalizeScene adds a practice check when the model gives no interaction', () => {
  const scene = normalizeScene({ title: 'x', blocks: [{ type: 'text', markdown: '只有文字' }] }, { lesson, subjectId: 'math', sources: [] })
  const check = scene.blocks.find(block => block.type === 'check')
  assert.equal(check.answer, 2)
  assert.equal(check.options[2], '9')
})

test('fallbackScene builds readable blocks without a model', () => {
  const scene = fallbackScene({ lesson, course, student, subjectId: 'math', sources: [] })
  assert.equal(scene.title, lesson.title)
  assert.ok(scene.blocks.some(block => block.type === 'text'))
  assert.ok(scene.blocks.some(block => block.type === 'check'))
  assert.match(scene.why.use, /函数小计算器/)
})

test('scene prompt requires a human why/background and plain-language explanation', () => {
  const prompt = tutorTesting.scenePrompt({ lesson, course, student, subjectId: 'math', sources: [], state: { lessons: [lesson] } })
  assert.match(prompt, /为什么学/)
  assert.match(prompt, /"why"/)
  assert.match(prompt, /术语第一次出现/)
  assert.match(prompt, /不要照抄原教材/)
})

test('tutor service generates a scene with web sources and falls back on model failure', async () => {
  const service = createTutorService({ store, llm: fakeLlm(true), web })
  const generated = await service.scene({ lessonId: 'ai-l1' })
  assert.equal(generated.generatedBy, 'ai')
  assert.equal(generated.sources.length, 1)
  assert.ok(generated.scene.blocks.some(block => block.type === 'sources'))

  const fallback = createTutorService({ store, llm: fakeLlm(false), web })
  const result = await fallback.scene({ lessonId: 'ai-l1' })
  assert.equal(result.generatedBy, 'fallback')
  assert.ok(result.warning)
  assert.ok(result.scene.blocks.length > 0)
})

test('tutor normalizers reject broken interactive blocks', () => {
  assert.equal(tutorTesting.normalizeBlock({ type: 'visual', kind: 'function', expression: 'process.exit(1)' }, { subjectId: 'math' }), null)
  assert.equal(tutorTesting.normalizeBlock({ type: 'check', question: 'q', options: ['a', 'b'], answer: 9 }, { subjectId: 'math' }), null)
})
