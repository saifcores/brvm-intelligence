import styles from './ui.module.css'

type PriceChangeProps = {
  value: number
  /** Already formatted percentage without sign, e.g. "1,20 %" */
  formatted?: string
}

function formatPercent(value: number): string {
  const abs = Math.abs(value).toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `${abs}\u00a0%`
}

export function PriceChange({ value, formatted }: PriceChangeProps) {
  const tone =
    value > 0 ? styles.priceUp : value < 0 ? styles.priceDown : styles.priceFlat
  const arrow = value > 0 ? '▲' : value < 0 ? '▼' : '='
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  const text = formatted ?? formatPercent(value)

  return (
    <span className={`${styles.priceChange} ${tone}`}>
      <span aria-hidden="true">{arrow}</span>
      <span>
        {sign}
        {text}
      </span>
    </span>
  )
}
