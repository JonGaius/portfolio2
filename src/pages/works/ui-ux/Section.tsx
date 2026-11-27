import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { titleId, useCanvas, type Project } from './canvas'
import { FREE_MAX, slotsFor, TILTS } from './layout'
import { Card } from './Card'
import { Item } from './Item'
import s from './WorkUiux.module.scss'

/** a section = a project: frame name, title, description, freely placed images */
export function Section({ project, index }: { project: Project; index: number }) {
  const { canvas } = useCanvas()
  const n = project.images.length
  const slots = slotsFor(n)
  const free = n <= FREE_MAX
  const rows = n <= 4 ? 1 : Math.ceil(n / 4)
  // vertical positions in rem (not %): the board's height can then follow its content
  const base = rows * (n <= 4 ? 30 : 26)
  const board = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = board.current
    if (!el || !free) return
    // height = bottom of the lowest card (+ margin) — phone screens no longer overflow
    const measure = () => {
      let max = 0
      el.querySelectorAll<HTMLElement>('[data-slot]').forEach((sl) => (max = Math.max(max, sl.offsetTop + sl.offsetHeight)))
      setHeight(max + 48)
    }
    measure()
    const ro = new ResizeObserver(measure)
    el.querySelectorAll('[data-slot]').forEach((sl) => ro.observe(sl))
    return () => ro.disconnect()
  }, [free])

  return (
    <section className={s.section} data-section={project.slug}>
      <p className={s.frameName}>
        <span>#</span> frame {String(index + 1).padStart(2, '0')} — {project.slug}
      </p>
      <Item id={titleId(project.slug)} name="title" className={s.titleItem}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ root: canvas, once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className={s.title}>{project.title}</h2>
          <p className={s.desc}>{project.description}</p>
        </motion.div>
      </Item>

      {free ? (
        <div ref={board} className={s.board} style={{ height: height ?? `${base}rem` }}>
          {project.images.map((img, i) => {
            const sl = slots[i]
            return (
              <div key={i} className={s.slot} data-slot style={{ left: `${sl.l}%`, top: `${(sl.t / 100) * base}rem`, width: `${sl.w}%` }}>
                <Card project={project} img={img} i={i} rest={sl.r} delay={i * 0.08} />
              </div>
            )
          })}
        </div>
      ) : (
        <div className={s.flow}>
          {project.images.map((img, i) => (
            <div key={i} className={s.flowItem}>
              <Card project={project} img={img} i={i} rest={TILTS[i % TILTS.length]} delay={(i % 3) * 0.07} />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
