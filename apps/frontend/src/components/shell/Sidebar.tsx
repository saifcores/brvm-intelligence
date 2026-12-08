import { NavLink } from 'react-router-dom'
import { SimulatedBadge } from '../ui'
import { navItems } from '../../mocks/session'
import styles from './shell.module.css'

export function Sidebar() {
  const primary = navItems.filter((item) => item.group === 'primary')
  const secondary = navItems.filter((item) => item.group === 'secondary')

  return (
    <nav className={styles.sidebar} aria-label="Navigation principale">
      <div className={styles.brand}>
        <NavLink to="/" className={styles.brandName}>
          BRVM Intelligence
        </NavLink>
        <span className={styles.brandTagline}>
          Comprendre. Analyser. Investir.
        </span>
      </div>

      <div className={styles.navSection}>
        {primary.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              [styles.navLink, isActive ? styles.navLinkActive : '']
                .filter(Boolean)
                .join(' ')
            }
          >
            <span className={styles.navLinkLabel}>{item.label}</span>
            {item.badge === 'Simulé' ? <SimulatedBadge /> : null}
          </NavLink>
        ))}
      </div>

      <div className={styles.navSection}>
        <div className={styles.navLabel}>Plus</div>
        {secondary.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) =>
              [styles.navLink, isActive ? styles.navLinkActive : '']
                .filter(Boolean)
                .join(' ')
            }
          >
            <span className={styles.navLinkLabel}>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
