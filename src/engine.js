/**
 * Pure learning engine. It owns curriculum assembly, scheduling, grading,
 * mastery updates, and the derived statistics the UI renders. No browser or
 * network API is used here, which keeps the rules testable in Node.
 */
import { SUBJECTS, ENABLED_SUBJECTS, SUBJECT_MAP } from './data/index.js'

export const APP_VERSION = 1
export const PASS_SCORE = 80
export const CONCEPT_PASS = 60

export function uid(prefix = 'id') {
  const random = Math.random().toString(36).slice(2, 9)
  return prefix + '_' + Date.now().toString(36) + random
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

export function round(value) {
  return Math.round(value)
}

export function average(values) {
  if (!values.length) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

export function dateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return year + '-' + month + '-' + day
}

export function parseDate(value) {
  if (value instanceof Date) return new Date(value.getFullYear(), value.getMonth(), value.getDate())
  const [year, month, day] = String(value || dateKey(new Date())).split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

export function addDays(value, amount) {
  const date = parseDate(value)
  date.setDate(date.getDate() + amount)
  return date
}

export function daysBetween(a, b) {
  const first = parseDate(a).getTime()
  const second = parseDate(b).getTime()
  return Math.round((second - first) / 86_400_000)
}

export function weekdayOf(value) {
  const day = parseDate(value).getDay()
  return day === 0 ? 7 : day
}

export function formatDateCN(value) {
  const date = parseDate(value)
  return (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日'
}

export function fullDateCN(value) {
  const date = parseDate(value)
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return date.getFullYear() + ' 年 ' + (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日 · ' + weekdays[date.getDay()]
}

export function getSubject(id) {
  return SUBJECT_MAP[id] || SUBJECTS[0]
}

export function levelFromScore(subjectId, score) {
  if (subjectId === 'english') {
    if (score < 25) return 0
    if (score < 45) return 1
    if (score < 65) return 2
    if (score < 83) return 3
    return 4
  }
  if (score < 35) return 0
  if (score < 55) return 1
  if (score < 75) return 2
  return 3
}

export function levelLabel(subjectId, index) {
  const levels = getSubject(subjectId).levels
  return levels[clamp(index, 0, levels.length - 1)]?.name || '入门'
}

function normalizePlacementQuestion(question) {
  const type = question.type || (Array.isArray(question.options) ? 'mcq' : 'note')
  return { ...question, type, section: question.section || 'grammar' }
}

export function getPlacementQuestions(subjectId, trackIds = []) {
  const subject = getSubject(subjectId)
  const questions = typeof subject.buildPlacement === 'function'
    ? subject.buildPlacement(trackIds)
    : (trackIds.length && subject.placementByTrack?.[trackIds[0]]) || subject.placement
  return questions.slice(0, 8).map(normalizePlacementQuestion)
}

function writingScore(question, value) {
  const answer = String(value ?? '').trim()
  if (!answer) return 0
  const words = answer.split(/\s+/).filter(Boolean).length
  const lengthScore = Math.min(1, words / Math.max(20, Number(question.minWords) || 40))
  const normalized = normalize(answer)
  const hits = (question.keywords || []).filter(keyword => normalized.includes(normalize(keyword))).length
  const keywordScore = question.keywords?.length ? hits / question.keywords.length : 0.6
  return Math.max(0, Math.min(1, lengthScore * 0.55 + keywordScore * 0.45))
}

export function evaluatePlacement(subjectId, answers, suppliedQuestions) {
  const questions = (suppliedQuestions || getPlacementQuestions(subjectId)).filter(question => question.type !== 'note')
  const buckets = new Map()
  let correct = 0
  for (const question of questions) {
    let ratio = 0
    if (question.type === 'writing') ratio = writingScore(question, answers[question.id])
    else if (question.type === 'speaking') {
      const rating = Number(answers[question.id])
      ratio = Number.isFinite(rating) && rating > 0 ? clamp((rating - 1) / 4, 0, 1) : 0
    } else {
      const isCorrect = Number(answers[question.id]) === Number(question.answer)
      ratio = isCorrect ? 1 : 0
      if (isCorrect) correct += 1
    }
    const section = question.section || 'grammar'
    if (!buckets.has(section)) buckets.set(section, [])
    buckets.get(section).push(ratio)
  }
  const sections = {}
  for (const [section, values] of buckets) sections[section] = round(average(values) * 100)
  const sectionValues = Object.values(sections)
  const score = sectionValues.length ? round(average(sectionValues)) : 0
  const result = { score, correct, total: questions.length, level: levelFromScore(subjectId, score), sections }
  return result
}

function hashString(value) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function seededOrder(items, seed) {
  const list = items.slice()
  let state = hashString(seed) || 1
  for (let index = list.length - 1; index > 0; index--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const target = state % (index + 1)
    const value = list[index]
    list[index] = list[target]
    list[target] = value
  }
  return list
}

function shorten(value, max = 96) {
  const text = String(value || '').replace(/\s+/g, ' ').trim()
  return text.length > max ? text.slice(0, max - 1) + '…' : text
}

function allConcepts(subject) {
  const list = []
  for (const module of subject.modules) for (const lesson of module.lessons) for (const concept of lesson.concepts) list.push(concept)
  return list
}

function autoCheck(concept, subject) {
  const pool = allConcepts(subject).filter(item => item.id !== concept.id)
  const picked = seededOrder(pool, concept.id + ':distract').slice(0, 2)
  const options = seededOrder([concept, ...picked], concept.id + ':options')
  const labels = options.map(item => shorten(item.summary))
  const answer = options.findIndex(item => item.id === concept.id)
  return {
    prompt: '下面哪一项最准确地描述了「' + concept.name + '」？',
    options: labels,
    answer: answer >= 0 ? answer : 0,
    explanation: '「' + concept.name + '」的核心是：' + concept.summary,
  }
}

function listeningQuestions(lesson) {
  if (!lesson.listening || !Array.isArray(lesson.listening.questions)) return []
  const conceptId = lesson.concepts[0]?.id || 'listening'
  return lesson.listening.questions.map((question, index) => ({
    id: lesson.id + '-listen-' + index,
    type: 'mcq',
    conceptId,
    prompt: question.prompt,
    options: question.options,
    answer: question.answer,
    explanation: question.explanation,
    points: 10,
    source: 'listening',
  }))
}

function buildPractice(subject, lesson) {
  const questions = []
  lesson.concepts.forEach((concept, index) => {
    const check = concept.check || autoCheck(concept, subject)
    questions.push({
      id: lesson.id + '-c' + index,
      type: 'mcq',
      conceptId: concept.id,
      prompt: check.prompt,
      options: check.options,
      answer: check.answer,
      explanation: check.explanation,
      points: 10,
      source: 'concept',
    })
  })
  const short = lesson.short || {
    prompt: '用自己的话解释「' + lesson.concepts[0].name + '」，并举一个例子。',
    answer: lesson.concepts[0].summary + ' 例如：' + lesson.concepts[0].example,
    keywords: [],
  }
  questions.push({
    id: lesson.id + '-short',
    type: 'short',
    conceptId: lesson.concepts[0].id,
    prompt: short.prompt,
    answer: short.answer,
    keywords: short.keywords || [],
    numeric: short.numeric === true,
    explanation: short.explanation || ('参考答案：' + short.answer),
    points: 20,
    source: 'application',
  })
  const listening = listeningQuestions(lesson)
  questions.push(...listening)
  return questions
}

function sectionsFor(lesson) {
  const sections = []
  for (const concept of lesson.concepts) {
    sections.push({
      heading: concept.name,
      body: concept.summary,
      examples: concept.example ? [concept.example] : [],
      tip: '',
    })
  }
  if (Array.isArray(lesson.sections)) sections.push(...lesson.sections)
  return sections
}

function moduleLessons(subject, module, level, limit) {
  const distance = module.range[0] <= level && level <= module.range[1] ? 0 : Math.min(Math.abs(module.range[0] - level), Math.abs(module.range[1] - level))
  return { module, distance, chosen: module.lessons.slice(0, limit) }
}

function chooseModules(subject, level, trackIds = []) {
  const tracks = new Set(trackIds)
  const eligible = subject.modules.filter(module => tracks.size === 0 || (!module.track && !module.tracks) || (module.track && tracks.has(module.track)) || (Array.isArray(module.tracks) && module.tracks.some(track => tracks.has(track))))
  let pool = eligible.length ? eligible : subject.modules
  if (pool.length < 2) pool = [...pool, ...subject.modules.filter(item => !pool.some(module => module.id === item.id)).slice(0, 2)]
  // A module only becomes mandatory once the learner has reached its floor, so a
  // zero-beginner course never starts with B1 listening/speaking modules.
  const required = pool.filter(module => module.required && (module.range?.[0] ?? 0) <= level && level <= (module.range?.[1] ?? level))
  const optional = pool.filter(module => !required.includes(module))
  const scored = optional.map(module => ({ module, distance: module.range[0] <= level && level <= module.range[1] ? 0 : Math.min(Math.abs(module.range[0] - level), Math.abs(module.range[1] - level)) }))
  scored.sort((a, b) => a.distance - b.distance)
  const total = level <= 0 ? 3 : 4
  const chosen = [...required, ...scored.slice(0, Math.max(1, total - required.length)).map(item => item.module)]
  const unique = []
  for (const module of chosen) if (!unique.some(item => item.id === module.id)) unique.push(module)
  return unique.slice(0, total)
}

function scheduleSlots(settings, count, startDate) {
  const weekdays = Array.isArray(settings.weekdays) && settings.weekdays.length ? settings.weekdays : [1, 3, 5]
  const slots = []
  let cursor = parseDate(startDate || new Date())
  let guard = 0
  while (slots.length < count && guard < 420) {
    if (weekdays.includes(weekdayOf(cursor))) slots.push(dateKey(cursor))
    cursor = addDays(cursor, 1)
    guard += 1
  }
  return slots
}

function nextClassDate(afterDate, weekdays) {
  const active = Array.isArray(weekdays) && weekdays.length ? weekdays : [1, 3, 5]
  let cursor = addDays(afterDate || new Date(), 1)
  for (let guard = 0; guard < 60; guard++) {
    if (active.includes(weekdayOf(cursor))) return dateKey(cursor)
    cursor = addDays(cursor, 1)
  }
  return dateKey(addDays(new Date(), 1))
}

function buildLessonRecord(subject, module, spec, level, studentId, courseId, order, scheduledDate) {
  const practice = buildPractice(subject, spec)
  return {
    id: spec.id,
    courseId,
    moduleId: module.id,
    moduleTitle: module.title,
    studentId,
    subjectId: subject.id,
    title: spec.title,
    goal: spec.goal,
    level,
    levelLabel: levelLabel(subject.id, level),
    durationMin: spec.minutes || 30,
    order,
    scheduledDate,
    status: order === 0 ? 'available' : 'locked',
    isRemedial: false,
    remediationFor: null,
    concepts: spec.concepts.map(concept => ({ id: concept.id, name: concept.name, summary: concept.summary, example: concept.example })),
    sections: sectionsFor(spec),
    keyPoints: spec.concepts.map(concept => concept.name + '：' + concept.summary),
    vocab: spec.vocab || [],
    listening: spec.listening || null,
    speaking: spec.speaking || null,
    practice,
    createdAt: new Date().toISOString(),
  }
}

export function createCourse(input) {
  const subject = getSubject(input.subjectId)
  const level = clamp(Number(input.level ?? 0), 0, subject.levels.length - 1)
  const settings = input.settings || { weekdays: [1, 3, 5], startDate: dateKey(new Date()) }
  const trackIds = Array.isArray(input.trackIds) ? input.trackIds : []
  const modules = chooseModules(subject, level, trackIds)
  const perModule = modules.length >= 4 ? 3 : 4
  const built = []
  let order = 0
  for (const module of modules) {
    for (const spec of module.lessons.slice(0, perModule)) {
      built.push({ module, spec })
    }
  }
  const slots = scheduleSlots(settings, built.length, settings.startDate)
  const courseId = uid('course')
  const lessons = built.map((item, index) => buildLessonRecord(subject, item.module, item.spec, level, input.studentId, courseId, index, slots[index]))
  if (settings.sessionMinutes) for (const lesson of lessons) lesson.durationMin = Number(settings.sessionMinutes)
  const byModule = new Map()
  for (const lesson of lessons) {
    if (!byModule.has(lesson.moduleId)) byModule.set(lesson.moduleId, { id: lesson.moduleId, title: lesson.moduleTitle, lessonIds: [], conceptIds: [] })
    const entry = byModule.get(lesson.moduleId)
    entry.lessonIds.push(lesson.id)
    entry.conceptIds.push(...lesson.concepts.map(concept => concept.id))
  }
  const starter = input.starter === true || level === 0
  const course = {
    id: courseId,
    studentId: input.studentId,
    subjectId: subject.id,
    starter,
    title: (starter ? '零基础 · ' : '') + subject.name + (trackIds.length ? ' · ' + trackIds.map(id => subject.tracks?.find(track => track.id === id)?.name || id).join(' / ') : '') + ' · ' + levelLabel(subject.id, level),
    trackIds,
    trackLabel: trackIds.map(id => subject.tracks?.find(track => track.id === id)?.name || id).join(' / '),
    level,
    levelLabel: levelLabel(subject.id, level),
    goal: input.goal || '',
    summary: input.summary || subject.description,
    source: input.source || 'builtin',
    bookId: input.bookId || null,
    createdAt: new Date().toISOString(),
    status: 'active',
    modules: [...byModule.values()],
    lessonIds: lessons.map(lesson => lesson.id),
    remediationIds: [],
    sources: Array.isArray(input.sources) ? input.sources.slice(0, 6) : [],
    placement: input.placement || null,
  }
  return { course, lessons }
}

export function detectBookChapters(text) {
  const lines = text.split(/\n+/).map(line => line.trim()).filter(Boolean)
  const heading = /^(第[一二三四五六七八九十百千0-9]+[章节篇卷]|chapter\s+\d+|chapter\s+[ivxlcdm]+|\d{1,2}[\.、]\s*\S+)/i
  const chapters = []
  let current = { title: '开篇', lines: [] }
  for (const line of lines) {
    if (line.length <= 80 && heading.test(line)) {
      if (current.lines.join('').length > 20) chapters.push(current)
      current = { title: line.slice(0, 60), lines: [] }
    } else current.lines.push(line)
  }
  if (current.lines.join('').length > 20) chapters.push(current)
  if (chapters.length < 2) {
    const chunks = []
    let buffer = []
    for (const line of lines) {
      buffer.push(line)
      if (buffer.join('\n').length >= 2200) { chunks.push(buffer.join('\n')); buffer = [] }
    }
    if (buffer.length) chunks.push(buffer.join('\n'))
    return chunks.slice(0, 10).map((chunk, index) => ({ title: '阅读单元 ' + (index + 1), text: chunk }))
  }
  return chapters.slice(0, 12).map(chapter => ({ title: chapter.title, text: chapter.lines.join('\n') }))
}

export function createBookCourse(input) {
  const subject = getSubject(input.subjectId || 'chinese')
  const text = String(input.text || '').replace(/\r/g, '').trim()
  if (text.length < 40) throw new Error('这本书没有足够的可读正文')
  const detected = detectBookChapters(text)
  let chapters = Array.isArray(input.chapters) ? input.chapters.filter(item => item && (item.excerpt || item.text)) : []
  if (!chapters.length) chapters = detected
  else chapters = chapters.map((chapter, index) => {
    const anchor = chapter.excerpt ? text.indexOf(String(chapter.excerpt).slice(0, 48)) : -1
    return { ...chapter, text: chapter.text || (anchor >= 0 ? text.slice(anchor, anchor + 3600) : detected[index]?.text || '') }
  })
  const level = clamp(Number(input.level ?? 1), 0, subject.levels.length - 1)
  const settings = input.settings || { weekdays: [1, 3, 5], startDate: dateKey(new Date()) }
  const selected = chapters.slice(0, 8)
  const slots = scheduleSlots(settings, selected.length, settings.startDate)
  const courseId = uid('course')
  const lessons = selected.map((chapter, index) => {
    const anchor = chapter.excerpt ? text.indexOf(String(chapter.excerpt).slice(0, 48)) : -1
    const body = String(chapter.text || (anchor >= 0 ? text.slice(anchor, anchor + 3600) : text.slice(index * 1800, (index + 1) * 1800))).trim()
    const first = body.slice(0, Math.max(80, Math.floor(body.length / 2))).trim()
    const second = body.slice(Math.max(60, Math.floor(body.length / 2))).trim()
    const conceptA = { id: 'book.' + courseId + '.' + index + '.a', name: '本章核心', summary: shorten(first, 260), example: '原文：' + shorten(first, 150) }
    const conceptB = { id: 'book.' + courseId + '.' + index + '.b', name: '关键细节', summary: shorten(second || first, 260), example: '原文：' + shorten(second || first, 150) }
    const spec = {
      id: 'book-' + courseId + '-' + index,
      title: String(chapter.title || '阅读单元 ' + (index + 1)).slice(0, 40),
      goal: '读懂本章的主要观点，并能用原文信息支持自己的概括。',
      minutes: Number(input.minutes) || 40,
      concepts: [conceptA, conceptB],
      vocab: [],
      sections: [
        { heading: '原文摘录', body: body.slice(0, 1600), examples: [], tip: '先通读一遍，不查每个生词。' },
        { heading: '阅读提示', body: '读完后用一句话概括本章，再找出两个支持你概括的细节。', examples: [], tip: '' },
      ],
      short: {
        prompt: '用 2–3 句话概括本章主旨，并引用一个原文细节支持。',
        answer: shorten(first, 200),
        keywords: [],
      },
    }
    const lesson = buildLessonRecord(subject, { id: 'book-module', title: '书籍精读' }, spec, level, input.studentId, courseId, index, slots[index])
    const optionPool = [shorten(first, 70), ...selected.map((chapterItem, chapterIndex) => chapterIndex === index ? null : shorten(String(chapterItem.text || chapterItem.excerpt || ''), 70)).filter(Boolean)]
    const uniqueOptions = [...new Set(optionPool)].slice(0, 4)
    while (uniqueOptions.length < 3) uniqueOptions.push('以上都不是')
    const correctIndex = uniqueOptions.indexOf(shorten(first, 70))
    lesson.practice = [
      { id: lesson.id + '-read-1', type: 'mcq', conceptId: conceptA.id, prompt: '以下哪一项最接近本章讨论的重点？', options: uniqueOptions, answer: correctIndex >= 0 ? correctIndex : 0, explanation: '本章开头直接给出了主要讨论内容。', points: 20, source: 'reading' },
      { id: lesson.id + '-read-2', type: 'short', conceptId: conceptA.id, prompt: '用 2–3 句话概括本章主旨。', answer: shorten(first, 260), keywords: [], explanation: '参考答案取自本章开头部分。', points: 40, source: 'reading' },
      { id: lesson.id + '-read-3', type: 'short', conceptId: conceptB.id, prompt: '从本章找出一个支持主旨的原文细节，并说明它为什么重要。', answer: shorten(second || first, 260), keywords: [], explanation: '能引用原文并说明作用，比只复述内容更好。', points: 40, source: 'reading' },
    ]
    return lesson
  })
  const course = {
    id: courseId,
    studentId: input.studentId,
    subjectId: subject.id,
    title: (input.bookTitle || '书籍精读') + ' · 精读课',
    level,
    levelLabel: levelLabel(subject.id, level),
    goal: input.goal || '把一本书读成自己的知识结构',
    summary: '以《' + (input.bookTitle || '上传书籍') + '》为纲，按章节安排精读与理解练习。',
    source: 'book',
    bookId: input.bookId || null,
    createdAt: new Date().toISOString(),
    status: 'active',
    modules: [{ id: 'book-module', title: '书籍精读', lessonIds: lessons.map(lesson => lesson.id), conceptIds: lessons.flatMap(lesson => lesson.concepts.map(concept => concept.id)) }],
    lessonIds: lessons.map(lesson => lesson.id),
    remediationIds: [],
    sources: [{ title: input.bookTitle || '上传书籍', url: '', kind: 'book' }],
    placement: null,
  }
  return { course, lessons }
}

/* ------------------------------------------------------------------ */
/* AI-authored courses                                                 */
/* ------------------------------------------------------------------ */

function outlinePractice(spec, concepts, lessonId) {
  const questions = []
  const entries = Array.isArray(spec.practice) ? spec.practice : []
  entries.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object') return
    const prompt = String(entry.prompt || '').trim()
    if (!prompt) return
    const concept = concepts[Math.min(index, concepts.length - 1)]
    const explanation = String(entry.explain || '').trim()
    const options = Array.isArray(entry.options) ? entry.options.map(option => String(option)) : []
    if (entry.kind === 'choice' && options.length >= 2) {
      const answerText = String(entry.answer || '').trim()
      let answerIndex = options.findIndex(option => option.trim() === answerText)
      if (answerIndex < 0 && answerText) {
        const needle = normalize(answerText)
        answerIndex = options.findIndex(option => normalize(option).includes(needle) || needle.includes(normalize(option)))
      }
      if (answerIndex >= 0) {
        questions.push({
          id: lessonId + '-p' + index,
          type: 'mcq',
          conceptId: concept.id,
          prompt,
          options,
          answer: answerIndex,
          explanation: explanation || ('正确答案：' + options[answerIndex]),
          points: 10,
          source: 'ai',
        })
        return
      }
    }
    questions.push({
      id: lessonId + '-p' + index,
      type: 'short',
      conceptId: concept.id,
      prompt,
      answer: String(entry.answer || '').trim(),
      explanation: explanation || ('参考答案：' + String(entry.answer || '')),
      points: 20,
      source: 'ai',
    })
  })
  if (!questions.length) {
    concepts.forEach((concept, index) => {
      const others = concepts.filter((_, other) => other !== index).map(item => item.summary).filter(Boolean)
      questions.push({
        id: lessonId + '-c' + index,
        type: 'mcq',
        conceptId: concept.id,
        prompt: '关于「' + concept.name + '」，下面哪个说法是正确的？',
        options: [concept.summary || concept.name, ...others.slice(0, 3)],
        answer: 0,
        explanation: concept.summary || '',
        points: 10,
        source: 'ai',
      })
    })
    questions.push({
      id: lessonId + '-short',
      type: 'short',
      conceptId: concepts[0].id,
      prompt: '用英文写一句话，用上「' + concepts[0].name + '」。',
      answer: concepts[0].example || concepts[0].summary || '',
      explanation: '参考例句：' + (concepts[0].example || ''),
      points: 20,
      source: 'ai',
    })
  }
  return questions
}

/**
 * Build a course from an LLM-authored outline (see CONTRACT.md section 3).
 * The record shapes match createCourse so existing views keep working.
 */
export function createCourseFromOutline(input) {
  const subject = getSubject(input.subjectId || 'english')
  const outline = input.outline && typeof input.outline === 'object' ? input.outline : {}
  const level = clamp(Number(input.level ?? 1), 0, subject.levels.length - 1)
  const settings = input.settings || { weekdays: [1, 3, 5], startDate: dateKey(new Date()), sessionMinutes: 40 }
  const trackIds = Array.isArray(input.trackIds) ? input.trackIds.filter(Boolean) : []
  const courseId = uid('course')
  const modules = []
  const lessons = []
  let order = 0
  for (const [moduleIndex, module] of (Array.isArray(outline.modules) ? outline.modules : []).entries()) {
    const moduleId = 'ai-m' + (moduleIndex + 1)
    const lessonIds = []
    const conceptIds = []
    for (const spec of Array.isArray(module.lessons) ? module.lessons : []) {
      if (!spec || !Array.isArray(spec.concepts) || !spec.concepts.length) continue
      const lessonId = 'ai-l' + (order + 1)
      const concepts = spec.concepts.map((concept, index) => ({
        id: lessonId + '-c' + index,
        name: String(concept.name || '知识点 ' + (index + 1)),
        summary: String(concept.summary || ''),
        example: String(concept.example || ''),
      }))
      const practice = outlinePractice(spec, concepts, lessonId)
      const sections = []
      if (spec.outcome || spec.focus) {
        sections.push({ heading: '本课目标', body: [spec.focus, spec.outcome].filter(Boolean).join(' · '), examples: [], tip: '' })
      }
      for (const concept of concepts) {
        sections.push({ heading: concept.name, body: concept.summary, examples: concept.example ? [concept.example] : [], tip: '' })
      }
      lessons.push({
        id: lessonId,
        courseId,
        moduleId,
        moduleTitle: String(module.title || '学习模块'),
        studentId: input.studentId,
        subjectId: subject.id,
        title: String(spec.title || concepts[0].name),
        goal: String(spec.outcome || spec.focus || ''),
        level,
        levelLabel: levelLabel(subject.id, level),
        durationMin: Number(settings.sessionMinutes) || 40,
        order,
        scheduledDate: null,
        status: order === 0 ? 'available' : 'locked',
        isRemedial: false,
        remediationFor: null,
        concepts,
        sections,
        keyPoints: concepts.map(concept => concept.name + '：' + concept.summary),
        vocab: [],
        listening: null,
        speaking: null,
        practice,
        generatedBy: 'ai',
        createdAt: new Date().toISOString(),
      })
      lessonIds.push(lessonId)
      conceptIds.push(...concepts.map(concept => concept.id))
      order += 1
    }
    if (!lessonIds.length) continue
    modules.push({
      id: moduleId,
      title: String(module.title || '学习模块'),
      goal: String(module.goal || ''),
      project: String(module.project || ''),
      weeks: Number(module.weeks) || 3,
      lessonIds,
      conceptIds,
    })
  }
  if (!lessons.length) throw new Error('AI 大纲里没有可用的课时')
  const slots = scheduleSlots(settings, lessons.length, settings.startDate)
  lessons.forEach((lesson, index) => { lesson.scheduledDate = slots[index] || null })
  const starter = input.starter === true || level === 0
  const course = {
    id: courseId,
    studentId: input.studentId,
    subjectId: subject.id,
    starter,
    title: (starter ? '零基础 · ' : '') + String(outline.title || subject.name + ' · AI 定制计划'),
    trackIds,
    trackLabel: trackIds.map(id => subject.tracks?.find(track => track.id === id)?.name || id).join(' / '),
    level,
    levelLabel: levelLabel(subject.id, level),
    goal: input.goal || '',
    summary: String(outline.diagnosis || ''),
    source: 'ai',
    bookId: null,
    createdAt: new Date().toISOString(),
    status: 'active',
    modules,
    lessonIds: lessons.map(lesson => lesson.id),
    remediationIds: [],
    sources: [],
    placement: input.placement || null,
    aiOutline: {
      diagnosis: String(outline.diagnosis || ''),
      principles: Array.isArray(outline.principles) ? outline.principles : [],
      weeklyRhythm: String(outline.weeklyRhythm || ''),
      studyAdvice: Array.isArray(input.placement?.studyAdvice) ? input.placement.studyAdvice : [],
      modules: modules.map(module => ({ title: module.title, goal: module.goal, project: module.project, weeks: module.weeks })),
    },
  }
  return { course, lessons }
}

function findCurriculumLesson(subject, lessonId) {
  for (const module of subject.modules || []) {
    for (const spec of module.lessons || []) {
      if (spec.id === lessonId) return { module, spec }
    }
  }
  return null
}

/**
 * Refresh every built-in lesson in place from the shipped curriculum, so an
 * existing course picks up corrected content (for example a rewritten lesson
 * that no longer assumes the learner knows phonetics). AI-authored and book
 * lessons are left alone.
 */
export function refreshCurriculumLessons(state) {
  if (!state || !Array.isArray(state.lessons)) return state
  for (const lesson of state.lessons) {
    if (!lesson || String(lesson.id).startsWith('ai-') || lesson.generatedBy === 'ai') continue
    const subject = getSubject(lesson.subjectId)
    const found = findCurriculumLesson(subject, lesson.id)
    if (!found) continue
    const rebuilt = buildLessonRecord(subject, found.module, found.spec, lesson.level, lesson.studentId, lesson.courseId, lesson.order, lesson.scheduledDate)
    for (const field of ['title', 'goal', 'concepts', 'sections', 'keyPoints', 'vocab', 'listening', 'speaking', 'practice', 'durationMin']) {
      if (JSON.stringify(lesson[field]) !== JSON.stringify(rebuilt[field])) lesson[field] = rebuilt[field]
    }
  }
  return state
}

export function outlineFor(subjectId, level, trackIds = []) {
  const subject = getSubject(subjectId)
  const modules = chooseModules(subject, level, trackIds)
  const perModule = modules.length >= 4 ? 3 : 4
  return modules.map(module => ({
    id: module.id,
    title: module.title,
    blurb: module.blurb,
    lessons: module.lessons.slice(0, perModule).map(lesson => ({
      id: lesson.id,
      title: lesson.title,
      goal: lesson.goal,
      minutes: lesson.minutes,
      concepts: lesson.concepts.map(concept => concept.name),
    })),
    concepts: module.lessons.slice(0, perModule).flatMap(lesson => lesson.concepts.map(concept => concept.name)),
  }))
}

export function appendWebModule(course, lessons, pages, subjectId) {
  const validPages = (pages || []).filter(page => page && page.title && page.extract)
  if (!validPages.length) return { course, lessons }
  const subject = getSubject(subjectId)
  const additions = []
  let order = lessons.length
  const start = addDays(new Date(), Math.max(1, lessons.length))
  for (const page of validPages.slice(0, 2)) {
    const moduleId = uid('web-module')
    const concept = {
      id: 'web.' + hashString(page.url || page.title).toString(36) + '.' + additions.length,
      name: page.title,
      summary: shorten(page.extract, 280),
      example: page.url ? '来源：' + page.url : '',
    }
    const spec = {
      id: uid('web-lesson'),
      title: '拓展阅读 · ' + page.title.slice(0, 24),
      goal: '把网络资料中的关键概念转成自己的话，并判断它与本课程的关系。',
      minutes: 30,
      concepts: [concept, {
        id: concept.id + '.b',
        name: '资料中的关键结构',
        summary: shorten(page.sections?.[1]?.text || page.extract.slice(200, 500) || page.extract, 260),
        example: page.sections?.[1]?.title || '',
      }],
      sections: [
        { heading: '网络资料摘录', body: String(page.extract).slice(0, 1800), examples: [], tip: '注意区分事实、观点和例子。' },
      ],
      short: {
        prompt: '用 2 句话概括这份资料的核心观点，并说明它补充了课程的哪一部分。',
        answer: shorten(page.extract, 220),
        keywords: [],
      },
    }
    const lesson = buildLessonRecord(subject, { id: moduleId, title: '网络拓展' }, spec, course.level, course.studentId, course.id, order, dateKey(start))
    additions.push(lesson)
    order += 1
    course.modules.push({ id: moduleId, title: '网络拓展', lessonIds: [lesson.id], conceptIds: lesson.concepts.map(item => item.id) })
    course.lessonIds.push(lesson.id)
  }
  return { course, lessons: lessons.concat(additions) }
}

/* ------------------------------------------------------------------ */
/* Grading                                                             */
/* ------------------------------------------------------------------ */

function normalize(value) {
  return String(value ?? '').toLowerCase().replace(/[\s，。！？、；：,.!?;:'"“”‘’（）()【】\[\]—\-]/g, '')
}

function tokenSet(value) {
  const text = normalize(value)
  const tokens = new Set(text.match(/[a-z0-9]+/g) || [])
  const chinese = text.replace(/[^\u4e00-\u9fff]/g, '')
  for (let index = 0; index < chinese.length - 1; index++) tokens.add(chinese.slice(index, index + 2))
  if (chinese.length === 1) tokens.add(chinese)
  return tokens
}

function ratio(expected, actual) {
  if (!expected.size) return 0
  let hits = 0
  for (const token of expected) if (actual.has(token)) hits += 1
  return hits / expected.size
}

function numericAnswer(value) {
  const match = String(value).match(/-?\d+(?:\.\d+)?/)
  return match ? Number(match[0]) : null
}

export function gradeShort(question, value) {
  const answer = String(value ?? '').trim()
  if (!answer) return 0
  if (question.numeric) {
    const expected = numericAnswer(question.answer)
    const actual = numericAnswer(answer)
    if (expected !== null && actual !== null) return Math.abs(expected - actual) < 1e-6 ? 1 : 0
  }
  if (Array.isArray(question.keywords) && question.keywords.length) {
    const normalized = normalize(answer)
    const hits = question.keywords.filter(keyword => normalized.includes(normalize(keyword))).length
    const score = hits / question.keywords.length
    return score >= 0.7 ? 1 : score >= 0.4 ? 0.6 : score > 0 ? 0.3 : 0
  }
  const expected = tokenSet(question.answer)
  const actual = tokenSet(answer)
  const coverage = ratio(expected, actual)
  if (coverage >= 0.5) return 1
  if (coverage >= 0.3) return 0.7
  if (coverage >= 0.15) return 0.4
  return 0
}

export function gradeAttempt(lesson, answers) {
  const concepts = new Map()
  const details = []
  let earned = 0
  let maxScore = 0
  for (const question of lesson.practice) {
    if (question.type === 'speak') continue
    const raw = answers[question.id]
    let score = 0
    let correct = false
    if (question.type === 'mcq') {
      correct = raw !== undefined && raw !== null && Number(raw) === Number(question.answer)
      score = correct ? 1 : 0
    } else if (question.type === 'short') {
      score = gradeShort(question, raw)
      correct = score >= 0.6
    }
    const points = question.points || 10
    earned += points * score
    maxScore += points
    if (!concepts.has(question.conceptId)) concepts.set(question.conceptId, { earned: 0, max: 0 })
    const bucket = concepts.get(question.conceptId)
    bucket.earned += points * score
    bucket.max += points
    details.push({
      questionId: question.id,
      conceptId: question.conceptId,
      value: raw === undefined ? '' : raw,
      correct,
      score: round(score * 100),
      earned: round(points * score),
      points,
    })
  }
  const score = maxScore ? round((earned / maxScore) * 100) : 0
  const conceptScores = {}
  for (const [conceptId, bucket] of concepts) conceptScores[conceptId] = bucket.max ? round((bucket.earned / bucket.max) * 100) : 0
  const weakConceptIds = Object.entries(conceptScores).filter(([, value]) => value < CONCEPT_PASS).map(([id]) => id)
  const passed = score >= PASS_SCORE && weakConceptIds.length === 0
  const feedback = []
  if (passed) feedback.push('本课目标达成，概念掌握达到通过标准。')
  else {
    feedback.push(score < PASS_SCORE ? '整体正确率还未达到 ' + PASS_SCORE + '%。' : '整体不错，但仍有知识点没有真正掌握。')
    for (const id of weakConceptIds) {
      const concept = lesson.concepts.find(item => item.id === id)
      feedback.push('需要加强：' + (concept?.name || id) + '（' + conceptScores[id] + '%）。')
    }
  }
  return { score, passed, conceptScores, weakConceptIds, details, feedback, earned: round(earned), maxScore }
}

/* ------------------------------------------------------------------ */
/* State transitions                                                   */
/* ------------------------------------------------------------------ */

function defaultStudentProfile(subjectLevels = {}) {
  return {
    mastery: {},
    conceptNames: {},
    subjectLevels,
    notes: '',
    goals: [],
    learningStyle: '混合练习',
    weakConcepts: [],
  }
}

export function createStudent(input = {}) {
  const now = new Date().toISOString()
  return {
    id: input.id || uid('student'),
    name: input.name || '新同学',
    color: input.color || 'blue',
    grade: input.grade || '',
    goal: input.goal || '',
    demo: input.demo === true,
    createdAt: input.createdAt || now,
    minutesPerDay: input.minutesPerDay || 30,
    weekdays: input.weekdays || [1, 3, 5],
    profile: { ...defaultStudentProfile(), ...(input.profile || {}) },
    stats: {
      streak: 0,
      lastStudyDate: null,
      totalMinutes: 0,
      completedLessons: 0,
      quizAverage: 0,
      attemptCount: 0,
      ...(input.stats || {}),
    },
  }
}

function findLesson(state, lessonId) {
  return state.lessons.find(lesson => lesson.id === lessonId)
}

function findCourse(state, courseId) {
  return state.courses.find(course => course.id === courseId)
}

function unlockNext(state, course, lesson) {
  const index = course.lessonIds.indexOf(lesson.id)
  if (index < 0) return
  for (let cursor = index + 1; cursor < course.lessonIds.length; cursor++) {
    const next = findLesson(state, course.lessonIds[cursor])
    if (!next) continue
    if (next.isRemedial && next.status === 'completed') continue
    if (next.status === 'locked') next.status = 'available'
    break
  }
}

function masteryUpdate(student, lesson, conceptScores) {
  for (const concept of lesson.concepts) {
    const score = conceptScores[concept.id] ?? 0
    const old = Number(student.profile.mastery[concept.id] || 0)
    student.profile.mastery[concept.id] = old === 0 ? score : round(old * 0.55 + score * 0.45)
    student.profile.conceptNames[concept.id] = concept.name
  }
  const weak = []
  for (const [id, score] of Object.entries(student.profile.mastery)) {
    if (score < CONCEPT_PASS) weak.push({ id, name: student.profile.conceptNames[id] || id, score })
  }
  weak.sort((a, b) => a.score - b.score)
  student.profile.weakConcepts = weak.slice(0, 12)
}

function updateStreak(student, today) {
  const last = student.stats.lastStudyDate
  if (last === today) return
  if (last && daysBetween(last, today) === 1) student.stats.streak += 1
  else student.stats.streak = 1
  student.stats.lastStudyDate = today
}

function buildRemediation(state, original, result) {
  const weakIds = result.weakConceptIds.length ? result.weakConceptIds : original.concepts.map(concept => concept.id)
  const weak = original.concepts.filter(concept => weakIds.includes(concept.id))
  const concepts = (weak.length ? weak : original.concepts).map(concept => ({ ...concept }))
  const practice = []
  for (const concept of concepts) {
    const check = autoCheck(concept, getSubject(original.subjectId))
    practice.push({
      id: uid('q'),
      type: 'mcq',
      conceptId: concept.id,
      prompt: check.prompt,
      options: check.options,
      answer: check.answer,
      explanation: check.explanation,
      points: 10,
      source: 'remediation',
    })
  }
  practice.push({
    id: uid('q'),
    type: 'short',
    conceptId: concepts[0].id,
    prompt: '再用自己的话解释「' + concepts[0].name + '」，并说明它和本课其他概念的关系。',
    answer: concepts[0].summary + ' ' + (original.concepts[1]?.summary || ''),
    keywords: [],
    points: 20,
    explanation: '能把概念讲清楚、并建立联系，才算真正掌握。',
    source: 'remediation',
  })
  const lesson = {
    id: uid('remedial'),
    courseId: original.courseId,
    moduleId: original.moduleId,
    moduleTitle: '薄弱点强化',
    studentId: original.studentId,
    subjectId: original.subjectId,
    title: '强化 · ' + (concepts[0].name || original.title),
    goal: '针对没有掌握的概念重新讲解、再测一次，直到达到掌握标准。',
    level: original.level,
    levelLabel: original.levelLabel,
    durationMin: Math.min(30, original.durationMin),
    order: state.lessons.filter(item => item.courseId === original.courseId).length,
    scheduledDate: nextClassDate(new Date(), findStudent(state, original.studentId)?.weekdays),
    status: 'available',
    isRemedial: true,
    remediationFor: original.id,
    concepts,
    sections: [
      { heading: '为什么再来一次', body: '上次练习中，这些概念的正确率没有达到 ' + CONCEPT_PASS + '%。这次先换一种讲法，再用新题确认。', examples: [], tip: '慢一点读，先理解再记。' },
      ...concepts.map(concept => ({ heading: concept.name + ' · 再讲一遍', body: concept.summary, examples: concept.example ? [concept.example] : [], tip: '讲完后合上页面，用自己的话复述。' })),
    ],
    keyPoints: concepts.map(concept => concept.name + '：' + concept.summary),
    vocab: original.vocab || [],
    listening: null,
    speaking: null,
    practice,
    createdAt: new Date().toISOString(),
  }
  state.lessons.push(lesson)
  const course = findCourse(state, original.courseId)
  if (course) {
    course.remediationIds = course.remediationIds || []
    course.remediationIds.push(lesson.id)
    const module = course.modules.find(item => item.id === original.moduleId)
    if (module) module.lessonIds.push(lesson.id)
    else course.modules.push({ id: original.moduleId, title: original.moduleTitle, lessonIds: [lesson.id], conceptIds: concepts.map(item => item.id) })
  }
  return lesson
}

function findStudent(state, studentId) {
  return state.students.find(student => student.id === studentId)
}

export function recordAttempt(state, lessonId, answers, durationSec = 0) {
  const lesson = findLesson(state, lessonId)
  if (!lesson) throw new Error('找不到这节课')
  const student = findStudent(state, lesson.studentId)
  if (!student) throw new Error('找不到学生')
  const course = findCourse(state, lesson.courseId)
  const result = gradeAttempt(lesson, answers)
  const attempt = {
    id: uid('attempt'),
    studentId: lesson.studentId,
    courseId: lesson.courseId,
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    subjectId: lesson.subjectId,
    kind: lesson.isRemedial ? 'remediation' : 'lesson',
    answers: result.details,
    score: result.score,
    passed: result.passed,
    conceptScores: result.conceptScores,
    weakConceptIds: result.weakConceptIds,
    feedback: result.feedback,
    durationSec: Math.max(0, Number(durationSec) || 0),
    createdAt: new Date().toISOString(),
  }
  state.attempts.unshift(attempt)
  if (state.attempts.length > 400) state.attempts.length = 400
  updateStreak(student, dateKey(new Date()))
  student.stats.totalMinutes += Math.max(1, Math.round(attempt.durationSec / 60) || lesson.durationMin)
  student.stats.quizAverage = round(average(state.attempts.filter(item => item.studentId === student.id).slice(0, 20).map(item => item.score)))
  student.stats.attemptCount += 1
  masteryUpdate(student, lesson, result.conceptScores)

  let remediation = null
  if (result.passed) {
    lesson.status = 'completed'
    lesson.completedAt = attempt.createdAt
    student.stats.completedLessons += 1
    if (lesson.isRemedial && lesson.remediationFor) {
      let targetId = lesson.remediationFor
      const seen = new Set()
      while (targetId && !seen.has(targetId)) {
        seen.add(targetId)
        const original = findLesson(state, targetId)
        if (!original) break
        if (original.status !== 'completed') {
          original.status = 'completed'
          original.completedAt = attempt.createdAt
        }
        if (!original.isRemedial) {
          if (course) unlockNext(state, course, original)
          break
        }
        targetId = original.remediationFor
      }
    } else if (course) unlockNext(state, course, lesson)
    if (course && course.lessonIds.every(id => {
      const item = findLesson(state, id)
      return !item || item.status === 'completed'
    })) {
      course.status = 'completed'
      course.completedAt = attempt.createdAt
    }
    state.events.unshift({ id: uid('event'), studentId: student.id, type: 'lesson_completed', title: '完成「' + lesson.title + '」', date: dateKey(new Date()), score: result.score })
  } else {
    lesson.status = 'needs_review'
    remediation = buildRemediation(state, lesson, result)
    state.events.unshift({ id: uid('event'), studentId: student.id, type: 'remediation_created', title: '为「' + lesson.title + '」安排强化', date: dateKey(new Date()), score: result.score })
  }
  if (state.events.length > 200) state.events.length = 200
  return { state, attempt, result, remediation }
}

/* ------------------------------------------------------------------ */
/* Derived statistics                                                  */
/* ------------------------------------------------------------------ */

export function courseProgress(state, course) {
  const lessons = course.lessonIds.map(id => findLesson(state, id)).filter(Boolean)
  const completed = lessons.filter(lesson => lesson.status === 'completed').length
  return { completed, total: lessons.length, percent: lessons.length ? round((completed / lessons.length) * 100) : 0 }
}

export function currentLesson(state, course) {
  const lessons = course.lessonIds.map(id => findLesson(state, id)).filter(Boolean)
  return lessons.find(lesson => lesson.status === 'available' || lesson.status === 'needs_review')
    || lessons.find(lesson => lesson.status === 'locked')
    || lessons[lessons.length - 1]
    || null
}

export function todayLesson(state, studentId) {
  const today = dateKey(new Date())
  const lessons = state.lessons.filter(lesson => lesson.studentId === studentId && (lesson.status === 'available' || lesson.status === 'needs_review'))
  return lessons.find(lesson => lesson.scheduledDate <= today) || lessons[0] || null
}

/**
 * Remove one student profile together with their courses, lessons, attempts and
 * events. Returns a new state; the active student falls back to another one.
 */
export function deleteStudent(state, studentId) {
  if (!state || !studentId) return state
  const students = (state.students || []).filter(item => item.id !== studentId)
  const courses = (state.courses || []).filter(item => item.studentId !== studentId)
  const courseIds = new Set(courses.map(item => item.id))
  const lessons = (state.lessons || []).filter(item => item.studentId !== studentId && courseIds.has(item.courseId))
  const attempts = (state.attempts || []).filter(item => item.studentId !== studentId)
  const events = (state.events || []).filter(item => item.studentId !== studentId)
  const activeStudentId = state.activeStudentId === studentId ? (students[0]?.id || null) : state.activeStudentId
  return {
    ...state,
    students,
    courses,
    lessons,
    attempts,
    events,
    activeStudentId,
    seeded: students.length ? state.seeded : false,
  }
}

export function studentCourses(state, studentId) {
  return state.courses.filter(course => course.studentId === studentId)
}

export function studentStats(state, studentId) {
  const student = findStudent(state, studentId)
  const courses = studentCourses(state, studentId)
  const attempts = state.attempts.filter(attempt => attempt.studentId === studentId)
  const masteryValues = Object.values(student?.profile.mastery || {})
  const mastery = masteryValues.length ? round(average(masteryValues)) : 0
  const totalMinutes = student?.stats.totalMinutes || 0
  const streak = student?.stats.streak || 0
  const weekly = []
  for (let offset = 6; offset >= 0; offset--) {
    const day = dateKey(addDays(new Date(), -offset))
    const minutes = attempts.filter(attempt => attempt.createdAt.slice(0, 10) === day).reduce((sum, attempt) => sum + Math.round((attempt.durationSec || 0) / 60), 0)
    weekly.push({ date: day, minutes })
  }
  return {
    student,
    courses,
    attempts,
    mastery,
    totalMinutes,
    streak,
    weekly,
    averageScore: attempts.length ? round(average(attempts.slice(0, 12).map(attempt => attempt.score))) : 0,
    weakConcepts: student?.profile.weakConcepts || [],
    levels: student?.profile.subjectLevels || {},
  }
}

export function calendarLessons(state, studentId, year, month) {
  const prefix = String(year) + '-' + String(month + 1).padStart(2, '0')
  return state.lessons.filter(lesson => lesson.studentId === studentId && lesson.scheduledDate.startsWith(prefix))
}

export function monthMatrix(year, month) {
  const first = new Date(year, month, 1)
  const start = addDays(first, -((first.getDay() + 6) % 7))
  const weeks = []
  for (let week = 0; week < 6; week++) {
    const days = []
    for (let day = 0; day < 7; day++) days.push(addDays(start, week * 7 + day))
    weeks.push(days)
  }
  return weeks
}

/* ------------------------------------------------------------------ */
/* Seed data                                                           */
/* ------------------------------------------------------------------ */

function answersForPass(lesson) {
  const answers = {}
  for (const question of lesson.practice) {
    if (question.type === 'mcq') answers[question.id] = question.answer
    else if (question.type === 'short') answers[question.id] = question.answer
  }
  return answers
}

export function createDemoState() {
  const student = createStudent({
    name: '林晓',
    color: 'blue',
    grade: '高二',
    goal: '把英语从“能看懂”练到“敢开口”，同时稳住数学基础。',
    demo: true,
    minutesPerDay: 40,
    weekdays: [1, 3, 5, 6],
    profile: defaultStudentProfile({ english: 0, math: 0 }),
  })
  const state = {
    version: APP_VERSION,
    activeStudentId: student.id,
    students: [student],
    courses: [],
    lessons: [],
    attempts: [],
    events: [],
    settings: { weekdays: [1, 3, 5, 6], sessionMinutes: 40, passScore: PASS_SCORE },
    createdAt: new Date().toISOString(),
    seeded: true,
  }
  const english = createCourse({
    studentId: student.id,
    subjectId: 'english',
    level: 0,
    goal: '从字母和发音开始，先敢说第一句完整的英语。',
    summary: '示例课程：从零基础起步（字母、元音辅音、拼读、第一句话），不会一上来做长句和连读。',
    placement: { score: 0, level: 0, date: dateKey(new Date()) },
    settings: { weekdays: student.weekdays, startDate: dateKey(addDays(new Date(), -9)) },
  })
  state.courses.push(english.course)
  state.lessons.push(...english.lessons)
  // Complete the first three lessons so the profile and calendar have history.
  for (const lesson of english.lessons.slice(0, 3)) {
    const graded = recordAttempt(state, lesson.id, answersForPass(lesson), lesson.durationMin * 60)
    state.attempts = state.attempts
    void graded
  }
  // A partially completed attempt gives the chart an honest non-perfect point.
  const review = english.lessons[3]
  if (review) {
    const partial = answersForPass(review)
    const short = review.practice.find(question => question.type === 'short')
    if (short) partial[short.id] = '我知道大概意思，但是还不太会用自己的话解释。'
    recordAttempt(state, review.id, partial, review.durationMin * 60)
  }
  state.events.unshift({ id: uid('event'), studentId: student.id, type: 'course_created', title: '开始学习「英语 · 进阶 B1」', date: dateKey(new Date()), score: null })
  const mathCourse = createCourse({
    studentId: student.id,
    subjectId: 'math',
    level: 1,
    goal: '补稳代数与函数基础。',
    summary: '根据基础测评生成：先复习数与式，再进入一次函数。',
    placement: { score: 48, level: 1, date: dateKey(new Date()) },
    settings: { weekdays: student.weekdays, startDate: dateKey(addDays(new Date(), 2)) },
  })
  state.courses.push(mathCourse.course)
  state.lessons.push(...mathCourse.lessons)
  return state
}

export { SUBJECTS, ENABLED_SUBJECTS, SUBJECT_MAP }
