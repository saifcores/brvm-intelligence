import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styles from './ui.module.css'

type GlossaryTermProps = {
  term: string
  definition: string
  href?: string
  children?: ReactNode
}

export function GlossaryTerm({
  term,
  definition,
  href,
  children,
}: GlossaryTermProps) {
  const label = children ?? term
  if (href) {
    return (
      <Link
        to={href}
        className={styles.glossaryTerm}
        title={definition}
        aria-label={`${term} : ${definition}`}
      >
        {label}
      </Link>
    )
  }
  return (
    <abbr className={styles.glossaryTerm} title={definition}>
      {label}
    </abbr>
  )
}
