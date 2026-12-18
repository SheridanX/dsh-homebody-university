import test from 'node:test'
import assert from 'node:assert/strict'
import { canResumeAssessment, sameTrackList } from '../src/client/sessionMatch.js'
import { itemPrompt, profileBlock } from '../src/host/prompts.js'

test('track list comparison is ordered and exact', () => {
  assert.equal(sameTrackList(['python'], ['python']), true)
  assert.equal(sameTrackList(['python'], ['cpp']), false)
  assert.equal(sameTrackList(['daily', 'travel'], ['daily', 'travel']), true)
  assert.equal(sameTrackList(['daily', 'travel'], ['travel', 'daily']), false)
  assert.equal(sameTrackList(undefined, []), true)
  assert.equal(sameTrackList([], ['cpp']), false)
})

test('an unfinished C++ session is not resumed for a Python course', () => {
  const session = { id: 'asm_1', subject: 'programming', status: 'active', tracks: ['cpp'], starter: false, student: { id: 's1' } }
  const options = { subjectId: 'programming', trackIds: ['python'], starter: false, studentId: 's1' }
  assert.equal(canResumeAssessment(session, options), false, 'C++ session must not hijack a Python assessment')
  assert.equal(canResumeAssessment({ ...session, tracks: ['python'] }, options), true, 'same course resumes')
  assert.equal(canResumeAssessment({ ...session, tracks: ['python'] }, { ...options, starter: true }), false, 'different beginner choice starts fresh')
  assert.equal(canResumeAssessment({ ...session, tracks: ['python'], status: 'outline' }, options), false, 'finished sessions never resume')
  assert.equal(canResumeAssessment({ ...session, tracks: ['python'] }, { ...options, studentId: 's2' }), false, 'another student never resumes')
  assert.equal(canResumeAssessment({ ...session, tracks: ['python'] }, { ...options, subjectId: 'math' }), false, 'another subject never resumes')
})

test('programming prompts name the chosen language', () => {
  const makeSession = (tracks) => ({
    subject: 'programming', tracks, level: 1, goal: '', student: { name: 'x' },
    skills: [{ id: 'syntax', label: '基础语法与函数' }],
    topics: [{ id: 'syntax', label: '基础语法与函数' }],
    rubric: { levels: [{ id: '入门', name: '入门', can: ['写简单程序'], cannot: ['类'] }] },
    items: [], transcript: [], coverage: { syntax: 0 },
  })
  const python = itemPrompt(makeSession(['python']), 'syntax', '入门')
  const cpp = itemPrompt(makeSession(['cpp']), 'syntax', '入门')
  const c = itemPrompt(makeSession(['c']), 'syntax', '入门')
  assert.match(python, /代码语言：Python/)
  assert.match(cpp, /代码语言：C\+\+/)
  assert.match(c, /代码语言：C 语言/)
  assert.doesNotMatch(python, /C\+\+/, 'a Python prompt must not mention C++')
  assert.match(profileBlock(makeSession(['python'])), /代码语言：Python/)
})
