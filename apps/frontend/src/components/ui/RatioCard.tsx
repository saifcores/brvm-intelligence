import styles from './ui.module.css'

type RatioCardProps = {
  label: string
  value: string
  hint?: string
}

export function RatioCard({ label, value, hint }: RatioCardProps) {
  return (
    <article className={styles.ratioCard}>
      <div className={styles.ratioLabel}>{label}</div>
      <div className={styles.ratioValue}>{value}</div>
      {hint ? <p className={styles.fieldHint}>{hint}</p> : null}
    </article>
  )
}
