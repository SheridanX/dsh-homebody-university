/**
 * Durable storage adapter. The Host database is the primary store; a browser
 * IndexedDB database is used when the page runs without the Host HTTP face
 * (for example a file:// desktop shell). Both expose the same small contract.
 */

import { detectBookChapters } from '../engine.js'
import { BUILD_COMMIT, BUILD_TIME, CLIENT_VERSION } from './version.js'

function appFetch(input, init) {
  const transport = globalThis.__DSH_TRANSPORT__
  if (transport && typeof transport.fetch === 'function') return transport.fetch(input, init)
  return fetch(input, init)
}

const API = '/homebody-university/api'
const DB_NAME = 'homebody-university'
const DB_VERSION = 1

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('浏览器不支持 IndexedDB')); return }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('state')) db.createObjectStore('state')
      if (!db.objectStoreNames.contains('books')) db.createObjectStore('books', { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('无法打开浏览器数据库'))
  })
}

function idbRequest(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('浏览器数据库操作失败'))
  })
}

async function idbGet(storeName, key) {
  const db = await openDatabase()
  try {
    const transaction = db.transaction(storeName, 'readonly')
    return await idbRequest(transaction.objectStore(storeName).get(key))
  } finally { db.close() }
}

async function idbPut(storeName, value, key) {
  const db = await openDatabase()
  try {
    const transaction = db.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    await idbRequest(key === undefined ? store.put(value) : store.put(value, key))
  } finally { db.close() }
}

async function idbDelete(storeName, key) {
  const db = await openDatabase()
  try {
    const transaction = db.transaction(storeName, 'readwrite')
    await idbRequest(transaction.objectStore(storeName).delete(key))
  } finally { db.close() }
}

async function idbAll(storeName) {
  const db = await openDatabase()
  try {
    const transaction = db.transaction(storeName, 'readonly')
    return await idbRequest(transaction.objectStore(storeName).getAll())
  } finally { db.close() }
}

async function api(path, options = {}) {
  const response = await appFetch(API + path, {
    ...options,
    headers: { 'content-type': 'application/json', ...(options.headers || {}) },
    cache: 'no-store',
  })
  const raw = await response.text()
  let payload = null
  try { payload = raw ? JSON.parse(raw) : null } catch { payload = null }
  if (!response.ok || (payload && payload.ok === false)) {
    throw new Error(payload?.error || ('本地服务返回 HTTP ' + response.status))
  }
  return payload
}

function summaryOf(book) {
  return {
    id: book.id,
    title: book.title,
    author: book.author || '',
    format: book.format || 'text',
    subject: book.subject || '',
    createdAt: book.createdAt,
    chars: typeof book.text === 'string' ? book.text.length : (book.chars || 0),
    chapters: Array.isArray(book.chapters) ? book.chapters : [],
  }
}

async function localStateSummary() {
  const state = await idbGet('state', 'state')
  const books = (await idbAll('books')).map(summaryOf)
  books.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  return { state: state || null, books }
}

