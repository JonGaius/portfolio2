import { useCallback, useEffect, useRef, useState } from 'react'
import type { Demo } from '@/content/smolbrain'
import { prefersReducedMotion } from '@/lib/gsap'

/**
 * Replays what a demo printed on a real run: line after line, the answers of the language model
 * typed out, then the pictures of a dream one after the other, in place. Nothing is computed here:
 * smolbrain is Python, and the browser only replays its output.
 */
export function useReplay() {
  const [lines, setLines] = useState<{ text: string; kind?: 'dim' }[]>([])
  const [frame, setFrame] = useState<number | null>(null)
  const [running, setRunning] = useState(false)
  const timers = useRef<number[]>([])

  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setRunning(false)
  }, [])

  const play = useCallback(
    (demo: Demo) => {
      stop()
      setLines([])
      setFrame(null)
      const frames = demo.frames?.frames.length ?? 0

      // reduced motion: everything at once, last picture shown
      if (prefersReducedMotion()) {
        setLines(demo.output.map(({ text, kind }) => ({ text, kind })))
        setFrame(frames ? frames - 1 : null)
        return
      }

      setRunning(true)
      const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
      let t = 250
      demo.output.forEach(({ text, kind, wait, type }) => {
        t += wait
        if (!type || !text) {
          at(t, () => setLines((l) => [...l, { text, kind }]))
          return
        }
        // typed out, a few letters at a time, like a model writing
        at(t, () => setLines((l) => [...l, { text: '', kind }]))
        for (let i = 3; i < text.length + 3; i += 3) {
          t += 22
          const shown = text.slice(0, i)
          at(t, () => setLines((l) => [...l.slice(0, -1), { text: shown, kind }]))
        }
      })
      for (let i = 0; i < frames; i++) {
        t += i === 0 ? 400 : 520
        at(t, () => setFrame(i))
      }
      at(t + 100, () => setRunning(false))
    },
    [stop],
  )

  useEffect(() => stop, [stop])

  return { lines, frame, running, play, stop }
}
