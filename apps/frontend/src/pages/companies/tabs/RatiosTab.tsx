import { useOutletContext } from 'react-router-dom'
import { RatioCard } from '../../../components/ui'
import { getProfile } from '../../../mocks/companies'
import styles from '../companies.module.css'

type Ctx = { ticker: string }

export function RatiosTab() {
  const { ticker } = useOutletContext<Ctx>()
  const profile = getProfile(ticker)

  return (
    <div className={styles.section}>
      <p className={styles.cardMeta}>
        Les ratios aident à comparer. Ils ne constituent pas une recommandation
        d&apos;achat ou de vente.
      </p>
      <div className={styles.ratios}>
        {profile.ratios.map((ratio) => (
          <RatioCard
            key={ratio.id}
            label={ratio.label}
            value={ratio.value ?? '—'}
            hint={
              ratio.unavailableReason
                ? `${ratio.unavailableReason} · ${ratio.period}`
                : `${ratio.hint} · ${ratio.period} · Calculée`
            }
          />
        ))}
      </div>
    </div>
  )
}
