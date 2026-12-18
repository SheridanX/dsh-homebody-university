/**
 * Tiny markdown-ish renderer shared by the AI coach and the lesson tutor:
 * paragraphs, headings, **bold**, `code`, and ordered/unordered lists.
 * Raw HTML is never rendered.
 */
import React from 'react'

export function inlineNodes(text) {
  const source = String(text || '')
  const parts = source.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(part => part !== '')
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={index}>{part.slice(2, -2)}</strong>
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return <code key={index}>{part.slice(1, -1)}</code>
    return <React.Fragment key={index}>{part}</React.Fragment>
  })
}

export function RichText({ text }) {
  const blocks = []
  let list = null
  const flush = () => { if (list) { blocks.push(list); list = null } }
  for (const rawLine of String(text || '').replace(/\r\n/g, '\n').split('\n')) {
    const line = rawLine.trim()
    if (!line) { flush(); continue }
    const bullet = line.match(/^[-*•]\s+(.*)$/)
    const numbered = line.match(/^\d+[.)、]\s+(.*)$/)
    if (bullet || numbered) {
      const ordered = Boolean(numbered)
      if (!list || list.ordered !== ordered) { flush(); list = { ordered, items: [] } }
      list.items.push((bullet || numbered)[1])
      continue
    }
    flush()
    const heading = line.match(/^#{1,4}\s+(.*)$/)
    blocks.push({ kind: heading ? 'h' : 'p', text: heading ? heading[1] : line })
  }
  flush()
  return (
    <>
      {blocks.map((block, index) => {
        if (block.kind === 'h') return <p key={index}><strong>{inlineNodes(block.text)}</strong></p>
        if (block.kind === 'p') return <p key={index}>{inlineNodes(block.text)}</p>
        if (block.ordered) return <ol key={index}>{block.items.map((entry, itemIndex) => <li key={itemIndex}>{inlineNodes(entry)}</li>)}</ol>
        return <ul key={index}>{block.items.map((entry, itemIndex) => <li key={itemIndex}>{inlineNodes(entry)}</li>)}</ul>
      })}
    </>
  )
}
