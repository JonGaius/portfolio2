import { useEffect, useRef } from 'react'
import s from './TopScrim.module.scss'

/**
 * Voile en dégradé en haut de l'écran, sous le bouton retour et `--theme=…` :
 * quand le texte défile dessous, ils restent lisibles. N'apparaît qu'une fois la page défilée,
 * et seulement quand le bouton retour est en haut (écrans de moins de 1320 px).
 */
export function TopScrim() {
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const update = () => {
      if (el.current) el.current.dataset.on = scrollY > 12 ? 'true' : 'false'
    }
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])
  return <div ref={el} className={s.scrim} data-on="false" aria-hidden />
}
