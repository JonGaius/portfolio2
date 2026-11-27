import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PersonArmsSpreadIcon, XIcon } from '@phosphor-icons/react'
import { applyA11y, readA11y, type A11y } from './a11y'
import s from './A11yMenu.module.scss'

type Opt<K extends keyof A11y> = { key: K; label: string; hint: string; choices: [A11y[K], string][] }
const OPTIONS: (Opt<'hand'> | Opt<'motion'> | Opt<'text'> | Opt<'cursor'>)[] = [
  {
    key: 'hand',
    label: 'Hand',
    hint: 'controls move to your thumb',
    choices: [
      ['right', 'right-handed'],
      ['left', 'left-handed'],
    ],
  },
  {
    key: 'motion',
    label: 'Motion',
    hint: 'fewer animations',
    choices: [
      ['full', 'full'],
      ['reduce', 'reduced'],
    ],
  },
  {
    key: 'text',
    label: 'Text size',
    hint: 'bigger type everywhere',
    choices: [
      ['normal', 'normal'],
      ['large', 'large'],
    ],
  },
  {
    key: 'cursor',
    label: 'Cursor',
    hint: 'use your system cursor',
    choices: [
      ['custom', '{ • }'],
      ['native', 'system'],
    ],
  },
]

/** bouton d'accessibilité (coin bas, côté de la main choisie) + panneau d'options */
export function A11yMenu() {
  const [prefs, setPrefs] = useState<A11y>(readA11y)
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => applyA11y(prefs), [prefs])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopPropagation(), setOpen(false))
    const onDown = (e: PointerEvent) => !panel.current?.parentElement?.contains(e.target as Node) && setOpen(false)
    addEventListener('keydown', onKey, true)
    addEventListener('pointerdown', onDown)
    return () => {
      removeEventListener('keydown', onKey, true)
      removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const set = <K extends keyof A11y>(k: K, v: A11y[K]) => setPrefs((p) => ({ ...p, [k]: v }))

  return (
    <div className={s.root}>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            className={s.panel}
            role="dialog"
            aria-label="Accessibility"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className={s.head}>
              accessibility
              <button aria-label="Close" onClick={() => setOpen(false)}>
                <XIcon />
              </button>
            </p>
            {OPTIONS.map((o) => (
              <div key={o.key} className={s.row}>
                <p className={s.label}>
                  {o.label} <span>{o.hint}</span>
                </p>
                <div className={s.seg} role="radiogroup" aria-label={o.label}>
                  {o.choices.map(([v, t]) => (
                    <button
                      key={v}
                      role="radio"
                      aria-checked={prefs[o.key] === v}
                      data-on={prefs[o.key] === v || undefined}
                      onClick={() => set(o.key, v as never)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <button className={s.toggle} aria-label="Accessibility options" aria-expanded={open} onClick={() => setOpen((o) => !o)} data-open={open || undefined}>
        <PersonArmsSpreadIcon weight="bold" />
      </button>
    </div>
  )
}
