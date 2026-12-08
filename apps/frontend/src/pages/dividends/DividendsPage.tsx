import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  EmptyState,
  ProvenanceChip,
  SimulatedBadge,
} from '../../components/ui'
import { usePortfolio } from '../../lib/portfolio/PortfolioContext'
import { useWatchlist } from '../../lib/watchlist'
import { formatFcfa } from '../../mocks/companies'
import {
  dividendsMeta,
  eventsForMonth,
  formatShortDate,
  kindLabel,
  nextPaymentEvent,
  noDividendCompanies,
  statusLabel,
  type DividendCalendarEvent,
} from '../../mocks/dividends'
import styles from './dividends.module.css'

type ViewMode = 'month' | 'list'

function money(value: number): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${formatFcfa(Math.abs(value))} FCFA`
}

export function DividendsPage() {
  const navigate = useNavigate()
  const { snapshot } = usePortfolio()
  const { isWatched } = useWatchlist()
  const [view, setView] = useState<ViewMode>('list')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const events = useMemo(
    () => eventsForMonth(dividendsMeta.year, dividendsMeta.month),
    [],
  )

  const theoreticalAnnual = useMemo(() => {
    return snapshot.positions.reduce((sum, position) => {
      const related = events.find(
        (event) =>
          event.ticker === position.ticker &&
          event.kind === 'pay' &&
          event.amountPerShare,
      )
      if (!related?.amountPerShare) {
        return sum
      }
      return sum + related.amountPerShare * position.quantity
    }, 0)
  }, [events, snapshot.positions])

  const nextPay = nextPaymentEvent()
  const selected = events.find((event) => event.id === selectedId) ?? null
  const unconfirmed = events.filter((event) => event.status === 'unconfirmed')

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Dividendes</h1>
          <p className={styles.subtitle}>
            Calendrier des détachements et paiements, et tes revenus simulés.
          </p>
          <p className={styles.meta} style={{ marginTop: 8 }}>
            Dates : {dividendsMeta.source} · mis à jour le {dividendsMeta.asOf}
          </p>
          <ProvenanceChip
            source="Officielle"
            asOf={dividendsMeta.asOf}
          />
        </div>
      </header>

      <section className={styles.kpis} aria-label="Indicateurs dividendes">
        <article className={styles.kpi}>
          <div className={styles.kpiLabel}>
            Dividendes simulés encaissés <SimulatedBadge />
          </div>
          <div className={styles.kpiValue}>{money(snapshot.dividends)}</div>
          <div className={styles.kpiHint}>{dividendsMeta.sinceLabel}</div>
        </article>
        <article className={styles.kpi}>
          <div className={styles.kpiLabel}>Revenus théoriques annuels</div>
          <div className={styles.kpiValue}>
            {formatFcfa(theoreticalAnnual)} FCFA
          </div>
          <div className={styles.kpiHint}>
            Dernier dividende × actions détenues. Sans garantie pour l’avenir.
          </div>
        </article>
        <article className={styles.kpi}>
          <div className={styles.kpiLabel}>Prochaine date de paiement</div>
          <div className={styles.kpiValue}>
            {nextPay ? formatShortDate(nextPay.date) : '—'}
          </div>
          <div className={styles.kpiHint}>
            {nextPay
              ? `${nextPay.ticker} · société de ta liste de suivi, pas de ton portefeuille`
              : 'Aucune date annoncée'}
          </div>
        </article>
      </section>

      <div className={styles.toolbar}>
        <h2 className={styles.monthLabel}>{dividendsMeta.monthLabel}</h2>
        <div className={styles.toggle} role="group" aria-label="Vue">
          <button
            type="button"
            aria-pressed={view === 'month'}
            onClick={() => setView('month')}
          >
            Mois
          </button>
          <button
            type="button"
            aria-pressed={view === 'list'}
            onClick={() => setView('list')}
          >
            Liste
          </button>
        </div>
      </div>

      {view === 'month' ? (
        <MonthGrid events={events} onSelect={setSelectedId} />
      ) : (
        <div className={styles.list}>
          <div className={styles.listHead}>
            <span>Date</span>
            <span>Événement</span>
            <span>Montant annoncé</span>
            <span>Statut</span>
          </div>
          {events.map((event) => {
            const watched = isWatched(event.ticker)
            const status =
              event.status === 'watchlist' && watched
                ? 'watchlist'
                : event.status
            return (
              <button
                key={event.id}
                type="button"
                className={styles.listRow}
                style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
                onClick={() => setSelectedId(event.id)}
              >
                <span>{formatShortDate(event.date)}</span>
                <span>
                  <strong>{event.ticker}</strong> · {kindLabel(event.kind)}
                  {status === 'unconfirmed' ? ' · à confirmer' : ''}
                </span>
                <span>
                  {event.amountPerShare
                    ? `${formatFcfa(event.amountPerShare)} FCFA par action`
                    : '—'}
                </span>
                <span>
                  {status !== 'confirmed' && status !== 'none' ? (
                    <span
                      className={`${styles.badge} ${
                        status === 'unconfirmed' ? styles.badgeWarn : ''
                      }`}
                    >
                      {statusLabel(status)}
                    </span>
                  ) : null}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {selected ? (
        <article className={styles.card}>
          <h3 className={styles.cardTitle}>
            {selected.ticker} · {kindLabel(selected.kind)}
          </h3>
          <p className={styles.meta}>
            {formatShortDate(selected.date)} · {selected.name}
          </p>
          {selected.note ? <p className={styles.meta}>{selected.note}</p> : null}
          {selected.announcedOn ? (
            <p className={styles.meta}>
              Annoncé le {selected.announcedOn} · communiqué de la société
            </p>
          ) : null}
          <div>
            <Button
              variant="secondary"
              onClick={() => navigate(`/companies/${selected.ticker}`)}
            >
              Ouvrir la fiche
            </Button>
          </div>
        </article>
      ) : null}

      {unconfirmed.length > 0 ? (
        <article className={styles.card}>
          <h3 className={styles.cardTitle}>Dates à confirmer</h3>
          {unconfirmed.slice(0, 1).map((event) => (
            <div key={event.id}>
              <p className={styles.meta}>
                <strong>{event.ticker}</strong> · {kindLabel(event.kind)} · à
                confirmer
              </p>
              <p className={styles.meta}>{event.note}</p>
            </div>
          ))}
        </article>
      ) : null}

      {noDividendCompanies.map((company) => (
        <article key={company.ticker} className={styles.card}>
          <h3 className={styles.cardTitle}>Société sans dividende</h3>
          <p className={styles.meta}>
            <strong>{company.ticker}</strong> · {company.name}
          </p>
          <p className={styles.meta}>
            {company.reason} Rien n’apparaît dans le calendrier pour cette
            société.
          </p>
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate('/academy/lessons/l2-4')}
            >
              Comprendre pourquoi une société ne verse rien
            </Button>
          </div>
        </article>
      ))}

      {snapshot.positions.length === 0 ? (
        <EmptyState
          title="Aucun revenu pour l’instant"
          description="Tes dividendes simulés apparaîtront ici dès que tu détiendras une action à la veille d’une date de détachement."
          action={
            <Button onClick={() => navigate('/portfolio')}>
              Ouvrir le portefeuille
            </Button>
          }
        />
      ) : null}

      <p className={styles.disclaimer}>
        Outil éducatif. Ne constitue pas un conseil en investissement. Un
        dividende régulier ne dit rien du prix payé aujourd’hui.
      </p>
    </div>
  )
}

function MonthGrid({
  events,
  onSelect,
}: {
  events: DividendCalendarEvent[]
  onSelect: (id: string) => void
}) {
  const byDay = new Map<number, DividendCalendarEvent[]>()
  for (const event of events) {
    const day = Number(event.date.slice(8, 10))
    const list = byDay.get(day) ?? []
    list.push(event)
    byDay.set(day, list)
  }

  // December 2026 starts on Tuesday
  const firstWeekday = new Date(
    `${dividendsMeta.year}-${String(dividendsMeta.month + 1).padStart(2, '0')}-01T12:00:00`,
  ).getDay()
  const mondayBased = (firstWeekday + 6) % 7
  const daysInMonth = 31
  const cells: Array<{ day: number | null; muted?: boolean }> = []
  for (let i = 0; i < mondayBased; i += 1) {
    cells.push({ day: 30 - mondayBased + i + 1, muted: true })
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day })
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: cells.length - (mondayBased + daysInMonth) + 1, muted: true })
  }

  const dows = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.']

  return (
    <div className={styles.calendar} aria-label="Calendrier du mois">
      {dows.map((label) => (
        <div key={label} className={styles.dow}>
          {label}
        </div>
      ))}
      {cells.map((cell, index) => {
        const dayEvents =
          cell.day && !cell.muted ? (byDay.get(cell.day) ?? []) : []
        return (
          <div
            key={`${cell.day}-${index}`}
            className={`${styles.day} ${cell.muted ? styles.dayMuted : ''}`}
          >
            <span className={styles.dayNum}>{cell.day}</span>
            {dayEvents.map((event) => (
              <button
                key={event.id}
                type="button"
                className={`${styles.chip} ${
                  event.status === 'unconfirmed'
                    ? styles.chipUnconfirmed
                    : event.status === 'watchlist'
                      ? styles.chipWatch
                      : ''
                }`}
                onClick={() => onSelect(event.id)}
              >
                {event.ticker}
                <br />
                {kindLabel(event.kind)}
                {event.status === 'unconfirmed' ? ' · à confirmer' : ''}
              </button>
            ))}
          </div>
        )
      })}
    </div>
  )
}
