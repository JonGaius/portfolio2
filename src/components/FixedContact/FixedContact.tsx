import { motion } from 'framer-motion'
import { Contact } from '@/components/Contact'
import s from './FixedContact.module.scss'

/** Contact fixé en bas de l'écran sur les pages intérieures */
export function FixedContact() {
  return (
    <motion.div
      className={s.fixed}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.8, delay: 1.2, ease: [0.22, 1, 0.36, 1] } }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      {/* voile : le texte qui défile dessous se floute progressivement */}
      <div className={s.veil} aria-hidden />
      <Contact className={s.contact} data-exit />
    </motion.div>
  )
}
