import { FRENCH, KEYWORDS, LIBRARY, TYPES } from './run.js'

/** a piece of the program and how it is coloured */
export type Piece = { text: string; kind?: 'comment' | 'text' | 'brace' | 'number' | 'keyword' | 'type' | 'library' | 'call' | 'literal' | 'operator' }

const LITERALS = new Set(['true', 'false', 'nothing', 'my', 'it'])

function wordKind(word: string, next: string): Piece['kind'] {
  const w = FRENCH[word] ?? word
  if (LITERALS.has(w)) return 'literal'
  if (TYPES.has(w) || /^[A-Z]/.test(w)) return 'type'
  if (KEYWORDS.has(w)) return 'keyword'
  if (LIBRARY.has(w)) return 'library'
  if (next === '(') return 'call'
  return undefined
}

/**
 * Cuts a program into coloured pieces, with the words of the real lexer: keywords, types, the words of
 * the library, and their French versions. Comments are #…#, texts "…" with {values} inside.
 */
export function highlight(source: string): Piece[] {
  const pieces: Piece[] = []
  let i = 0
  const push = (text: string, kind?: Piece['kind']) => {
    const last = pieces[pieces.length - 1]
    if (last && last.kind === kind) last.text += text
    else pieces.push({ text, kind })
  }
  while (i < source.length) {
    const c = source[i]
    if (c === '#') {
      const end = source.indexOf('#', i + 1)
      const stop = end < 0 ? source.length : end + 1
      push(source.slice(i, stop), 'comment')
      i = stop
      continue
    }
    if (c === '"') {
      let j = i + 1
      push('"', 'text')
      while (j < source.length && source[j] !== '"' && source[j] !== '\n') {
        if (source[j] === '{') {
          const close = source.indexOf('}', j)
          const stop = close < 0 ? source.length : close + 1
          push('{', 'brace')
          for (const p of highlight(source.slice(j + 1, stop - 1))) push(p.text, p.kind)
          if (close >= 0) push('}', 'brace')
          j = stop
          continue
        }
        push(source[j], 'text')
        j++
      }
      if (source[j] === '"') {
        push('"', 'text')
        j++
      }
      i = j
      continue
    }
    if (c === "'" && source[i + 2] === "'") {
      push(source.slice(i, i + 3), 'text')
      i += 3
      continue
    }
    const number = /^\d+(\.\d+)?%?/.exec(source.slice(i))
    if (number) {
      push(number[0], 'number')
      i += number[0].length
      continue
    }
    const word = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(source.slice(i))
    if (word) {
      const after = source.slice(i + word[0].length).trimStart()[0] ?? ''
      push(word[0], wordKind(word[0], after))
      i += word[0].length
      continue
    }
    if ('+-*/^=<>!~&|'.includes(c)) {
      push(c, 'operator')
      i++
      continue
    }
    push(c)
    i++
  }
  return pieces
}
