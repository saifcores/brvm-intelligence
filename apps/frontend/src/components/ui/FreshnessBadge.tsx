import type { FreshnessStatus } from '../../mocks/session'
import styles from './ui.module.css'

const labels: Record<FreshnessStatus, string> = {
  current: 'À jour',
  delayed: 'Retardée',
  stale: 'Ancienne',
  unvalidated: 'Non validée',
}

const statusClass: Record<FreshnessStatus, string> = {
  current: styles.freshnessCurrent,
  delayed: styles.freshnessDelayed,
  stale: styles.freshnessStale,
  unvalidated: styles.freshnessUnvalidated,
}

type FreshnessBadgeProps = {
  status: FreshnessStatus
  label?: string
}

export function FreshnessBadge({ status, label }: FreshnessBadgeProps) {
  return (
    <span className={`${styles.freshness} ${statusClass[status]}`}>
      <span className={styles.freshnessDot} aria-hidden="true" />
      {label ?? labels[status]}
    </span>
  )
}
