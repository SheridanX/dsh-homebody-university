/**
 * Tiny dependency-free syntax highlighter for the code shown in assessment
 * items. It aims at the VS Code Dark+ palette rather than full grammar
 * coverage: comments, strings, numbers, preprocessor lines, keywords, builtin
 * types, function names and punctuation are enough to make code readable.
 */

const COMMON_KEYWORDS = [
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue', 'return',
  'try', 'catch', 'throw', 'finally', 'new', 'delete', 'goto', 'sizeof', 'operator', 'this',
  'true', 'false', 'nullptr', 'null', 'True', 'False', 'None', 'and', 'or', 'not', 'in', 'is',
  'import', 'from', 'as', 'def', 'lambda', 'pass', 'raise', 'with', 'yield', 'assert', 'del', 'global',
  'public', 'private', 'protected', 'class', 'struct', 'union', 'enum', 'namespace', 'template',
  'typename', 'using', 'virtual', 'override', 'const', 'constexpr', 'static', 'mutable', 'explicit',
  'inline', 'extern', 'friend', 'volatile', 'register', 'auto', 'async', 'await', 'let', 'var',
  'function', 'export', 'default', 'extends', 'implements', 'interface', 'package', 'final', 'void',
]

const TYPE_WORDS = [
  'int', 'long', 'short', 'char', 'float', 'double', 'bool', 'void', 'size_t', 'ssize_t', 'unsigned',
  'signed', 'string', 'std', 'vector', 'map', 'set', 'list', 'deque', 'queue', 'stack', 'array',
  'pair', 'tuple', 'unique_ptr', 'shared_ptr', 'weak_ptr', 'atomic', 'thread', 'mutex', 'lock_guard',
  'condition_variable', 'ostream', 'istream', 'fstream', 'stringstream', 'cout', 'cin', 'cerr', 'endl',
  'self', 'object', 'dict', 'str', 'bytes', 'file', 'Exception',
]

const KEYWORDS = new Set(COMMON_KEYWORDS)
const TYPES = new Set(TYPE_WORDS)

function languageOf(hint, code) {
  const value = String(hint || '').toLowerCase()
  if (value === 'python' || value === 'py') return 'python'
  if (value === 'c') return 'c'
  if (value === 'cpp' || value === 'c++') return 'cpp'
  const text = String(code || '')
  if (/\bdef\s+\w+\s*\(|\bprint\s*\(|^\s*import\s+\w+/m.test(text)) return 'python'
  if (/#include\s*<|std::|cout\s*<</.test(text)) return 'cpp'
  if (/\bprintf\s*\(|#include\s*</.test(text)) return 'c'
  return 'cpp'
}

function commentsPattern(language) {
  return language === 'python' ? '#[^\\n]*' : '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/'
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function tokenize(code, language) {
  const pattern = new RegExp(
    '(' + commentsPattern(language) + ')'
    + '|("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\')'
    + '|(\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b)'
    + '|^[ \\t]*#[A-Za-z_]+'
    + '|([A-Za-z_]\\w*)'
    + '|(\\s+)'
    + '|([^\\sA-Za-z0-9_]+)',
    'gm',
  )
  const tokens = []
  let index = 0
  let match
  while ((match = pattern.exec(code)) !== null) {
    if (match.index > index) tokens.push({ type: 'plain', text: code.slice(index, match.index) })
    const [text, comment, string, number, identifier, space, operator] = match
    if (comment) tokens.push({ type: 'comment', text })
    else if (string) tokens.push({ type: 'string', text })
    else if (number) tokens.push({ type: 'number', text })
    else if (text.startsWith('#') || /^[ \t]*#/.test(text)) tokens.push({ type: 'directive', text })
    else if (identifier) {
      if (KEYWORDS.has(identifier)) tokens.push({ type: 'keyword', text: identifier })
      else if (TYPES.has(identifier)) tokens.push({ type: 'type', text: identifier })
      else {
        const rest = code.slice(pattern.lastIndex)
        tokens.push({ type: /^\s*\(/.test(rest) ? 'function' : 'variable', text: identifier })
      }
    } else if (space) tokens.push({ type: 'plain', text: space })
    else if (operator) tokens.push({ type: 'operator', text: operator })
    else tokens.push({ type: 'plain', text })
    index = pattern.lastIndex
  }
  if (index < code.length) tokens.push({ type: 'plain', text: code.slice(index) })
  return tokens
}

/** Split highlighted tokens into lines so React can render a stable list. */
export function highlightLines(code, hint) {
  const language = languageOf(hint, code)
  const tokens = tokenize(String(code || ''), language)
  const lines = [[]]
  for (const token of tokens) {
    const parts = token.text.split('\n')
    parts.forEach((part, index) => {
      if (index > 0) lines.push([])
      if (part) lines[lines.length - 1].push({ type: token.type, text: part })
    })
  }
  return { language, lines }
}

export { languageOf as detectCodeLanguage }
