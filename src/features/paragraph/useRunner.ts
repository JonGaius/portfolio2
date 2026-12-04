import { useCallback, useEffect, useRef, useState } from 'react'
import type { Stream } from './run.js'

export type Line = { stream: Stream; text: string }
export type RunState = { running: boolean; status: number | null; ms: number | null }

/** how long a program may run before the playground stops it */
const LIMIT_MS = 6000

/**
 * Runs Paragraph programs in a Web Worker (./worker.js): the lexer, parser and checker of the compiler,
 * then the interpreter. A program that runs too long is stopped (the worker is thrown away).
 */
export function useRunner() {
  const worker = useRef<Worker | null>(null)
  const timer = useRef<number>(0)
  const [lines, setLines] = useState<Line[]>([])
  const [state, setState] = useState<RunState>({ running: false, status: null, ms: null })

  const stop = useCallback((message?: string) => {
    worker.current?.terminate()
    worker.current = null
    clearTimeout(timer.current)
    if (message) setLines((l) => [...l, { stream: 'note', text: message }])
    setState((s) => ({ ...s, running: false }))
  }, [])

  useEffect(() => () => stop(), [stop])

  const run = useCallback(
    (source: string, file: string) => {
      stop()
      setLines([])
      setState({ running: true, status: null, ms: null })
      const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
      worker.current = w
      w.onmessage = (e: MessageEvent) => {
        if (e.data.type === 'out') {
          const chunks = e.data.chunks as [Stream, string][]
          setLines((l) => {
            const next = [...l]
            for (const [stream, text] of chunks) {
              for (const line of text.replace(/\n$/, '').split('\n')) next.push({ stream, text: line })
            }
            return next.length > 3000 ? next.slice(next.length - 3000) : next
          })
        } else if (e.data.type === 'done') {
          clearTimeout(timer.current)
          w.terminate()
          worker.current = null
          setState({ running: false, status: e.data.status, ms: e.data.ms })
        }
      }
      w.onerror = (e) => stop(`the playground failed: ${e.message}`)
      timer.current = window.setTimeout(() => stop(`stopped after ${LIMIT_MS / 1000} s — an endless loop?`), LIMIT_MS)
      w.postMessage({ source, file })
    },
    [stop],
  )

  const clear = useCallback(() => setLines([]), [])
  return { lines, state, run, stop, clear }
}
