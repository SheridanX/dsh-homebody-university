/**
 * Decide whether a persisted assessment session may be resumed for the
 * parameters the plan wizard currently has.
 *
 * Matching the subject alone is not enough: a programming learner can switch
 * from C++ to Python between plan attempts, and resuming the old C++ session
 * would show C++ items for a Python course. The track list is the course
 * identity; the beginner choice and the student complete the match.
 */

export function sameTrackList(left, right) {
  const a = Array.isArray(left) ? left.map(String) : []
  const b = Array.isArray(right) ? right.map(String) : []
  if (a.length !== b.length) return false
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) return false
  }
  return true
}

/**
 * @param {{status?: string, subject?: string, tracks?: string[], starter?: boolean, student?: {id?: string}}} session
 * @param {{subjectId?: string, trackIds?: string[], starter?: boolean, studentId?: string|null}} options
 */
export function canResumeAssessment(session, options = {}) {
  if (!session || session.status !== 'active') return false
  const subjectId = options.subjectId || 'english'
  if ((session.subject || 'english') !== subjectId) return false
  if (!sameTrackList(session.tracks, options.trackIds)) return false
  if (Boolean(session.starter) !== (options.starter === true)) return false
  const studentId = options.studentId
  const sessionStudent = session.student && session.student.id
  if (studentId && sessionStudent && String(sessionStudent) !== String(studentId)) return false
  return true
}
