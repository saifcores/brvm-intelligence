import type { ReactNode } from 'react'
import styles from './ui.module.css'

type GlossaryTermProps = {
  term: string
  definition: string
  children?: ReactNode
}

export function GlossaryTerm({
  term,
  definition,
  children,
}: GlossaryTermProps) {
  return (
    <abbr className={styles.glossaryTerm} title={definition}>
      {children ?? term}
    </abbr>
  )
}
