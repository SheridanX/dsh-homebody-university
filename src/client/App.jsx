import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  APP_VERSION, createBookCourse, createCourse, createCourseFromOutline, createDemoState, createStudent, recordAttempt, studentCourses,
  studentStats, todayLesson, courseProgress, currentLesson, appendWebModule, dateKey, formatDateCN, getSubject, uid, refreshCurriculumLessons, deleteStudent as deleteStudentFromState,
} from '../engine.js'
import { createPersistence } from './store.js'
import { Icon, SubjectGlyph } from './icons.jsx'
import { Avatar, Badge, Button, IconButton, Modal, Toast, cx } from './common.jsx'
import { TodayView } from './TodayView.jsx'
import { CatalogView } from './CatalogView.jsx'
import { CalendarView } from './CalendarView.jsx'
import { PlanView } from './PlanView.jsx'
import { OutlineView } from './OutlineView.jsx'
import { ProfileView } from './ProfileView.jsx'
import { BooksView } from './BooksView.jsx'
import { SettingsView } from './SettingsView.jsx'
import { TtsSetupModal } from './TtsSetupModal.jsx'
import { LessonView } from './LessonView.jsx'
import { PlanWizard } from './PlanWizard.jsx'
import { AboutDialog } from './AboutDialog.jsx'
import { CLIENT_VERSION } from './version.js'

const AppContext = createContext(null)
export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside App')
  return value
}

const NAV = [
  { id: 'today', icon: 'home', key: 'today' },
  { id: 'catalog', icon: 'library', key: 'catalog' },
  { id: 'plan', icon: 'target', key: 'plan' },
  { id: 'outline', icon: 'list', key: 'outline' },
  { id: 'calendar', icon: 'calendar', key: 'calendar' },
  { id: 'profile', icon: 'user', key: 'profile' },
  { id: 'books', icon: 'book', key: 'books' },
  { id: 'settings', icon: 'settings', key: 'settings' },
]

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') return null
  const students = Array.isArray(raw.students) ? raw.students : []
  const active = students.some(student => student.id === raw.activeStudentId) ? raw.activeStudentId : (students[0]?.id || null)
  const next = {
    version: APP_VERSION,
    activeStudentId: active,
    students,
    courses: Array.isArray(raw.courses) ? raw.courses : [],
    lessons: Array.isArray(raw.lessons) ? raw.lessons : [],
    attempts: Array.isArray(raw.attempts) ? raw.attempts : [],
    events: Array.isArray(raw.events) ? raw.events : [],
    settings: { weekdays: [1, 3, 5], sessionMinutes: 30, passScore: 80, ...(raw.settings || {}) },
    createdAt: raw.createdAt || new Date().toISOString(),
    seeded: raw.seeded === true,
  }
  // Keep built-in lessons in sync with the shipped curriculum (content fixes,
  // zero-beginner rewrites); AI and book lessons are untouched.
  refreshCurriculumLessons(next)
  return next
}

function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}

