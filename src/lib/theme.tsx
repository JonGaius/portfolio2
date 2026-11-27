import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

export type Theme = 'dark' | 'light'

type Ctx = { theme: Theme; toggle: (origin?: { x: number; y: number }) => void }
const ThemeContext = createContext<Ctx | null>(null)

const read = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(read)

  const apply = useCallback((t: Theme) => {
    document.documentElement.dataset.theme = t
    localStorage.setItem('jk-theme', t)
    setTheme(t)
  }, [])

  const toggle = useCallback<Ctx['toggle']>(
    (origin) => {
      const next: Theme = read() === 'dark' ? 'light' : 'dark'
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!document.startViewTransition || reduce) return apply(next)

      const x = origin?.x ?? innerWidth - 40
      const y = origin?.y ?? 40
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

      const vt = document.startViewTransition(() => flushSync(() => apply(next)))
      vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 900, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
        )
      })
    },
    [apply],
  )

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>')
  return ctx
}
