import type { ReactNode } from 'react'
import styles from './ui.module.css'

type EmptyStateProps = {
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className={styles.stateBlock}>
      <h2 className={styles.stateTitle}>{title}</h2>
      <p className={styles.stateBody}>{description}</p>
      {action}
    </div>
  )
}
