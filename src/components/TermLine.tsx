import type { ReactNode } from 'react'
import s from '../pages/Works.module.scss'

/** ligne de commande du terminal : `jonathan@gaius <dir> % <commande>` */
export function TermCmd({ dir, children, typed }: { dir: string; children?: ReactNode; typed?: string }) {
  return (
    <p className={s.line} data-term="cmd" data-text={typed} data-exit>
      <span className={s.host}>jonathan@gaius</span> <span className={s.dir}>{dir}</span>{' '}
      <span className={s.sigil}>%</span> <span className={s.cmd} data-typed>{typed ?? children}</span>
    </p>
  )
}

/** sortie du terminal */
export function TermOut({ children, dim }: { children: ReactNode; dim?: boolean }) {
  return (
    <p className={`${s.line} ${dim ? s.dimLine : ''}`} data-term="out" data-exit>
      {children}
    </p>
  )
}
