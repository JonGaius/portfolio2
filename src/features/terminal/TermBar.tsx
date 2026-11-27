import { Link } from 'react-router-dom'
import s from './TermBar.module.scss'

/**
 * Barre de fenêtre du terminal : × pour fermer (retour home, extinction CRT),
 * titre au centre, et un « cd .. » optionnel pour remonter d'un dossier.
 */
export function TermBar({ title, up }: { title: string; up?: string }) {
  return (
    <header className={s.bar} data-exit>
      <div className={s.left}>
        {/* croix dessinée en CSS (::before / ::after) */}
        <Link to="/" className={s.close} aria-label="Close the terminal" title="close (esc)" />
        {up && (
          <Link to={up} className={s.up}>
            ← cd ..
          </Link>
        )}
      </div>
      <p className={s.title}>{title}</p>
      <p className={s.hint}>esc</p>
    </header>
  )
}
