import { useEffect, useState } from 'react'
import { useMotionValueEvent } from 'framer-motion'
import { ArrowCounterClockwiseIcon, ArrowsOutIcon } from '@phosphor-icons/react'
import { parseImg, type Layer } from './canvas'
import s from './WorkUiux.module.scss'

/** the right panel ("Design"): live values of the selected layer */
export function PropsPanel({ layer, onReset, onView }: { layer: Layer | undefined; onReset: (id: string) => void; onView: (id: string) => void }) {
  return (
    <aside className={s.props} data-panel>
      <p className={s.panelHead}>Design</p>
      {layer ? (
        <>
          <Values layer={layer} onReset={() => onReset(layer.id)} />
          {parseImg(layer.id) && (
            <button className={s.viewBtn} onClick={() => onView(layer.id)}>
              <ArrowsOutIcon /> view large <kbd>⏎</kbd>
            </button>
          )}
        </>
      ) : (
        <p className={s.empty}>Select a layer on the canvas — then drag it, or rotate it with the handle.</p>
      )}
    </aside>
  )
}

const round = (n: number) => Math.round(n)

function Values({ layer, onReset }: { layer: Layer; onReset: () => void }) {
  const [v, setV] = useState({ x: layer.x.get(), y: layer.y.get(), r: layer.rotate.get() })
  const [size, setSize] = useState({ w: 0, h: 0 })
  useMotionValueEvent(layer.x, 'change', (x) => setV((o) => ({ ...o, x })))
  useMotionValueEvent(layer.y, 'change', (y) => setV((o) => ({ ...o, y })))
  useMotionValueEvent(layer.rotate, 'change', (r) => setV((o) => ({ ...o, r })))
  useEffect(() => {
    setV({ x: layer.x.get(), y: layer.y.get(), r: layer.rotate.get() })
    const el = layer.el
    if (el) setSize({ w: el.offsetWidth, h: el.offsetHeight })
  }, [layer])
  return (
    <div className={s.propsBody}>
      <p className={s.layerName}>{layer.name}</p>
      <div className={s.grid}>
        <label>
          <span>X</span>
          {round(v.x)}
        </label>
        <label>
          <span>Y</span>
          {round(v.y)}
        </label>
        <label>
          <span>W</span>
          {size.w}
        </label>
        <label>
          <span>H</span>
          {size.h}
        </label>
        <label className={s.wide}>
          <span>↻</span>
          {round(v.r)}°
        </label>
      </div>
      <button className={s.reset} onClick={onReset}>
        <ArrowCounterClockwiseIcon /> reset position <kbd>R</kbd>
      </button>
      <p className={s.undoHint}>
        undo <kbd>⌘Z</kbd> · redo <kbd>⌘⇧Z</kbd>
      </p>
    </div>
  )
}
