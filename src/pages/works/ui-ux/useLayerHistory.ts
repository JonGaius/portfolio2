import { useCallback, useRef, type RefObject } from 'react'
import type { MotionValue } from 'framer-motion'
import { gsap } from '@/lib/gsap'
import type { Layer } from './canvas'

type Snap = { id: string; x: number; y: number; r: number }

/**
 * Undo / redo for the canvas: ⌘Z / Ctrl+Z undoes, ⌘⇧Z / Ctrl+Y redoes, R resets a layer.
 * A snapshot is taken when a layer is grabbed; a click that moved nothing leaves no entry.
 */
export function useLayerHistory(layers: RefObject<Map<string, Layer>>, select: (id: string) => void) {
  const undoStack = useRef<Snap[]>([])
  const redoStack = useRef<Snap[]>([])

  const snap = useCallback(
    (id: string): Snap | null => {
      const l = layers.current.get(id)
      return l ? { id, x: l.x.get(), y: l.y.get(), r: l.rotate.get() } : null
    },
    [layers],
  )

  const record = useCallback(
    (id: string) => {
      const sn = snap(id)
      if (!sn) return
      undoStack.current.push(sn)
      if (undoStack.current.length > 100) undoStack.current.shift()
      // on release: a plain click (nothing moved) leaves no empty entry in the history
      const settle = () => {
        removeEventListener('pointerup', settle)
        requestAnimationFrame(() => {
          const now = snap(id)
          const top = undoStack.current[undoStack.current.length - 1]
          if (now && top === sn && Math.abs(now.x - sn.x) + Math.abs(now.y - sn.y) + Math.abs(now.r - sn.r) < 0.5) undoStack.current.pop()
          else redoStack.current = []
        })
      }
      addEventListener('pointerup', settle)
    },
    [snap],
  )

  /** animates a layer to a given state */
  const animateTo = (id: string, target: { x: number; y: number; r: number }) => {
    const l = layers.current.get(id)
    if (!l) return
    const pairs: [MotionValue<number>, number][] = [
      [l.x, target.x],
      [l.y, target.y],
      [l.rotate, target.r],
    ]
    pairs.forEach(([mv, to]) => {
      const o = { v: mv.get() }
      gsap.to(o, { v: to, duration: 0.55, ease: 'expo.out', overwrite: true, onUpdate: () => mv.set(o.v) })
    })
  }

  const move = (from: RefObject<Snap[]>, to: RefObject<Snap[]>) => {
    const target = from.current.pop()
    if (!target) return
    const now = snap(target.id)
    if (now) to.current.push(now)
    select(target.id)
    animateTo(target.id, target)
  }
  const undo = () => move(undoStack, redoStack)
  const redo = () => move(redoStack, undoStack)

  /** back to the layer's original place, with a little bounce */
  const reset = (id: string) => {
    const l = layers.current.get(id)
    if (!l) return
    record(id)
    for (const mv of [l.x, l.y, l.rotate]) {
      const o = { v: mv.get() }
      gsap.to(o, { v: 0, duration: 0.6, ease: 'elastic.out(1, 0.6)', onUpdate: () => mv.set(o.v) })
    }
  }

  return { record, undo, redo, reset }
}
