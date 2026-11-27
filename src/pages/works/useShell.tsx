import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { go } from '@/features/navigation/nav'
import { prefersReducedMotion } from '@/lib/gsap'
import s from '@/features/terminal/Terminal.module.scss'
import { execute, type ShellApi } from './commands'
import { Prompt } from './output'
import { complete, focusField, sleep } from './shell'

type Entry = { id: number; node: ReactNode; className?: string }

/**
 * The state of jksh: printed lines, the input, the history — and what runs a command,
 * types one by itself (clicks), and handles the keyboard (⏎, ↑↓, Tab, ctrl+l).
 */
export function useShell() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [input, setInput] = useState('')
  const [ready, setReady] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const hIndex = useRef(-1)
  const seq = useRef(0)
  const out = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  /** false once the page is leaving: nothing is printed anymore */
  const alive = useRef(true)
  /** a command is typing itself, or ASCII art is printing: the input is locked */
  const typing = useRef(false)
  const readyRef = useRef(false)
  // printed nodes (clickable folders…) always call the current version
  const runTypedRef = useRef<(cmd: string) => void>(() => {})

  const print = useCallback((node: ReactNode, className?: string) => {
    if (!alive.current) return
    setEntries((e) => [...e, { id: ++seq.current, node, className }])
  }, [])
  const clear = useCallback(() => setEntries([]), [])

  // always show the last line
  useLayoutEffect(() => {
    const el = out.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries, ready])

  /** prints ASCII art line by line, like a printer */
  const drawAscii = useCallback(
    async (lines: string[]) => {
      typing.current = true
      for (const l of lines) {
        print(<span>{l || ' '}</span>, s.asciiLine)
        await sleep(prefersReducedMotion() ? 0 : 18)
      }
      typing.current = false
    },
    [print],
  )

  /** columns available (a cell is about 0.6 × the font size) */
  const columns = useCallback(() => {
    const el = out.current
    return el ? Math.floor((el.clientWidth - 24) / (parseFloat(getComputedStyle(el).fontSize) * 0.6)) : 80
  }, [])

  const run = useCallback(
    (raw: string) => {
      const line = raw.trim()
      print(
        <>
          <Prompt />
          <span className={s.cmd}>{raw}</span>
        </>,
      )
      if (!line) return
      setHistory((h) => [...h, line])
      hIndex.current = -1
      const api: ShellApi = {
        print,
        clear,
        history,
        open: (path, delay) => void setTimeout(() => go(path), delay),
        runTyped: (cmd) => runTypedRef.current(cmd),
        drawAscii: (lines) => void drawAscii(lines),
        columns,
      }
      execute(line, api)
    },
    [print, clear, history, drawAscii, columns],
  )

  /** types a command into the (visible) input, then runs it — for clicks */
  const runTyped = useCallback(
    async (cmd: string) => {
      if (typing.current || !readyRef.current) return
      typing.current = true
      focusField(field.current)
      for (let i = 1; i <= cmd.length; i++) {
        setInput(cmd.slice(0, i))
        await sleep(prefersReducedMotion() ? 0 : 38)
      }
      await sleep(140)
      setInput('')
      typing.current = false
      run(cmd)
    },
    [run],
  )
  runTypedRef.current = runTyped

  /** the boot is over: the prompt accepts input */
  const markReady = useCallback(() => {
    readyRef.current = true
    setReady(true)
    focusField(field.current)
  }, [])

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!ready || typing.current) return e.preventDefault()
    if (e.key === 'Enter') {
      run(input)
      setInput('')
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      if (!history.length) return
      const dir = e.key === 'ArrowUp' ? -1 : 1
      let i = hIndex.current === -1 ? history.length : hIndex.current
      i = Math.min(history.length, Math.max(0, i + dir))
      hIndex.current = i === history.length ? -1 : i
      setInput(i === history.length ? '' : history[i])
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const c = complete(input)
      if (c && 'value' in c) setInput(c.value)
      else if (c) print(<span className={s.dimText}>{c.options.join('   ')}</span>)
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      clear()
    }
  }

  const onInput = (value: string) => {
    if (!typing.current) setInput(value)
  }

  return {
    entries,
    input,
    ready,
    out,
    field,
    alive,
    print,
    clear,
    run,
    runTyped: (cmd: string) => runTypedRef.current(cmd),
    markReady,
    onKeyDown,
    onInput,
  }
}
