import type { ReactNode } from 'react'
import styles from './ui.module.css'

type ErrorStateProps = {
  title: string
  description: string
  action?: ReactNode
}

export function ErrorState({ title, description, action }: ErrorStateProps) {
  return (
    <div className={`${styles.stateBlock} ${styles.errorBlock}`} role="alert">
      <h2 className={styles.stateTitle}>{title}</h2>
      <SelectableError description={description} />
      {action}
    </div>
  )
}

function SelectableError({ description }: { description: string }) {
  return (
    <p className={styles.stateBody}>
      <span style={{ color: 'var(--color-down)' }}>{description}</span>
    </p>
  )
}
