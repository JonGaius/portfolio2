/** A small Python highlighter for the smolbrain demos: enough for short, well-formed programs. */

export type Piece = { text: string; kind?: 'keyword' | 'text' | 'number' | 'comment' | 'call' | 'library' }

const KEYWORDS = new Set(['import', 'from', 'as', 'for', 'in', 'if', 'else', 'return', 'def', 'print', 'True', 'False', 'None'])

const TOKEN = /(#.*$)|("(?:[^"\\]|\\.)*")|(\b\d[\d_.]*\b)|(\b[A-Za-z_]\w*\b)|(\s+)|([^\sA-Za-z_\d"#]+)/gm

export function highlight(code: string): Piece[] {
  const pieces: Piece[] = []
  for (const m of code.matchAll(TOKEN)) {
    const [text, comment, str, num, word] = m
    if (comment) pieces.push({ text, kind: 'comment' })
    else if (str) pieces.push({ text, kind: 'text' })
    else if (num) pieces.push({ text, kind: 'number' })
    else if (word) {
      const next = code[m.index! + text.length]
      if (KEYWORDS.has(word)) pieces.push({ text, kind: 'keyword' })
      else if (word === 'sb' || word === 'smolbrain') pieces.push({ text, kind: 'library' })
      else if (next === '(') pieces.push({ text, kind: 'call' })
      else pieces.push({ text })
    } else pieces.push({ text })
  }
  return pieces
}
