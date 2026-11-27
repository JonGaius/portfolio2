import { Link } from 'react-router-dom'
import { categories } from '@/content/works'
import s from './TermTree.module.scss'

/**
 * Barre latérale : l'arborescence de ~/my-works, façon `tree`.
 * Le dossier courant est déplié et surligné ; les autres mènent à leur page.
 */
type Props = {
  current?: string
  /** projet sélectionné dans le dossier courant */
  selected?: string
  onSelect?: (slug: string) => void
}

export function TermTree({ current, selected, onSelect }: Props) {
  return (
    <nav className={s.tree} aria-label="my-works tree">
      <p className={s.root}>~/my-works</p>
      <ul>
        {categories.map((c, i) => {
          const last = i === categories.length - 1
          const open = c.slug === current
          const files = [{ key: 'readme', name: 'README.md' }, ...(c.projects ?? []).map((p) => ({ key: p.slug, name: `${p.name}/` }))]
          const empty = !c.projects?.length
          const indent = last ? '    ' : '│   '
          return (
            <li key={c.slug} style={{ '--i': i } as React.CSSProperties}>
              <span className={s.branch}>{last ? '└── ' : '├── '}</span>
              {open ? (
                <span className={`${s.dir} ${s.current}`} aria-current="page">
                  ▾ {c.dir}
                </span>
              ) : (
                <Link to={`/my-works/${c.slug}`} className={s.dir}>
                  ▸ {c.dir}
                </Link>
              )}

              {open && (
                <ul className={s.children}>
                  {files.map((f, j) => (
                    <li key={f.key}>
                      <span className={s.branch}>
                        {indent}
                        {j === files.length - 1 && !empty ? '└── ' : '├── '}
                      </span>
                      {onSelect && f.key !== 'readme' ? (
                        <button
                          className={`${s.dir} ${s.pick}`}
                          data-selected={f.key === selected || undefined}
                          onClick={() => onSelect(f.key)}
                        >
                          {f.name}
                        </button>
                      ) : (
                        <span className={f.key === 'readme' ? s.file : s.dir}>{f.name}</span>
                      )}
                    </li>
                  ))}
                  {empty && (
                    <li>
                      <span className={s.branch}>{indent}└── </span>
                      <span className={s.empty}>(empty — soon)</span>
                    </li>
                  )}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
      <p className={s.summary}>
        {categories.length} directories, {categories.length + categories.reduce((n, c) => n + (c.projects?.length ?? 0), 0)} files
      </p>
    </nav>
  )
}
