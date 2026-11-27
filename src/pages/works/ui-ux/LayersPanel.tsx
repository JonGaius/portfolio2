import { FrameCornersIcon, ImageSquareIcon, TextTIcon } from '@phosphor-icons/react'
import { uiuxProjects } from '@/content/uiux'
import { imageId, titleId } from './canvas'
import s from './WorkUiux.module.scss'

type Props = {
  selected: string | null
  /** the project unfolded in the list */
  openPage: string | null
  onTogglePage: (slug: string) => void
  onSelectLayer: (slug: string, id: string) => void
}

/** the left panel: one page per project, its layers (title, images) when unfolded */
export function LayersPanel({ selected, openPage, onTogglePage, onSelectLayer }: Props) {
  return (
    <aside className={s.layers} data-panel>
      <p className={s.panelHead}>Pages</p>
      {uiuxProjects.map((p) => (
        <div key={p.slug} className={s.page2}>
          <button className={s.pageBtn} data-open={openPage === p.slug || undefined} onClick={() => onTogglePage(p.slug)}>
            <FrameCornersIcon className={s.frameIcon} /> {p.title}
            <span className={s.pageCount}>{p.images.length}</span>
          </button>
          {openPage === p.slug && (
            <ul>
              {[titleId(p.slug), ...p.images.map((_, i) => imageId(p.slug, i))].map((id) => {
                const isTitle = id.endsWith(':title')
                return (
                  <li key={id}>
                    <button className={s.layerBtn} data-on={selected === id || undefined} onClick={() => onSelectLayer(p.slug, id)}>
                      {isTitle ? <TextTIcon /> : <ImageSquareIcon />} {isTitle ? 'title' : p.images[Number(id.split(':img')[1])].label}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      ))}
    </aside>
  )
}
