import type { ReactNode } from 'react'
import { ProvenanceChip } from './ProvenanceChip'
import { PriceChange } from './PriceChange'
import styles from './ui.module.css'

type StatCardProps = {
  label: string
  value: string
  change?: number
  source?: string
  asOf?: string
  footer?: ReactNode
}

export function StatCard({
  label,
  value,
  change,
  source,
  asOf,
  footer,
}: StatCardProps) {
  return (
    <article className={styles.statCard}>
      <div className={styles.statLabel}>{label}</div>
      <div className={styles.statValue}>{value}</div>
      {typeof change === 'number' ? <PriceChange value={change} /> : null}
      {source && asOf ? <ProvenanceChip source={source} asOf={asOf} /> : null}
      {footer}
    </article>
  )
}