export function App({ t, lang = 'zh' }) {
  const persistence = useMemo(() => createPersistence(), [])
  const [state, setState] = useState(null)
  const [books, setBooks] = useState([])
  const [route, setRoute] = useState({ name: 'today' })
  const [wizard, setWizard] = useState(null)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saveStatus, setSaveStatus] = useState('idle')
  const [mode, setMode] = useState('local')
  const [search, setSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [studentMenuOpen, setStudentMenuOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const studentMenuRef = useRef(null)
  const stateRef = useRef(null)

  const notify = useCallback((message, tone = 'success') => setToast({ message, tone, at: Date.now() }), [])

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const probe = await persistence.probe()
      setMode(probe.mode)
      const data = await persistence.load()
      let next = normalizeState(data.state)
      if (!next) {
        next = createDemoState()
        // A freshly reset profile must not be blocked by one failed first write.
        await persistence.saveState(next).catch(() => undefined)
      }
      stateRef.current = next
      setState(next)
      setBooks(data.books || [])
      setSaveStatus('saved')
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : String(error))
    } finally {
      setLoading(false)
    }
  }, [persistence])

  useEffect(() => { void load() }, [load])

  useEffect(() => {
    if (!studentMenuOpen) return undefined
    const close = (event) => { if (!studentMenuRef.current?.contains(event.target)) setStudentMenuOpen(false) }
    const key = (event) => { if (event.key === 'Escape') setStudentMenuOpen(false) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', key) }
  }, [studentMenuOpen])

  const applyState = useCallback((updater) => {
    const current = stateRef.current
    if (!current) return null
    const next = typeof updater === 'function' ? updater(current) : updater
    if (!next || next === current) return current
    stateRef.current = next
    setState(next)
    setSaveStatus('saving')
    void persistence.saveState(next).then((result) => {
      if (result?.ok === false) {
        setSaveStatus('error')
        notify('学习数据保存失败：' + (result.error?.message || '未知错误'), 'error')
      } else setSaveStatus('saved')
    }).catch((error) => {
      setSaveStatus('error')
      notify('学习数据保存失败：' + (error instanceof Error ? error.message : String(error)), 'error')
    })
    return next
  }, [persistence, notify])

  const student = useMemo(() => state?.students.find(item => item.id === state.activeStudentId) || null, [state])
  const stats = useMemo(() => state && student ? studentStats(state, student.id) : null, [state, student])
  const courses = useMemo(() => state && student ? studentCourses(state, student.id) : [], [state, student])
  const today = useMemo(() => state && student ? todayLesson(state, student.id) : null, [state, student])

  const navigate = useCallback((name, payload = {}) => {
    setRoute({ name, ...payload })
    setNavOpen(false)
    setSearchOpen(false)
  }, [])

  const openLesson = useCallback((lessonId) => {
    if (!lessonId) return
    setRoute({ name: 'lesson', lessonId })
    setSearchOpen(false)
  }, [])

  const nextLessonId = useCallback((lessonId) => {
    const current = stateRef.current
    if (!current) return null
    const lesson = current.lessons.find(item => item.id === lessonId)
    if (!lesson) return null
    const course = current.courses.find(item => item.id === lesson.courseId)
    if (!course) return null
    const index = course.lessonIds.indexOf(lessonId)
    for (let cursor = index + 1; cursor < course.lessonIds.length; cursor++) {
      const candidate = current.lessons.find(item => item.id === course.lessonIds[cursor])
      if (candidate && candidate.status !== 'completed') return candidate.id
    }
    return null
  }, [])

  const submitAttempt = useCallback((lessonId, answers, durationSec) => {
    const current = stateRef.current
    if (!current) throw new Error('学习数据尚未加载')
    const next = typeof structuredClone === 'function' ? structuredClone(current) : JSON.parse(JSON.stringify(current))
    const outcome = recordAttempt(next, lessonId, answers, durationSec)
    applyState(() => next)
    return outcome
  }, [applyState])

  const createPlan = useCallback(async (payload) => {
    const current = stateRef.current
    if (!current || !student) throw new Error('请先选择学生')
    let built
    let pages = []
    if (payload.mode === 'book') {
      const full = await persistence.getBook(payload.bookId)
      if (!full) throw new Error('没有找到这本书的正文')
      built = createBookCourse({
        studentId: student.id,
        subjectId: payload.subjectId,
        bookId: payload.bookId,
        bookTitle: full.title,
        text: full.text,
        chapters: full.chapters,
        level: payload.level,
        goal: payload.goal,
        settings: payload.settings,
        minutes: payload.sessionMinutes,
      })
    } else if (payload.aiOutline) {
      // AI assessment path: the LLM outline is authoritative, no web module.
      built = createCourseFromOutline({
        studentId: student.id,
        subjectId: payload.subjectId,
        level: payload.level,
        trackIds: payload.trackIds || [],
        goal: payload.goal,
        outline: payload.aiOutline,
        placement: payload.placement || null,
        starter: payload.starter === true,
        settings: payload.settings,
      })
    } else {
      built = createCourse({
        studentId: student.id,
        subjectId: payload.subjectId,
        trackIds: payload.trackIds || [],
        level: payload.level,
        goal: payload.goal,
        placement: payload.placement,
        settings: payload.settings,
        sources: payload.pages || [],
        summary: payload.summary,
      })
      pages = payload.pages || []
    }
    if (pages.length) {
      const appended = appendWebModule(built.course, built.lessons, pages, payload.subjectId)
      built = appended
    }
    const event = {
      id: uid('event'), studentId: student.id, type: 'course_created',
      title: '开始学习「' + built.course.title + '」', date: dateKey(new Date()), score: null,
    }
    applyState(prev => ({
      ...prev,
      students: prev.students.map(item => item.id === student.id ? {
        ...item,
        goal: item.goal || payload.goal || '',
        profile: {
          ...item.profile,
          subjectLevels: { ...(item.profile?.subjectLevels || {}), [payload.subjectId]: Math.max(item.profile?.subjectLevels?.[payload.subjectId] ?? built.course.level, built.course.level) },
        },
      } : item),
      courses: [built.course, ...prev.courses],
      lessons: [...prev.lessons, ...built.lessons],
      events: [event, ...prev.events].slice(0, 200),
    }))
    setWizard(null)
    navigate('lesson', { lessonId: built.lessons[0].id })
    notify('已生成课程：' + built.course.title)
  }, [student, persistence, applyState, navigate, notify])

  const addStudent = useCallback((input) => {
    const created = createStudent(input)
    applyState(prev => ({
      ...prev,
      students: [...prev.students, created],
      activeStudentId: created.id,
      seeded: false,
    }))
    navigate('today')
    notify('已创建档案：' + created.name)
    return created
  }, [applyState, navigate, notify])

  const switchStudent = useCallback((id) => {
    applyState(prev => ({ ...prev, activeStudentId: id }))
  }, [applyState])

  const deleteStudent = useCallback((id) => {
    if (!id) return
    applyState(prev => deleteStudentFromState(prev, id))
    setWizard(null)
    navigate('today')
  }, [applyState, navigate])

  const updateStudent = useCallback((id, patch) => {
    applyState(prev => ({
      ...prev,
      students: prev.students.map(item => item.id === id ? {
        ...item, ...patch,
        profile: patch.profile ? { ...item.profile, ...patch.profile } : item.profile,
        stats: patch.stats ? { ...item.stats, ...patch.stats } : item.stats,
      } : item),
    }))
  }, [applyState])

  const uploadBook = useCallback(async (file) => {
    const extracted = await persistence.extractBookFile(file)
    const id = uid('book')
    const book = {
      id,
      title: extracted.title || file.name.replace(/\.[^.]+$/, ''),
      format: extracted.format || 'text',
      chars: extracted.chars || extracted.text.length,
      chapters: extracted.chapters || [],
      text: extracted.text,
      createdAt: new Date().toISOString(),
      subject: '',
      author: '',
    }
    const summary = await persistence.saveBook(book)
    setBooks(prev => [summary, ...prev])
    notify('已加入书架：' + book.title)
    return summary
  }, [persistence, notify])

  const deleteBook = useCallback(async (id) => {
    await persistence.deleteBook(id)
    setBooks(prev => prev.filter(book => book.id !== id))
    notify('已删除书籍')
  }, [persistence, notify])

  const exportData = useCallback(async () => {
    try {
      const data = await persistence.exportAll(stateRef.current)
      downloadJson(data, 'homebody-university-' + dateKey(new Date()) + '.json')
      notify('备份已导出')
    } catch (error) {
      notify('导出失败：' + (error instanceof Error ? error.message : String(error)), 'error')
    }
  }, [persistence, notify])

  const importData = useCallback(async (file) => {
    try {
      const data = JSON.parse(await file.text())
      const loaded = await persistence.importAll(data)
      const next = normalizeState(loaded.state)
      if (!next) throw new Error('备份没有有效的学习数据')
      stateRef.current = next
      setState(next)
      setBooks(loaded.books || [])
      setSaveStatus('saved')
      setWizard(null)
      navigate('today')
      notify('备份已导入')
    } catch (error) {
      notify('导入失败：' + (error instanceof Error ? error.message : String(error)), 'error')
    }
  }, [persistence, navigate, notify])

  const removeDemo = useCallback(() => {
    applyState(prev => {
      const demo = prev.students.find(item => item.demo)
      if (!demo) return prev
      const students = prev.students.filter(item => item.id !== demo.id)
      return {
        ...prev,
        students,
        activeStudentId: students[0]?.id || null,
        courses: prev.courses.filter(item => item.studentId !== demo.id),
        lessons: prev.lessons.filter(item => item.studentId !== demo.id),
        attempts: prev.attempts.filter(item => item.studentId !== demo.id),
        events: prev.events.filter(item => item.studentId !== demo.id),
      }
    })
    notify('已删除示例档案')
  }, [applyState, notify])

  const resetAll = useCallback(async () => {
    for (const book of books) await persistence.deleteBook(book.id).catch(() => undefined)
    const empty = {
      version: APP_VERSION,
      activeStudentId: null,
      students: [],
      courses: [],
      lessons: [],
      attempts: [],
      events: [],
      settings: { weekdays: [1, 3, 5], sessionMinutes: 30, passScore: 80 },
      createdAt: new Date().toISOString(),
      seeded: false,
    }
    stateRef.current = empty
    setState(empty)
    setBooks([])
    void persistence.saveState(empty)
    navigate('today')
    notify('学习数据已清空')
  }, [books, persistence, navigate, notify])

  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query || !state) return []
    const results = []
    for (const course of state.courses.filter(item => item.studentId === state.activeStudentId)) {
      if (course.title.toLowerCase().includes(query)) results.push({ kind: 'course', id: course.id, title: course.title, meta: '课程' })
      for (const module of course.modules) {
        if (module.title.toLowerCase().includes(query)) results.push({ kind: 'course', id: course.id, title: module.title, meta: course.title })
      }
      for (const lessonId of course.lessonIds) {
        const lesson = state.lessons.find(item => item.id === lessonId)
        if (!lesson) continue
        if (lesson.title.toLowerCase().includes(query) || lesson.goal.toLowerCase().includes(query)) {
          results.push({ kind: 'lesson', id: lesson.id, title: lesson.title, meta: course.title + ' · ' + lesson.scheduledDate })
        }
      }
    }
    for (const book of books) if (book.title.toLowerCase().includes(query)) results.push({ kind: 'book', id: book.id, title: book.title, meta: '书籍' })
    return results.slice(0, 8)
  }, [search, state, books])

  if (loading) {
    return (
      <div className="lc-root lc-loading">
        <div className="lc-loader"><span /><span /><span /></div>
        <h2>正在打开家里蹲大学</h2>
        <p>读取本地学习记忆…</p>
      </div>
    )
  }
  if (loadError || !state) {
    return (
      <div className="lc-root lc-loading">
        <div className="lc-empty-icon"><Icon name="info" size={32} /></div>
        <h2>家里蹲大学没有成功加载</h2>
        <p>{loadError || '本地学习数据不可用。'}</p>
        <Button onClick={() => void load()} icon="refresh">重试</Button>
      </div>
    )
  }

  const activateSearchResult = (item) => {
    if (item.kind === 'lesson') openLesson(item.id)
    else if (item.kind === 'book') navigate('books', { bookId: item.id })
    else navigate('catalog', { query: item.title, courseId: item.id })
    setSearch('')
    setSearchOpen(false)
  }

  const value = {
    t, lang, state, student, stats, courses, today, books, mode, saveStatus, route,
    navigate, openLesson, submitAttempt, nextLessonId, createPlan, setWizard, wizard,
    addStudent, switchStudent, updateStudent, deleteStudent, uploadBook, deleteBook, exportData, importData,
    removeDemo, resetAll, notify, persistence, applyState, setBooks,
  }

  return (
    <AppContext.Provider value={value}>
      <div className="lc-root">
        <header className="lc-topbar">
          <button type="button" className="lc-mobile-nav-btn" aria-label="打开导航" onClick={() => setNavOpen(value => !value)}>
            <Icon name="list" size={20} />
          </button>
          <button type="button" className="lc-brand" onClick={() => setAboutOpen(true)} title="查看插件版本和安装信息" aria-label="查看插件信息">
            <span className="lc-brand-mark"><Icon name="book" size={22} /></span>
            <span className="lc-brand-copy"><strong>家里蹲大学</strong><small>Homebody University · v{CLIENT_VERSION}</small></span>
          </button>
          <div className="lc-search-wrap">
            <Icon name="search" size={17} />
            <input
              value={search}
              placeholder={t('searchHint')}
              aria-label={t('search')}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={searchOpen && Boolean(search)}
              aria-controls="lc-search-results"
              onChange={(event) => { setSearch(event.target.value); setSearchOpen(true) }}
              onFocus={() => setSearchOpen(true)}
              onBlur={(event) => {
                const next = event.relatedTarget
                if (next && event.currentTarget.parentElement?.contains(next)) return
                setTimeout(() => setSearchOpen(false), 120)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') { setSearchOpen(false); event.currentTarget.blur() }
                if (event.key === 'Enter' && searchResults[0]) { event.preventDefault(); activateSearchResult(searchResults[0]) }
              }}
            />
            {searchOpen && search ? (
              <div className="lc-search-panel" id="lc-search-results" role="listbox" aria-label="搜索结果">
                {searchResults.length ? searchResults.map(item => (
                  <button type="button" key={item.kind + item.id + item.title} className="lc-search-row" role="option" aria-selected={false}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => activateSearchResult(item)}>
                    <span className="lc-search-kind">{item.meta}</span>
                    <strong>{item.title}</strong>
                  </button>
                )) : <div className="lc-search-empty">{t('noResults')}</div>}
              </div>
            ) : null}
          </div>
          <div className="lc-top-actions">
            <span className={cx('lc-mode-pill', 'is-' + mode)} title={mode === 'host' ? '学习数据写入本地数据库' : '学习数据保存在浏览器数据库'}>{mode === 'host' ? '本地数据库' : '浏览器存储'}</span>
            {state.students.length ? (
              <div className="lc-student-menu-wrap" ref={studentMenuRef}>
                <button type="button" className={cx('lc-student-trigger', studentMenuOpen && 'is-open')} aria-haspopup="menu" aria-expanded={studentMenuOpen} onClick={() => setStudentMenuOpen(value => !value)}>
                  <Avatar name={student?.name} color={student?.color} size={28} />
                  <span><strong>{student?.name || '选择学生'}</strong><small>{student?.grade || '学习档案'}</small></span>
                  <Icon name="chevron" size={14} />
                </button>
                {studentMenuOpen ? (
                  <div className="lc-student-menu" role="menu" aria-label={t('switchStudent')}>
                    <div className="lc-student-menu-label">切换学生</div>
                    {state.students.map(item => (
                      <button type="button" role="menuitemradio" aria-checked={item.id === state.activeStudentId} key={item.id} className={cx('lc-student-menu-row', item.id === state.activeStudentId && 'is-active')} onClick={() => { switchStudent(item.id); setStudentMenuOpen(false) }}>
                        <Avatar name={item.name} color={item.color} size={30} />
                        <span><strong>{item.name}</strong><small>{item.grade || '未填写年级'} · {item.demo ? '示例' : '学习档案'}</small></span>
                        {item.id === state.activeStudentId ? <Icon name="check" size={15} /> : null}
                      </button>
                    ))}
                    <div className="lc-student-menu-sep" />
                    <button type="button" className="lc-student-menu-add" onClick={() => { setStudentMenuOpen(false); setWizard({ mode: 'student' }) }}>
                      <span className="lc-add-student-icon"><Icon name="plus" size={15} /></span>
                      <span><strong>{t('addStudent')}</strong><small>建立新的学习记忆</small></span>
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
            <Button icon="plus" size="sm" onClick={() => setWizard(state.students.length ? { mode: 'course' } : { mode: 'student' })}>{t('newPlan')}</Button>
          </div>
        </header>

        <div className={cx('lc-shell', navOpen && 'is-nav-open')}>
          <aside className="lc-nav">
            <div className="lc-nav-title">学习空间</div>
            <nav>
              {NAV.map(item => {
                const active = route.name === item.id || (item.id === 'catalog' && route.name === 'lesson')
                return (
                  <button type="button" key={item.id} className={cx('lc-nav-item', active && 'is-active')}
                    onClick={() => navigate(item.id === 'catalog' ? 'catalog' : item.id)}>
                    <Icon name={item.icon} size={18} />
                    <span>{t(item.key)}</span>
                    {item.id === 'today' && today ? <em className="lc-nav-dot" title="有待学习任务" aria-hidden="true" /> : null}
                    {item.id === 'books' && books.length ? <em className="lc-nav-count">{books.length}</em> : null}
                  </button>
                )
              })}
            </nav>
            <div className="lc-nav-spacer" />
            <button type="button" className="lc-add-student" onClick={() => setWizard({ mode: 'student' })}>
              <span className="lc-add-student-icon"><Icon name="plus" size={15} /></span>
              <span><strong>{t('addStudent')}</strong><small>建立新的学习记忆</small></span>
            </button>
            <div className="lc-memory-card">
              <div className="lc-memory-icon"><Icon name="brain" size={17} /></div>
              <div>
                <strong>{t('memory')}</strong>
                <p>{mode === 'host' ? '已连接本地数据库，随时可迁移。' : '使用浏览器数据库，支持导出迁移。'}</p>
                <span className={cx('lc-save-dot', saveStatus === 'saving' && 'is-saving', saveStatus === 'error' && 'is-error')}>
                  {saveStatus === 'saving' ? '保存中…' : saveStatus === 'error' ? '保存失败' : '已保存'}
                </span>
              </div>
            </div>
          </aside>

          <main className="lc-main">
            {route.name === 'today' ? <TodayView /> : null}
            {route.name === 'catalog' ? <CatalogView /> : null}
            {route.name === 'plan' ? <PlanView /> : null}
            {route.name === 'outline' ? <OutlineView /> : null}
            {route.name === 'calendar' ? <CalendarView /> : null}
            {route.name === 'profile' ? <ProfileView /> : null}
            {route.name === 'books' ? <BooksView /> : null}
            {route.name === 'settings' ? <SettingsView /> : null}
            {route.name === 'lesson' ? <LessonView lessonId={route.lessonId} /> : null}
          </main>
        </div>

        {wizard?.mode === 'course' || wizard?.mode === 'book' ? (
          <PlanWizard initial={wizard} onClose={() => setWizard(null)} onCreate={createPlan} />
        ) : null}
        {wizard?.mode === 'student' ? (
          <StudentDialog onClose={() => setWizard(null)} onCreate={(input) => { addStudent(input); setWizard(null) }} />
        ) : null}
        {!loading && state ? <TtsSetupModal notify={notify} onClose={() => undefined} /> : null}
        <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    </AppContext.Provider>
  )
}

function StudentDialog({ onClose, onCreate }) {
  const [name, setName] = useState('')
  const [grade, setGrade] = useState('')
  const [goal, setGoal] = useState('')
  const [color, setColor] = useState('blue')
  const submit = () => {
    if (!name.trim()) return
    onCreate({ name: name.trim(), grade: grade.trim(), goal: goal.trim(), color, weekdays: [1, 3, 5], minutesPerDay: 30 })
  }
  return (
    <Modal open title="创建学习档案" subtitle="档案会保存这个学生的学习记录、掌握度和课程安排。" onClose={onClose} width={520} className="lc-student-modal"
      footer={<><Button variant="ghost" onClick={onClose}>取消</Button><Button onClick={submit} disabled={!name.trim()} icon="plus">创建档案</Button></>}>
      <label className="lc-field"><span>姓名</span><input data-autofocus value={name} onChange={(event) => setName(event.target.value)} placeholder="例如：林晓" /></label>
      <label className="lc-field"><span>年级 / 阶段</span><input value={grade} onChange={(event) => setGrade(event.target.value)} placeholder="例如：高二、大学、自学" /></label>
      <label className="lc-field"><span>学习目标</span><textarea value={goal} onChange={(event) => setGoal(event.target.value)} rows={3} placeholder="想提升什么？为什么现在开始？" /></label>
      <div className="lc-field"><span>头像颜色</span><div className="lc-color-row">
        {['blue', 'violet', 'green', 'amber', 'red'].map(item => (
          <button type="button" key={item} className={cx('lc-color-dot', 'lc-avatar-' + item, color === item && 'is-active')} aria-label={item} onClick={() => setColor(item)} />
        ))}
      </div></div>
    </Modal>
  )
}
