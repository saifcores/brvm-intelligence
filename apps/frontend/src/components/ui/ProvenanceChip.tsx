import styles from './ui.module.css'

type ProvenanceChipProps = {
  source: string
  asOf: string
}

export function ProvenanceChip({ source, asOf }: ProvenanceChipProps) {
  return (
    <span className={styles.provenance}>
      Source : {source} · {asOf}
    </span>
  )
}
