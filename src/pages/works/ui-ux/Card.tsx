import { motion } from 'framer-motion'
import { imageId, useCanvas, type Project, type ProjectImage } from './canvas'
import { Item } from './Item'
import s from './WorkUiux.module.scss'

/** an image of the canvas: drops onto the page when scrolled into view, then moves and rotates */
export function Card({ project, img, i, rest, delay }: { project: Project; img: ProjectImage; i: number; rest: number; delay: number }) {
  const { canvas } = useCanvas()
  return (
    <motion.div
      initial={{ opacity: 0, y: 120, rotate: rest * 5 }}
      whileInView={{ opacity: 1, y: 0, rotate: rest }}
      viewport={{ root: canvas, once: true, amount: 0.2 }}
      transition={{ type: 'spring', stiffness: 90, damping: 14, delay }}
    >
      <Item id={imageId(project.slug, i)} name={img.label}>
        <figure className={s.card} data-dark={img.dark || undefined}>
          {img.src ? (
            <img src={img.src} alt={img.label} draggable={false} loading="lazy" style={{ aspectRatio: img.ratio ?? 4 / 3 }} />
          ) : (
            <span className={s.artboard} style={{ aspectRatio: img.ratio ?? 4 / 3 }}>
              {img.label}
            </span>
          )}
          <figcaption>{img.label}</figcaption>
        </figure>
      </Item>
    </motion.div>
  )
}
