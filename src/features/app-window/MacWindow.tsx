import { forwardRef, type ReactNode } from 'react'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import s from './MacWindow.module.scss'

type Props = {
  title: string
  zoomed: boolean
  onZoom: () => void
  onClose: () => void
  onMinimize: () => void
  children: ReactNode
  className?: string
}

/** fenêtre macOS (feux tricolores, titre, « ← cd .. ») — jiro et suivantes */
export const MacWindow = forwardRef<HTMLDivElement, Props>(function MacWindow(
  { title, zoomed, onZoom, onClose, onMinimize, children, className = '' },
  ref,
) {
  return (
    <div ref={ref} className={`${s.window} ${className}`} data-zoomed={zoomed || undefined}>
      <div className={s.titlebar} onDoubleClick={onZoom}>
        <div className={s.lights}>
          <button className={s.red} aria-label="Close" title="close" onClick={onClose} />
          <button className={s.yellow} aria-label="Minimize" title="minimize" onClick={onMinimize} />
          <button className={s.green} aria-label="Zoom" title="zoom" onClick={onZoom} />
        </div>
        <p className={s.title}>{title}</p>
        <button className={s.back} onClick={onClose} title="back to the terminal (esc)">
          <ArrowLeftIcon /> cd .. <kbd>esc</kbd>
        </button>
      </div>
      <div className={s.content}>{children}</div>
    </div>
  )
})
