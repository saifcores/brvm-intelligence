import styles from './ui.module.css'

type SimulatedBannerProps = {
  message?: string
}

export function SimulatedBanner({
  message = 'Portefeuille simulé — aucun ordre réel n’est transmis.',
}: SimulatedBannerProps) {
  return (
    <div className={styles.simulatedBanner} role="status">
      <span className={styles.simulatedBadge}>Simulé</span>
      <span>{message}</span>
    </div>
  )
}

export function SimulatedBadge() {
  return <span className={styles.simulatedBadge}>Simulé</span>
}
