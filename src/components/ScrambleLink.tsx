import { forwardRef, useRef, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { gsap, SCRAMBLE_CHARS, prefersReducedMotion } from '../lib/gsap'

type Props = Omit<LinkProps, 'children'> & { text: string; children?: ReactNode }

/** Lien façon terminal : le texte se « re-compile » au survol. */
export const ScrambleLink = forwardRef<HTMLAnchorElement, Props>(function ScrambleLink(
  { text, children, onMouseEnter, onFocus, ...rest },
  ref,
) {
  const label = useRef<HTMLSpanElement>(null)

  const scramble = () => {
    if (!label.current || prefersReducedMotion()) return
    gsap.to(label.current, {
      duration: 0.6,
      ease: 'none',
      overwrite: true,
      scrambleText: { text, chars: SCRAMBLE_CHARS, revealDelay: 0.15, speed: 0.6 },
    })
  }

  return (
    <Link
      ref={ref}
      aria-label={text}
      onMouseEnter={(e) => (scramble(), onMouseEnter?.(e))}
      onFocus={(e) => (scramble(), onFocus?.(e))}
      {...rest}
    >
      <span ref={label} aria-hidden data-label>
        {text}
      </span>
      {children}
    </Link>
  )
})
