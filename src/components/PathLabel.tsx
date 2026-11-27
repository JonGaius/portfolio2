import { motion } from 'framer-motion'
import { navState, travel } from '../lib/nav'

type Props = {
  to: string
  text: string
  suffix?: string
  className?: string
  /** false : pas de vol depuis la nav (ex. my-papers, qui arrive en tournant la page) */
  shared?: boolean
}

/**
 * Le petit « ./who-am-i » en haut de page — même layoutId que l'entrée de nav
 * de la home : c'est le même élément qui a voyagé.
 */
export function PathLabel({ to, text, suffix, className, shared = true }: Props) {
  const fromHome = shared && navState.prev === '/'
  return (
    <p className={className}>
      <motion.span
        layoutId={shared ? `path-${to}` : undefined}
        transition={{ layout: travel, fontWeight: { duration: 0.8, delay: 0.2 } }}
        style={{ display: 'inline-block' }}
        initial={fromHome ? { fontWeight: 700 } : { opacity: 0 }}
        animate={{ fontWeight: 400, opacity: 1 }}
      >
        {text}
      </motion.span>
      {suffix && (
        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: fromHome ? 1 : 0.2 }}>
          {suffix}
        </motion.span>
      )}
    </p>
  )
}
