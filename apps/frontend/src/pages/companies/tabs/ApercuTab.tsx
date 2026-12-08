import { useOutletContext } from 'react-router-dom'
import { Sparkline } from '../../../components/market/Sparkline'
import { getCompany, getProfile } from '../../../mocks/companies'
import styles from '../companies.module.css'

type Ctx = { ticker: string }

export function ApercuTab() {
  const { ticker } = useOutletContext<Ctx>()
  const company = getCompany(ticker)
  const profile = getProfile(ticker)

  if (!company) {
    return null
  }

  const figures = [
    { label: 'Chiffre d’affaires', value: profile.keyFigures.revenue },
    { label: 'Résultat net', value: profile.keyFigures.netIncome },
    { label: 'BPA', value: profile.keyFigures.eps },
    { label: 'DPA', value: profile.keyFigures.dps },
    { label: 'Capitalisation', value: profile.keyFigures.marketCap },
    { label: 'Nombre d’actions', value: profile.keyFigures.shares },
  ]

  return (
    <div className={styles.section}>
      <section className={styles.chartBox}>
        <h2 className={styles.sectionTitle}>Cours de clôture</h2>
        <p className={styles.cardMeta}>Fin de séance uniquement · 30 séances</p>
        <div style={{ marginTop: 12 }}>
          <Sparkline
            values={company.spark30}
            width={520}
            height={120}
            positive={company.changePct >= 0}
          />
        </div>
      </section>

      <section>
        <h2 className={styles.sectionTitle}>Chiffres clés</h2>
        <div className={styles.figures} style={{ marginTop: 12 }}>
          {figures.map((figure) => (
            <div key={figure.label} className={styles.figure}>
              <div className={styles.figureLabel}>{figure.label}</div>
              <div className={styles.figureValue}>{figure.value}</div>
              <div className={styles.cardMeta}>Calculée · 2025</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
