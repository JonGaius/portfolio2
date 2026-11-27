import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { navState, travel } from './nav'
import s from './BackHome.module.scss'

/** ←.Ꝁ — le logo de la home qui a glissé à gauche (layoutId partagé) */
export function BackHome() {
  const direct = navState.prev === null // arrivée directe sur une page intérieure
  return (
    <motion.div className={s.wrap} initial="hidden" animate="show" exit="hidden">
      <Link to="/" className={s.link} aria-label="Back to home" data-magnetic>
        <motion.span
          className={s.arrow}
          data-exit
          variants={{
            hidden: { opacity: 0, x: 18, transition: { duration: 0.3 } },
            show: { opacity: 1, x: 0, transition: { duration: 0.7, delay: direct ? 0.2 : 0.75, ease: [0.22, 1, 0.36, 1] } },
          }}
        >
          ←
        </motion.span>
        <motion.span
          layoutId="logo"
          transition={{ layout: travel }}
          className={s.logoWrap}
          initial={direct ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
        >
          <Logo className={s.logo} />
        </motion.span>
      </Link>
    </motion.div>
  )
}
