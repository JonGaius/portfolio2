import { AnimatePresence, motion } from 'framer-motion'
import { CaretLeftIcon, CaretRightIcon, XIcon } from '@phosphor-icons/react'
import { parseImg } from './canvas'
import s from './WorkUiux.module.scss'

/** an image full size, with ← → between the project's images */
export function Lightbox({ preview, onClose, onStep }: { preview: string | null; onClose: () => void; onStep: (d: number) => void }) {
  const cur = parseImg(preview)
  const img = cur?.project.images[cur.i]
  const count = cur ? cur.project.images.filter((x) => x.src).length : 0
  return (
    <AnimatePresence>
      {cur && img && (
        <motion.div
          key="preview"
          className={s.lightbox}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
        >
          <motion.figure
            key={preview}
            className={s.lbFigure}
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <img src={img.src} alt={img.label} />
            <figcaption>
              <span>
                {cur.project.title} — {img.label}
              </span>
              <span className={s.lbCount}>
                {cur.i + 1} / {cur.project.images.length}
              </span>
            </figcaption>
          </motion.figure>
          {count > 1 && (
            <>
              <button
                className={`${s.lbNav} ${s.lbPrev}`}
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation()
                  onStep(-1)
                }}
              >
                <CaretLeftIcon />
              </button>
              <button
                className={`${s.lbNav} ${s.lbNext}`}
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation()
                  onStep(1)
                }}
              >
                <CaretRightIcon />
              </button>
            </>
          )}
          <button className={s.lbClose} aria-label="Close preview" onClick={onClose}>
            <XIcon /> <kbd>esc</kbd>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
