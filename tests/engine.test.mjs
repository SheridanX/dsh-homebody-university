import test from 'node:test'
import assert from 'node:assert/strict'
import { SUBJECTS } from '../src/data/index.js'
import { createBookCourse, createCourse, createDemoState, detectBookChapters, ENABLED_SUBJECTS, evaluatePlacement, getPlacementQuestions, outlineFor, recordAttempt, studentStats } from '../src/engine.js'

test('curriculum has unique concept ids and every subject has placement questions', () => {
  const seen = new Set()
  for (const subject of SUBJECTS) {
    assert.ok(subject.placement.length >= 6, subject.id + ' placement')
    for (const module of subject.modules) {
      for (const lesson of module.lessons) {
        assert.ok(lesson.concepts.length >= 2, lesson.id + ' concepts')
        for (const concept of lesson.concepts) {
          assert.ok(!seen.has(concept.id), 'duplicate concept ' + concept.id)
          seen.add(concept.id)
        }
      }
    }
  }
  assert.ok(seen.size > 150)
})

test('English courses always include listening and speaking practice', () => {
  const built = createCourse({ studentId: 's1', subjectId: 'english', level: 2, settings: { weekdays: [1, 3, 5], startDate: '2026-12-10', sessionMinutes: 35 } })
  assert.equal(built.course.lessonIds.length, 12)
  assert.ok(built.lessons.some(lesson => lesson.listening))
  assert.ok(built.lessons.some(lesson => lesson.speaking))
  assert.ok(built.lessons.every(lesson => lesson.durationMin === 35))
  assert.equal(built.lessons[0].status, 'available')
  assert.equal(built.lessons[1].status, 'locked')
})

test('placement maps scores to levels and reports sections', () => {
  const questions = getPlacementQuestions('math', ['algebra'])
  const answers = {}
  questions.forEach((question, index) => { answers[question.id] = index < 2 ? question.answer : -1 })
  const result = evaluatePlacement('math', answers, questions)
  assert.equal(result.score, 50)
  assert.ok(result.sections.grammar >= 0)

  const english = getPlacementQuestions('english', ['workplace'])
  const englishAnswers = {}
  english.forEach(question => {
    if (question.type === 'note') return
    englishAnswers[question.id] = question.type === 'writing' ? 'I need to reschedule the meeting to Friday afternoon because something has come up. Could we meet at three instead? Sorry for the short notice.' : question.type === 'speaking' ? 4 : question.answer
  })
  const englishResult = evaluatePlacement('english', englishAnswers, english)
  assert.ok(englishResult.score > 60)
  for (const section of ['grammar', 'listening', 'reading', 'writing', 'speaking']) assert.ok(Number.isFinite(englishResult.sections[section]), section)
})

test('grading passes perfect answers and creates remediation after failure', () => {
  const state = createDemoState()
  const student = state.students[0]
  const course = state.courses.find(item => item.subjectId === 'math')
  const lesson = state.lessons.find(item => item.courseId === course.id && item.status === 'available')
  assert.ok(lesson)
  const perfect = {}
  for (const question of lesson.practice) {
    if (question.type === 'mcq') perfect[question.id] = question.answer
    else perfect[question.id] = question.answer
  }
  const passed = recordAttempt(state, lesson.id, perfect, 180)
  assert.equal(passed.result.passed, true)
  assert.equal(state.lessons.find(item => item.id === lesson.id).status, 'completed')
  const next = state.lessons.find(item => item.id === course.lessonIds[course.lessonIds.indexOf(lesson.id) + 1])
  assert.equal(next.status, 'available')

  const fresh = createDemoState()
  const target = fresh.lessons.find(item => item.status === 'available')
  const failure = recordAttempt(fresh, target.id, {}, 120)
  assert.equal(failure.result.passed, false)
  assert.ok(failure.remediation)
  assert.ok(failure.remediation.isRemedial)
  assert.equal(fresh.lessons.find(item => item.id === target.id).status, 'needs_review')

  const remedialAnswers = {}
  for (const question of failure.remediation.practice) remedialAnswers[question.id] = question.type === 'mcq' ? question.answer : question.answer
  const fixed = recordAttempt(fresh, failure.remediation.id, remedialAnswers, 240)
  assert.equal(fixed.result.passed, true)
  assert.equal(fresh.lessons.find(item => item.id === target.id).status, 'completed')
  assert.ok(studentStats(fresh, fresh.students[0].id).mastery > 0)
})

test('book courses split chapters and ask reading questions', () => {
  const text = Array.from({ length: 6 }, (_, index) => '第' + (index + 1) + '章 学习单元\n\n这是第' + (index + 1) + '章的内容。阅读让人看见更大的世界，也让表达更有依据。').join('\n\n')
  const chapters = detectBookChapters(text)
  assert.equal(chapters.length, 6)
  const built = createBookCourse({ studentId: 's1', subjectId: 'chinese', bookTitle: '一本书', text, chapters: chapters.map(chapter => ({ title: chapter.title, chars: chapter.text.length, excerpt: chapter.text.slice(0, 80) })), level: 1, settings: { weekdays: [1, 3, 5], startDate: '2026-12-10', sessionMinutes: 30 } })
  assert.equal(built.lessons.length, 6)
  assert.equal(built.lessons[0].practice.length, 3)
  assert.equal(built.lessons[0].practice[1].type, 'short')
})

test('only English, math, and programming are selectable and tracks shape the test', () => {
  assert.deepEqual(ENABLED_SUBJECTS.map(subject => subject.id), ['english', 'math', 'programming'])
  const c = getPlacementQuestions('programming', ['c'])
  const cpp = getPlacementQuestions('programming', ['cpp'])
  assert.notEqual(c[0].id, cpp[0].id)
  assert.ok(c.every(question => question.type === 'mcq' && question.options.length > 0))
  assert.ok(cpp.every(question => question.type === 'mcq' && question.options.length > 0))
  const course = createCourse({ studentId: 's1', subjectId: 'programming', trackIds: ['c'], level: 1, settings: { weekdays: [1, 3, 5], startDate: '2026-12-10' } })
  assert.match(course.course.title, /C/)
  assert.ok(course.course.modules.every(module => /C 语言|指针/.test(module.title)))
  const english = createCourse({ studentId: 's1', subjectId: 'english', trackIds: ['workplace'], level: 2, settings: { weekdays: [1, 3, 5], startDate: '2026-12-10' } })
  assert.match(english.course.title, /职场英语/)
  assert.ok(english.lessons.some(lesson => lesson.title.includes('写作') || lesson.listening || lesson.speaking))
})

test('outline honours the level and reports lesson counts', () => {
  const outline = outlineFor('math', 0)
  assert.ok(outline.length >= 3)
  assert.ok(outline.every(item => item.lessons.length >= 1))
})
