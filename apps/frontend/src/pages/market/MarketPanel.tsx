import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkline } from '../../components/market/Sparkline'
import { Button, PriceChange, ProvenanceChip } from '../../components/ui'
import { useWatchlist } from '../../lib/watchlist'
import {
  formatFcfa,
  marketSession,
  type CompanyQuote,
} from '../../mocks/companies'
import styles from './market.module.css'

const ranges = ['1M', '3M', '6M', '1A', 'Max'] as const

type MarketPanelProps = {
  company: CompanyQuote
  onClose: () => void
}

export function MarketPanel({ company, onClose }: MarketPanelProps) {
  const navigate = useNavigate()
  const { isWatched, toggle } = useWatchlist()
  const [range, setRange] = useState<(typeof ranges)[number]>('1M')
  const watched = isWatched(company.ticker)

  return (
    <aside className={styles.panel} aria-label={`Panneau ${company.ticker}`}>
      <div className={styles.panelTop}>
        <div>
          <div className={styles.panelTicker}>{company.ticker}</div>
          <h2 className={styles.panelName}>{company.name}</h2>
          <p className={styles.panelMeta}>
            {company.country} · {company.sector}
          </p>
        </div>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Fermer">
          ×
        </button>
      </div>

      <div>
        <div style={{ fontSize: 20, fontWeight: 600 }}>
          {formatFcfa(company.last)} FCFA
        </div>
        <PriceChange value={company.changePct} />
        <p className={styles.panelMeta}>
          Cours de clôture · {marketSession.source} · {marketSession.asOf} ·
          Officielle
        </p>
      </div>

      <div>
        <div className={styles.ranges}>
          {ranges.map((item) => (
            <button
              key={item}
              type="button"
              className={[
                styles.range,
                range === item ? styles.rangeActive : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => setRange(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 12 }}>
          <Sparkline
            values={company.spark30}
            width={300}
            height={80}
            positive={company.changePct >= 0}
          />
        </div>
        <p className={styles.panelMeta}>Fin de séance uniquement · {range}</p>
      </div>

      <div className={styles.stats}>
        <div>
          <div className={styles.statLabel}>Plus haut 1 an</div>
          <div className={styles.statValue}>
            {formatFcfa(company.yearHigh)}
          </div>
        </div>
        <div>
          <div className={styles.statLabel}>Plus bas 1 an</div>
          <div className={styles.statValue}>{formatFcfa(company.yearLow)}</div>
        </div>
        <div>
          <div className={styles.statLabel}>Rendement du cours sur 1 an</div>
          <div className={styles.statValue}>
            {company.yearReturnPct == null
              ? '—'
              : `${company.yearReturnPct > 0 ? '+' : ''}${company.yearReturnPct.toLocaleString('fr-FR')} %`}
          </div>
          <ProvenanceChip source="Calculée" asOf={marketSession.asOf} />
        </div>
      </div>

      <div className={styles.panelActions}>
        <Button variant="secondary" onClick={() => toggle(company.ticker)}>
          {watched ? 'Retirer de ma liste' : 'Ajouter à ma liste'}
        </Button>
        <Button onClick={() => navigate(`/companies/${company.ticker}`)}>
          Voir la fiche
        </Button>
      </div>
    </aside>
  )
}
