import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import s from './DualBack.module.scss'

/** bouton retour réservé aux appareils à deux écrans : posé en haut de l'écran de gauche */
export function DualBack({ app }: { app: string }) {
  return (
    <Link to="/my-works" className={s.back}>
      <ArrowLeftIcon /> cd .. <span>· {app}</span>
    </Link>
  )
}
