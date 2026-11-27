import { FrameCornersIcon, HandIcon, MoonIcon, NavigationArrowIcon, SunIcon, TextTIcon } from '@phosphor-icons/react'
import { Logo } from '@/components/Logo'
import { useTheme } from '@/lib/theme'
import s from './WorkUiux.module.scss'

/** the tool bar: the .Ꝁ monogram (no third-party logo), tools, document name, theme */
export function Toolbar() {
  const { theme, toggle } = useTheme()
  return (
    <div className={s.toolbar} data-panel>
      <div className={s.tools}>
        <Logo className={s.logo} aria-hidden />
        <span className={`${s.tool} ${s.toolOn}`} title="Move (V)">
          <NavigationArrowIcon weight="fill" />
        </span>
        <span className={s.tool} title="Frame (F)">
          <FrameCornersIcon />
        </span>
        <span className={s.tool} title="Text (T)">
          <TextTIcon />
        </span>
        <span className={s.tool} title="Hand (H)">
          <HandIcon />
        </span>
      </div>
      <p className={s.docName}>
        ui-ux <span>/ drafts</span>
      </p>
      <div className={s.toolsRight}>
        <button
          className={s.themeBtn}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          onClick={(e) => toggle({ x: e.clientX, y: e.clientY })}
        >
          {theme === 'dark' ? <MoonIcon /> : <SunIcon />} {theme === 'dark' ? 'slate' : 'paper'}
        </button>
        <span className={s.zoom}>100%</span>
      </div>
    </div>
  )
}
