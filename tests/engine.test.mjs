import test from 'node:test'
import assert from 'node:assert/strict'
import { SUBJECTS } from '../src/data/index.js'
import { createBookCourse, createCourse, createCourseFromOutline, createDemoState, createStudent, deleteStudent, refreshCurriculumLessons, detectBookChapters, ENABLED_SUBJECTS, evaluatePlacement, getPlacementQuestions, outlineFor, recordAttempt, studentStats } from '../src/engine.js'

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

test('createCourseFromOutline builds a graded AI course with schedule and practice', () => {
  const outline = {
    title: 'B1 → B2 表达力计划',
    diagnosis: '口语输出偏短，复杂句不稳',
    principles: ['先说后改'],
    weeklyRhythm: '每周三次',
    modules: [
      {
        title: '模块一：把观点说完整',
        goal: '五句话表达观点',
        weeks: 3,
        lessons: [
          {
            title: '第 1 课：because 从句',
            focus: '原因从句',
            outcome: '能说清原因',
            concepts: [
              { name: 'because 从句', summary: 'because 引导原因状语从句。', example: 'I stayed home because it rained.' },
              { name: 'although 从句', summary: 'although 引导让步状语从句。', example: 'Although it rained, I went out.' },
            ],
            practice: [
              { kind: 'choice', prompt: 'I stayed home ___ it rained.', options: ['because', 'but', 'so', 'and'], answer: 'because', explain: '后接原因。' },
              { kind: 'short', prompt: '用 although 写一句。', answer: 'Although I was tired, I finished it.', explain: '不要再用 but。' },
            ],
          },
        ],
      },
    ],
  }
  const placement = { overall: 'B1', engineLevel: 2, studyAdvice: ['每天复述三分钟'], gaps: ['复杂句'] }
  const student = createStudent({ name: '测试学生' })
  const { course, lessons } = createCourseFromOutline({
    studentId: student.id,
    subjectId: 'english',
    level: 2,
    trackIds: ['daily'],
    goal: '敢开口',
    outline,
    placement,
    settings: { weekdays: [1, 3, 5], startDate: '2026-12-14', sessionMinutes: 40 },
  })
  assert.equal(course.source, 'ai')
  assert.equal(course.title, 'B1 → B2 表达力计划')
  assert.equal(course.level, 2)
  assert.equal(course.modules.length, 1)
  assert.equal(course.modules[0].lessonIds.length, 1)
  assert.equal(course.placement.overall, 'B1')
  assert.deepEqual(course.aiOutline.studyAdvice, ['每天复述三分钟'])
  assert.equal(lessons.length, 1)
  const lesson = lessons[0]
  assert.equal(lesson.courseId, course.id)
  assert.equal(lesson.status, 'available')
  assert.equal(lesson.durationMin, 40)
  assert.equal(lesson.scheduledDate, '2026-12-14')
  assert.equal(lesson.generatedBy, 'ai')
  assert.equal(lesson.concepts.length, 2)
  assert.equal(lesson.practice.length, 2)
  assert.equal(lesson.practice[0].type, 'mcq')
  assert.equal(lesson.practice[0].answer, 0, 'option text maps back to an index')
  assert.equal(lesson.practice[1].type, 'short')
  assert.ok(lesson.sections.some(section => section.heading === 'because 从句'))
  assert.ok(lesson.keyPoints.length === 2)
  const graded = recordAttempt({ attempts: [], events: [], courses: [course], lessons, students: [student], activeStudentId: student.id }, lesson.id, { [lesson.practice[0].id]: 0, [lesson.practice[1].id]: 'Although I was tired, I finished it.' }, 300)
  assert.ok(graded.result.score >= 60)
})

test('refreshCurriculumLessons repairs built-in lessons and leaves AI lessons alone', () => {
  const built = createCourse({ studentId: 's1', subjectId: 'english', level: 2, settings: { weekdays: [1, 3, 5], startDate: '2026-12-14' } })
  const state = { students: [], courses: [built.course], lessons: built.lessons, attempts: [], events: [] }
  const lesson = state.lessons.find(item => item.id === 'eng-speaking-1')
  assert.ok(lesson, 'a B1 course includes the speaking lesson')
  lesson.title = '说得更自然'
  lesson.concepts = [{ id: 'eng.linking', name: '连读与弱读', summary: '旧内容', example: '' }]
  lesson.sections = [{ heading: '连读与弱读', body: '旧内容', examples: [], tip: '' }]
  lesson.speaking = { prompt: '旧的长句练习', target: '旧', tips: [] }
  const aiLesson = { id: 'ai-l1', subjectId: 'english', generatedBy: 'ai', title: 'AI 课', concepts: [] }
  state.lessons.push(aiLesson)
  refreshCurriculumLessons(state)
  assert.equal(lesson.title, '把句子读成一块一块')
  assert.ok(lesson.concepts.some(concept => /连读/.test(concept.name)))
  assert.ok(!/旧内容/.test(lesson.sections[0].body))
  assert.match(lesson.speaking.prompt, /I want to go/)
  assert.equal(aiLesson.title, 'AI 课', 'AI lessons are not rewritten')
})


test('deleteStudent removes the student and every record scoped to them', () => {
  const state = createDemoState()
  const demo = state.students[0]
  const other = createStudent({ name: '另一个学生' })
  state.students.push(other)
  state.activeStudentId = demo.id
  const next = deleteStudent(state, demo.id)
  assert.equal(next.students.length, 1)
  assert.equal(next.students[0].id, other.id)
  assert.equal(next.activeStudentId, other.id)
  assert.equal(next.courses.filter(course => course.studentId === demo.id).length, 0)
  assert.equal(next.lessons.filter(lesson => lesson.studentId === demo.id).length, 0)
  assert.equal(next.attempts.filter(attempt => attempt.studentId === demo.id).length, 0)
  assert.equal(next.events.filter(event => event.studentId === demo.id).length, 0)
  const empty = deleteStudent({ ...next }, other.id)
  assert.equal(empty.students.length, 0)
  assert.equal(empty.activeStudentId, null)
})
