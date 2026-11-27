import { useEffect, useRef, useState, type ElementType } from 'react'
import { prefersReducedMotion } from '../lib/gsap'

type Props = {
  text: string
  as?: ElementType
  className?: string
  delay?: number // ms
  speed?: number // ms / caractère
  caret?: string
  /** préfixe affiché tel quel (ex. "> ") */
  prefix?: string
  'data-exit'?: boolean
}

/** Texte tapé caractère par caractère, avec un caret qui clignote ensuite. */
export function TypeLine({ text, as: Tag = 'h1', className, delay = 250, speed = 55, caret = '▍', prefix = '', ...rest }: Props) {
  const [n, setN] = useState(() => (prefersReducedMotion() ? text.length : 0))
  const timer = useRef<number>(0)

  useEffect(() => {
    if (prefersReducedMotion()) return
    let i = 0
    const tick = () => {
      i++
      setN(i)
      // petite irrégularité humaine
      if (i < text.length) timer.current = window.setTimeout(tick, speed * (0.6 + Math.random() * 0.9))
    }
    timer.current = window.setTimeout(tick, delay)
    return () => clearTimeout(timer.current)
  }, [text, delay, speed])

  return (
    <Tag className={className} aria-label={prefix + text} {...rest}>
      <span aria-hidden>
        {prefix}
        {text.slice(0, n)}
        <span className="caret" style={{ fontWeight: 300, marginLeft: '0.04em' }}>
          {caret}
        </span>
      </span>
    </Tag>
  )
}