export function createPersistence() {
  let mode = 'local'
  let lastError = ''

  async function probe() {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 2200)
      const response = await appFetch(API + '/health', { cache: 'no-store', signal: controller.signal })
      clearTimeout(timer)
      if (!response.ok) throw new Error('HTTP ' + response.status)
      const data = await response.json()
      if (!data || data.ok !== true) throw new Error('本地服务未就绪')
      mode = 'host'
      return { mode, health: data }
    } catch (error) {
      mode = 'local'
      lastError = error instanceof Error ? error.message : String(error)
      return { mode, health: null, error: lastError }
    }
  }

  async function load() {
    if (mode === 'host') {
      const data = await api('/state')
      return { state: data.state || null, books: data.books || [], updatedAt: data.updatedAt || null }
    }
    return localStateSummary()
  }

  let stateQueue = Promise.resolve()
  let pendingState = null
  let saving = false
  let saveResolver = []

  async function flush() {
    if (saving) return
    saving = true
    while (pendingState) {
      const next = pendingState
      pendingState = null
      try {
        if (mode === 'host') await api('/state', { method: 'PUT', body: JSON.stringify({ state: next }) })
        else await idbPut('state', next, 'state')
        for (const resolve of saveResolver.splice(0)) resolve({ ok: true })
      } catch (error) {
        for (const resolve of saveResolver.splice(0)) resolve({ ok: false, error })
        throw error
      }
    }
    saving = false
  }

  function saveState(state) {
    pendingState = state
    return new Promise((resolve) => {
      saveResolver.push(resolve)
      stateQueue = stateQueue.then(flush).catch((error) => {
        lastError = error instanceof Error ? error.message : String(error)
        for (const item of saveResolver.splice(0)) item({ ok: false, error })
        saving = false
      })
    })
  }

  async function saveBook(book) {
    if (mode === 'host') {
      const data = await api('/books', { method: 'POST', body: JSON.stringify({ book }) })
      return data.book
    }
    await idbPut('books', { ...book, createdAt: book.createdAt || new Date().toISOString() })
    return summaryOf(book)
  }

  async function getBook(id) {
    if (mode === 'host') {
      const data = await api('/books/' + encodeURIComponent(id))
      return data.book
    }
    return idbGet('books', id)
  }

  async function deleteBook(id) {
    if (mode === 'host') {
      const data = await api('/books/' + encodeURIComponent(id), { method: 'DELETE' })
      return data.deleted === true
    }
    await idbDelete('books', id)
    return true
  }

  async function exportAll(state) {
    if (mode === 'host') {
      const response = await appFetch(API + '/export', { cache: 'no-store' })
      if (!response.ok) throw new Error('导出失败：HTTP ' + response.status)
      return response.json()
    }
    const books = await idbAll('books')
    return {
      product: 'dsh-homebody-university',
      version: 1,
      exportedAt: new Date().toISOString(),
      state: state || await idbGet('state', 'state'),
      books,
    }
  }

  async function importAll(data) {
    if (mode === 'host') {
      await api('/import', { method: 'POST', body: JSON.stringify({ data }) })
      return load()
    }
    if (!data || typeof data !== 'object' || !('state' in data)) throw new Error('备份文件缺少学习数据')
    await idbPut('state', data.state, 'state')
    const existing = await idbAll('books')
    for (const book of existing) await idbDelete('books', book.id)
    for (const book of Array.isArray(data.books) ? data.books : []) {
      if (book && book.id && typeof book.text === 'string') await idbPut('books', book)
    }
    return load()
  }

  function base64Of(buffer) {
    const bytes = new Uint8Array(buffer)
    let binary = ''
    const chunk = 0x8000
    for (let index = 0; index < bytes.length; index += chunk) {
      binary += String.fromCharCode(...bytes.subarray(index, index + chunk))
    }
    return btoa(binary)
  }

  async function extractBookFile(file) {
    const name = file.name || 'book.txt'
    const lower = name.toLowerCase()
    const isText = /\.(txt|md|markdown|csv|json|html?|xml)$/i.test(lower)
    if (mode === 'host') {
      const buffer = await file.arrayBuffer()
      const data = await api('/extract', { method: 'POST', body: JSON.stringify({ filename: name, base64: base64Of(buffer) }) })
      return data.book
    }
    if (!isText) throw new Error('当前使用浏览器本地存储，只能直接读取 TXT、Markdown、HTML。若要让 DOCX/EPUB 可用，请在 DSH Web 界面中打开本插件（本地服务会自动启用）。')
    const text = await file.text()
    const clean = text.replace(/\r/g, '')
    const chapters = detectBookChapters(clean).map(chapter => ({ title: chapter.title, chars: chapter.text.length, excerpt: chapter.text.slice(0, 240) }))
    return { title: name.replace(/\.[^.]+$/, ''), format: 'text', chars: clean.length, chapters, text: clean }
  }

  async function getPluginInfo() {
    const info = {
      mode,
      clientVersion: CLIENT_VERSION,
      buildTime: BUILD_TIME,
      buildCommit: BUILD_COMMIT,
      state: mode === 'host' ? 'host' : 'local',
      api: API,
    }
    if (mode === 'host') {
      try {
        const host = await api('/version')
        return { ...info, host }
      } catch (error) {
        return { ...info, hostError: error instanceof Error ? error.message : String(error) }
      }
    }
    return info
  }

  async function ttsStatus() {
    if (mode !== 'host') return { available: false, reason: '浏览器存储模式没有本地语音服务' }
    try { return await api('/tts/status') } catch (error) { return { available: false, error: error instanceof Error ? error.message : String(error) } }
  }

  function ttsUrl(spoken, options = {}) {
    const query = new URLSearchParams({ text: String(spoken || '').slice(0, 2000), voice: options.voice || 'af_heart', speed: String(options.speed || 0.92) })
    return API + '/tts?' + query.toString()
  }

  async function fetchSyllabus(subject, level, goal) {
    if (mode === 'host') {
      try {
        const data = await api('/syllabus', { method: 'POST', body: JSON.stringify({ subject, level, goal }) })
        if (Array.isArray(data.pages) && data.pages.length) return data
      } catch { /* the browser carrier may still reach the public web */ }
    }
    // The desktop renderer has the system network stack even when the host's
    // raw fetch cannot reach the Internet. Wikipedia supports CORS.
    const subjectName = { english: '英语', math: '数学', programming: '编程' }[subject] || subject
    const endpoint = new URL('https://zh.wikipedia.org/w/api.php')
    endpoint.searchParams.set('action', 'query')
    endpoint.searchParams.set('format', 'json')
    endpoint.searchParams.set('prop', 'extracts')
    endpoint.searchParams.set('explaintext', '1')
    endpoint.searchParams.set('generator', 'search')
    endpoint.searchParams.set('gsrsearch', [subjectName, level, goal, '学习大纲'].filter(Boolean).join(' '))
    endpoint.searchParams.set('gsrlimit', '4')
    endpoint.searchParams.set('origin', '*')
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(15000) })
    if (!response.ok) throw new Error('网络大纲读取失败：HTTP ' + response.status)
    const data = await response.json()
    const pages = Object.values(data?.query?.pages || {}).filter(page => page && page.extract).map(page => ({
      title: page.title,
      url: 'https://zh.wikipedia.org/wiki/' + encodeURIComponent(page.title.replace(/ /g, '_')),
      extract: String(page.extract).slice(0, 5000),
      sections: [],
    })).sort((a, b) => a.title.localeCompare(b.title))
    return { pages, resources: [], note: pages.length ? '来自 Wikipedia 的公开条目。' : '网络参考暂时不可用，已使用内置大纲。' }
  }

  async function fetchUrl(url) {
    if (mode !== 'host') throw new Error('自定义网页大纲需要本地服务，请从 DSH Web 界面打开插件。')
    return api('/fetch', { method: 'POST', body: JSON.stringify({ url }) })
  }

  function getMode() { return mode }
  function getLastError() { return lastError }

  return { probe, load, saveState, saveBook, getBook, deleteBook, exportAll, importAll, extractBookFile, fetchSyllabus, fetchUrl, ttsStatus, ttsUrl, getPluginInfo, getMode, getLastError }
}
