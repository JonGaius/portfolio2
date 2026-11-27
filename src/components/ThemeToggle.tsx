import { useRef } from 'react'
import { useTheme } from '../lib/theme'
import { gsap, SCRAMBLE_CHARS } from '../lib/gsap'
import s from './ThemeToggle.module.scss'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const label = useRef<HTMLSpanElement>(null)
  const next = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      className={s.toggle}
      data-magnetic
      aria-label={`Switch to ${next} theme`}
      onClick={(e) => {
        toggle({ x: e.clientX, y: e.clientY })
        if (label.current)
          gsap.fromTo(
            label.current,
            { scrambleText: { text: theme, chars: SCRAMBLE_CHARS } },
            { duration: 0.7, scrambleText: { text: next, chars: SCRAMBLE_CHARS } },
          )
      }}
    >
      <span className={s.key}>--theme=</span>
      <span ref={label}>{theme}</span>
    </button>
  )
}
