import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export function FadeIn({
  children,
  delay = 0,
  className,
  ...rest
}: {
  children: ReactNode
  delay?: number
  className?: string
  'data-exit'?: boolean
}) {
  return (
    <motion.div
      className={className}
      {...rest}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
