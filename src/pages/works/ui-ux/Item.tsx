import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { motion, useMotionValue } from 'framer-motion'
import { ArrowsOutIcon } from '@phosphor-icons/react'
import { useCanvas } from './canvas'
import s from './WorkUiux.module.scss'

/** an element of the canvas: draggable, rotatable with its handle, selectable */
export function Item({ id, name, children, className }: { id: string; name: string; children: ReactNode; className?: string }) {
  const { selected, select, register, record, open } = useCanvas()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useMotionValue(0)
  const ref = useRef<HTMLDivElement>(null)
  const on = selected === id

  useEffect(() => register({ id, name, x, y, rotate, el: ref.current }), [id, name, x, y, rotate, register])

  // rotation: the angle between the element's centre and the pointer
  const startRotate = (e: PointerEvent) => {
    e.stopPropagation()
    e.preventDefault()
    record(id)
    const r = ref.current!.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    const a0 = Math.atan2(e.clientY - cy, e.clientX - cx)
    const r0 = rotate.get()
    const move = (ev: globalThis.PointerEvent) => {
      let deg = r0 + ((Math.atan2(ev.clientY - cy, ev.clientX - cx) - a0) * 180) / Math.PI
      if (ev.shiftKey) deg = Math.round(deg / 15) * 15 // shift: 15° steps
      rotate.set(deg)
    }
    const up = () => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
    }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
  }

  return (
    <motion.div
      ref={ref}
      className={`${s.item} ${className ?? ''}`}
      data-selected={on || undefined}
      data-cursor="hover"
      style={{ x, y, rotate }}
      drag
      dragMomentum={false}
      onPointerDown={() => {
        select(id)
        record(id)
      }}
      whileDrag={{ scale: 1.02, zIndex: 20 }}
      onDoubleClick={() => open(id)}
    >
      {children}
      {on && (
        <span className={s.selection} aria-hidden>
          <i className={s.h1} />
          <i className={s.h2} />
          <i className={s.h3} />
          <i className={s.h4} />
          <span className={s.rotHandle} onPointerDown={startRotate} title="rotate (shift: 15°)" />
          <span className={s.nameTag}>{name}</span>
          {id.includes(':img') && (
            <button
              className={s.expand}
              aria-label="View large"
              title="view large (⏎ · double-click)"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                open(id)
              }}
            >
              <ArrowsOutIcon weight="bold" />
            </button>
          )}
        </span>
      )}
    </motion.div>
  )
}
