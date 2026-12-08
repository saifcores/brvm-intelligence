import { useMemo, useState } from 'react'
import { Button, TextField } from '../../components/ui'
import {
  buyCost,
  maxBuyQuantity,
  sellProceeds,
} from '../../lib/portfolio/compute'
import { usePortfolio } from '../../lib/portfolio/PortfolioContext'
import { companies, formatFcfa, getCompany } from '../../mocks/companies'
import styles from './portfolio.module.css'

export type TradeMode = 'buy' | 'sell'

type TradePanelProps = {
  mode: TradeMode
  ticker: string
  onClose: () => void
  onSwitchTicker?: (ticker: string) => void
}

export function TradePanel({
  mode,
  ticker,
  onClose,
  onSwitchTicker,
}: TradePanelProps) {
  const { state, snapshot, buy, sell } = usePortfolio()
  const company = getCompany(ticker)
  const position = snapshot.positions.find((item) => item.ticker === ticker)

  const [quantity, setQuantity] = useState(mode === 'buy' ? '10' : '1')
  const [price, setPrice] = useState(String(company?.last ?? position?.lastPrice ?? 0))
  const [feeRate, setFeeRate] = useState(String(state.feeRateDefault * 100))
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  const qty = Number(quantity)
  const px = Number(price)
  const fee = Number(feeRate) / 100

  const recap = useMemo(() => {
    if (!Number.isFinite(qty) || !Number.isFinite(px) || qty <= 0 || px <= 0) {
      return null
    }
    if (mode === 'buy') {
      const cost = buyCost(Math.floor(qty), px, fee)
      return {
        lines: [
          { label: 'Montant brut', value: `${formatFcfa(cost.gross)} FCFA` },
          { label: 'Frais', value: `${formatFcfa(cost.fees)} FCFA` },
          { label: 'Montant net', value: `${formatFcfa(cost.net)} FCFA` },
          {
            label: 'Liquidités restantes',
            value: `${formatFcfa(state.cash - cost.net)} FCFA`,
            negative: state.cash - cost.net < 0,
          },
        ],
        invalidCash: cost.net > state.cash,
        maxQty: maxBuyQuantity(state.cash, px, fee),
      }
    }

    if (!position) {
      return null
    }
    const proceeds = sellProceeds(Math.floor(qty), px, fee, position.avgCost)
    return {
      lines: [
        { label: 'Prix de vente', value: `${formatFcfa(proceeds.gross)} FCFA` },
        {
          label: "Coût d'achat (PMP)",
          value: `${formatFcfa(proceeds.costBasis)} FCFA`,
        },
        {
          label: 'Gain avant frais',
          value: `${formatFcfa(proceeds.gainBeforeFees)} FCFA`,
        },
        { label: 'Frais', value: `${formatFcfa(proceeds.fees)} FCFA` },
        {
          label: 'Gain après frais',
          value: `${formatFcfa(proceeds.gainAfterFees)} FCFA`,
        },
        {
          label: 'Liquidités après',
          value: `${formatFcfa(state.cash + proceeds.net)} FCFA`,
        },
      ],
      invalidCash: false,
      maxQty: position.quantity,
    }
  }, [mode, qty, px, fee, state.cash, position])

  function onSubmit() {
    if (!company && mode === 'buy') {
      setError('Société introuvable.')
      return
    }

    if (mode === 'buy') {
      const result = buy({
        ticker,
        name: company?.name ?? ticker,
        quantity: qty,
        price: px,
        feeRate: fee,
        note,
        lastPrice: company?.last ?? px,
      })
      if (!result.ok) {
        setError(result.error)
        return
      }
      onClose()
      return
    }

    const result = sell({
      ticker,
      quantity: qty,
      price: px,
      feeRate: fee,
      note,
    })
    if (!result.ok) {
      setError(result.error)
      return
    }
    onClose()
  }

  return (
    <aside
      className={styles.panel}
      aria-label={mode === 'buy' ? 'Simuler un achat' : 'Simuler une vente'}
    >
      <div className={styles.panelTop}>
        <div>
          <h2 className={styles.panelTitle}>
            {mode === 'buy' ? 'Simuler un achat' : 'Simuler une vente'}
          </h2>
          <p className={styles.kpiHint}>
            {ticker}
            {company ? ` · ${company.name}` : ''}
          </p>
        </div>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Fermer">
          ×
        </button>
      </div>

      <div className={styles.form}>
        {mode === 'buy' && onSwitchTicker ? (
          <label className={styles.kpiLabel}>
            Société
            <select
              value={ticker}
              onChange={(event) => {
                onSwitchTicker(event.target.value)
                const next = getCompany(event.target.value)
                if (next) {
                  setPrice(String(next.last))
                }
              }}
              style={{
                display: 'block',
                width: '100%',
                marginTop: 6,
                height: 'var(--control-height)',
                borderRadius: 'var(--radius-control)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-surface)',
                padding: '0 12px',
              }}
            >
              {companies.map((item) => (
                <option key={item.ticker} value={item.ticker}>
                  {item.ticker} — {item.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <TextField
          label="Quantité"
          name="quantity"
          inputMode="numeric"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          hint={
            mode === 'sell' && position
              ? `Tu détiens ${position.quantity} actions`
              : undefined
          }
        />
        <TextField
          label="Prix par action (FCFA)"
          name="price"
          inputMode="decimal"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          hint="Par défaut : dernier cours de clôture"
        />
        {mode === 'buy' ? (
          <TextField
            label="Frais de courtage simulés (%)"
            name="feeRate"
            inputMode="decimal"
            value={feeRate}
            onChange={(event) => setFeeRate(event.target.value)}
          />
        ) : null}
        <TextField
          label="Pourquoi cette décision ?"
          name="note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          hint="1 ou 2 phrases — relié au Journal plus tard"
        />
      </div>

      {recap ? (
        <div className={styles.recap}>
          {recap.lines.map((line) => (
            <div key={line.label} className={styles.recapRow}>
              <span>{line.label}</span>
              <span className={line.negative ? styles.recapNeg : undefined}>
                {line.value}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      <div className={styles.panelActions}>
        <Button variant="secondary" onClick={onClose}>
          Annuler
        </Button>
        <Button
          onClick={onSubmit}
          disabled={Boolean(recap?.invalidCash) || !recap}
        >
          Enregistrer la simulation
        </Button>
      </div>
    </aside>
  )
}
