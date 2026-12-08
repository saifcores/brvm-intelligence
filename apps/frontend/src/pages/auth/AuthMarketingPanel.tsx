import styles from './auth.module.css'

export function AuthMarketingPanel() {
  return (
    <aside className={styles.marketing} aria-hidden="true">
      <p className={styles.marketingEyebrow}>BRVM · UEMOA</p>
      <h2 className={styles.marketingTitle}>
        La bourse régionale de l&apos;UEMOA, expliquée
      </h2>
      <p className={styles.marketingTagline}>
        Comprendre. Analyser. Investir.
      </p>
      <p className={styles.marketingBody}>
        Suis la cote de fin de séance, analyse les sociétés cotées et
        entraîne-toi avec un portefeuille simulé — sans ordre réel.
      </p>
    </aside>
  )
}
