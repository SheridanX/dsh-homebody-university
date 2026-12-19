import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('../src/client/LessonView.jsx', import.meta.url), 'utf8')

test('LessonView passes codeSubject to QuizPanel and destructures it', () => {
  // Regression: 0.7.1 shipped QuizPanel using codeSubject without receiving it,
  // which crashed every lesson page with "codeSubject is not defined".
  assert.match(source, /function QuizPanel\(\{[^}]*\bcodeSubject\b[^}]*\}\)/)
  assert.match(source, /codeSubject:\s*subject\.id === 'programming'|codeSubject=\{subject\.id === 'programming'\}/)
})
