import { NavLink } from 'react-router-dom'
import styles from './shell.module.css'

const items: { path: string; label: string; end?: boolean }[] = [
  { path: '/', label: "Vue d'ensemble", end: true },
  { path: '/academy', label: 'Académie' },
  { path: '/market', label: 'Marché' },
  { path: '/portfolio', label: 'Portefeuille' },
  { path: '/plus', label: 'Plus' },
]

export function MobileNav() {
  return (
    <nav className={styles.bottomNav} aria-label="Navigation mobile">
      {items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.end ?? false}
          className={({ isActive }) =>
            [styles.bottomLink, isActive ? styles.bottomLinkActive : '']
              .filter(Boolean)
              .join(' ')
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
