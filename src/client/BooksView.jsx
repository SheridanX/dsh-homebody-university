import React, { useEffect, useRef, useState } from 'react'
import { useApp } from './App.jsx'
import { Icon } from './icons.jsx'
import { Badge, Button, EmptyState, SectionTitle, cx } from './common.jsx'

const FORMAT_LABEL = { text: '文本', docx: 'DOCX', epub: 'EPUB', pdf: 'PDF' }

export function BooksView() {
  const { t, student, books, uploadBook, deleteBook, setWizard, notify, route, mode } = useApp()
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [expanded, setExpanded] = useState(route.bookId || null)
  useEffect(() => {
    if (route.name !== 'books') return
    setExpanded(route.bookId || null)
    if (route.bookId) setTimeout(() => document.getElementById('lc-book-' + route.bookId)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60)
  }, [route.name, route.bookId])
  if (!student) return <div className="lc-page"><div className="lc-card"><EmptyState icon="user" title="没有学生档案" body="先创建学生，再把书加入学习资料。" action={<Button onClick={() => setWizard({ mode: 'student' })}>创建档案</Button>} /></div></div>

  const handleFiles = async (files) => {
    const file = files?.[0]
    if (!file) return
    setUploading(true)
    try {
      await uploadBook(file)
      if (inputRef.current) inputRef.current.value = ''
    } catch (error) {
      notify('导入失败：' + (error instanceof Error ? error.message : String(error)), 'error')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="lc-page">
      <div className="lc-page-head">
        <div>
          <div className="lc-eyebrow">书籍资料 / LIBRARY</div>
          <h1>把一本书变成课程</h1>
          <p>上传书籍后，按章节拆成阅读单元，生词、理解题和学习记录都会保存。</p>
        </div>
        <div className="lc-page-head-actions">
          <Button icon="upload" onClick={() => inputRef.current?.click()} disabled={uploading}>{uploading ? '正在解析…' : t('upload')}</Button>
        </div>
      </div>

      <input ref={inputRef} type="file" accept=".txt,.md,.markdown,.docx,.epub,.html,.htm,.csv,.json" hidden onChange={(event) => void handleFiles(event.target.files)} />

      <section className={cx('lc-upload-zone', dragging && 'is-dragging')}
        onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => { event.preventDefault(); setDragging(false); void handleFiles(event.dataTransfer.files) }}>
        <div className="lc-upload-icon"><Icon name={uploading ? 'refresh' : 'upload'} size={26} className={uploading ? 'lc-spin' : ''} /></div>
        <div className="lc-upload-copy">
          <strong>{uploading ? '正在提取书籍正文…' : '拖入一本书，或点击选择文件'}</strong>
          <p>{mode === 'host' ? t('uploadHint') : '当前为浏览器数据库模式：可直接读取 TXT、Markdown、HTML；DOCX/EPUB 需要本地服务。'}</p>
          <small>正文只保存在本地。PDF 暂不支持自动提取，可以把正文粘贴成 TXT 后上传。</small>
        </div>
        <Button variant="ghost" icon="file" onClick={() => inputRef.current?.click()} disabled={uploading}>选择文件</Button>
      </section>

      <div className="lc-library-head">
        <SectionTitle title={t('bookLibrary')} subtitle={books.length + ' 本资料'} icon="library" />
        <span className="lc-muted">章节会自动识别，也可以手动开始课程。</span>
      </div>

      {books.length ? (
        <div className="lc-book-grid">
          {books.map(book => (
            <article className="lc-book-card" key={book.id} id={'lc-book-' + book.id}>
              <div className="lc-book-cover">
                <span className="lc-book-spine" />
                <div className="lc-book-cover-text"><small>{FORMAT_LABEL[book.format] || '文本'}</small><strong>{book.title.slice(0, 20)}</strong><span>{book.author || '本地资料'}</span></div>
                <Icon name="book" size={44} className="lc-book-watermark" />
              </div>
              <div className="lc-book-body">
                <div className="lc-book-meta"><Badge tone="blue">{FORMAT_LABEL[book.format] || '文本'}</Badge><span>{(book.chars || 0).toLocaleString()} 字</span><span>{book.chapters?.length || 0} 个章节</span></div>
                <h3>{book.title}</h3>
                <p>{book.chapters?.[0]?.excerpt || '已保存正文，可在生成课程时按章节拆分。'}</p>
                <div className="lc-book-actions">
                  <Button size="sm" icon="spark" onClick={() => setWizard({ mode: 'book', bookId: book.id, bookTitle: book.title })}>{t('fromBook')}</Button>
                  {book.chapters?.length ? <Button size="sm" variant="ghost" icon={expanded === book.id ? 'up' : 'down'} onClick={() => setExpanded(expanded === book.id ? null : book.id)}>{t('chapters')}</Button> : null}
                  <Button size="sm" variant="ghost" icon="trash" onClick={() => { if (window.confirm(t('confirmDelete'))) void deleteBook(book.id) }} aria-label="删除书籍" />
                </div>
                {expanded === book.id ? (
                  <div className="lc-book-chapters">
                    {book.chapters.map((chapter, index) => (
                      <div key={index} className="lc-book-chapter"><span>{String(index + 1).padStart(2, '0')}</span><strong>{chapter.title}</strong><small>{chapter.chars || 0} 字</small></div>
                    ))}
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="lc-card"><EmptyState icon="library" title="书架还是空的" body="上传一本正在读的书，把它拆成一段一段可完成的精读课。" action={<Button variant="ghost" icon="upload" onClick={() => inputRef.current?.click()}>上传第一本书</Button>} /></div>
      )}
    </div>
  )
}
