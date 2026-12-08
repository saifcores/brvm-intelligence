import { getCompany } from '../../mocks/companies'
import type {
  BuyInput,
  PortfolioState,
  SellInput,
  Trade,
} from './types'

export type ValuedPosition = {
  ticker: string
  name: string
  quantity: number
  avgCost: number
  lastPrice: number
  asOf: string
  marketValue: number
  latent: number
  latentPct: number
  weight: number
  isStale: boolean
  staleDays: number
}

export type PortfolioSnapshot = {
  cash: number
  initialCapital: number
  totalValue: number
  performance: number
  performancePct: number
  realized: number
  latent: number
  dividends: number
  feesPaid: number
  positions: ValuedPosition[]
  maxWeight: number
  isConcentrated: boolean
  concentratedTicker: string | null
  concentratedName: string | null
  concentratedWeight: number
}

export function roundMoney(value: number): number {
  return Math.round(value)
}

export function buyCost(quantity: number, price: number, feeRate: number) {
  const gross = quantity * price
  const fees = roundMoney(gross * feeRate)
  const net = gross + fees
  return { gross, fees, net }
}

export function sellProceeds(
  quantity: number,
  price: number,
  feeRate: number,
  avgCost: number,
) {
  const gross = quantity * price
  const fees = roundMoney(gross * feeRate)
  const net = gross - fees
  const costBasis = roundMoney(quantity * avgCost)
  const gainBeforeFees = gross - costBasis
  const gainAfterFees = net - costBasis
  return { gross, fees, net, costBasis, gainBeforeFees, gainAfterFees }
}

export function maxBuyQuantity(
  cash: number,
  price: number,
  feeRate: number,
): number {
  if (price <= 0) {
    return 0
  }
  return Math.floor(cash / (price * (1 + feeRate)))
}

export function applyBuy(
  state: PortfolioState,
  input: BuyInput,
  now = new Date().toISOString(),
): { ok: true; state: PortfolioState } | { ok: false; error: string } {
  const quantity = Math.floor(input.quantity)
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return { ok: false, error: 'La quantité doit être un entier positif.' }
  }
  if (!Number.isFinite(input.price) || input.price <= 0) {
    return { ok: false, error: 'Le prix doit être positif.' }
  }

  const { fees, net } = buyCost(quantity, input.price, input.feeRate)
  if (net > state.cash) {
    const maxQty = maxBuyQuantity(state.cash, input.price, input.feeRate)
    return {
      ok: false,
      error: `Liquidités insuffisantes : il te faut ${net.toLocaleString('fr-FR')} FCFA et tu disposes de ${state.cash.toLocaleString('fr-FR')} FCFA. Réduis la quantité à ${maxQty} actions au plus.`,
    }
  }

  const existing = state.positions.find(
    (position) => position.ticker === input.ticker,
  )
  const nextPositions = existing
    ? state.positions.map((position) => {
        if (position.ticker !== input.ticker) {
          return position
        }
        const totalQty = position.quantity + quantity
        const avgCost =
          (position.avgCost * position.quantity + input.price * quantity) /
          totalQty
        return {
          ...position,
          quantity: totalQty,
          avgCost,
        }
      })
    : [
        ...state.positions,
        {
          ticker: input.ticker,
          name: input.name,
          quantity,
          avgCost: input.price,
        },
      ]

  const trade: Trade = {
    id: `t-${Date.now()}`,
    date: now,
    type: 'buy',
    ticker: input.ticker,
    name: input.name,
    quantity,
    price: input.price,
    fees,
    cashDelta: -net,
    note: input.note?.trim() || undefined,
  }

  return {
    ok: true,
    state: {
      ...state,
      cash: state.cash - net,
      positions: nextPositions,
      trades: [trade, ...state.trades],
    },
  }
}

export function applySell(
  state: PortfolioState,
  input: SellInput,
  now = new Date().toISOString(),
): { ok: true; state: PortfolioState } | { ok: false; error: string } {
  const quantity = Math.floor(input.quantity)
  const position = state.positions.find(
    (item) => item.ticker === input.ticker,
  )

  if (!position) {
    return {
      ok: false,
      error: `Tu ne détiens pas d'actions ${input.ticker}.`,
    }
  }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return { ok: false, error: 'La quantité doit être un entier positif.' }
  }
  if (quantity > position.quantity) {
    return {
      ok: false,
      error: `Tu détiens ${position.quantity} actions ${input.ticker}. Tu ne peux pas en vendre ${quantity} : la vente à découvert n'existe pas dans la simulation.`,
    }
  }
  if (!Number.isFinite(input.price) || input.price <= 0) {
    return { ok: false, error: 'Le prix doit être positif.' }
  }

  const { fees, net } = sellProceeds(
    quantity,
    input.price,
    input.feeRate,
    position.avgCost,
  )

  const remaining = position.quantity - quantity
  const nextPositions =
    remaining === 0
      ? state.positions.filter((item) => item.ticker !== input.ticker)
      : state.positions.map((item) =>
          item.ticker === input.ticker
            ? { ...item, quantity: remaining }
            : item,
        )

  const trade: Trade = {
    id: `t-${Date.now()}`,
    date: now,
    type: 'sell',
    ticker: input.ticker,
    name: position.name,
    quantity,
    price: input.price,
    fees,
    cashDelta: net,
    note: input.note?.trim() || undefined,
  }

  return {
    ok: true,
    state: {
      ...state,
      cash: state.cash + net,
      positions: nextPositions,
      trades: [trade, ...state.trades],
    },
  }
}

export function computeRealized(state: PortfolioState): number {
  const lots = new Map<string, { qty: number; avg: number }>()
  let realized = 0

  for (const trade of [...state.trades].reverse()) {
    if (trade.type === 'buy') {
      const current = lots.get(trade.ticker) ?? { qty: 0, avg: 0 }
      const totalQty = current.qty + trade.quantity
      const avg =
        totalQty === 0
          ? 0
          : (current.avg * current.qty + trade.price * trade.quantity) /
            totalQty
      lots.set(trade.ticker, { qty: totalQty, avg })
      continue
    }

    if (trade.type === 'sell') {
      const current = lots.get(trade.ticker) ?? { qty: 0, avg: 0 }
      const cost = current.avg * trade.quantity
      realized += trade.cashDelta - cost
      lots.set(trade.ticker, {
        qty: Math.max(0, current.qty - trade.quantity),
        avg: current.avg,
      })
    }
  }

  return roundMoney(realized)
}

export function computeSnapshot(state: PortfolioState): PortfolioSnapshot {
  const isStale = state.valuationMode === 'stale'
  const asOf = isStale ? '1er déc. 2026' : '4 déc. 2026'
  const staleDays = isStale ? 3 : 0

  let latent = 0
  const valued = state.positions.map((position) => {
    const company = getCompany(position.ticker)
    const lastPrice = company?.last ?? position.avgCost
    const marketValue = roundMoney(position.quantity * lastPrice)
    const cost = roundMoney(position.quantity * position.avgCost)
    const positionLatent = marketValue - cost
    latent += positionLatent
    return {
      ...position,
      lastPrice,
      asOf,
      marketValue,
      latent: positionLatent,
      latentPct: cost === 0 ? 0 : (positionLatent / cost) * 100,
      weight: 0,
      isStale,
      staleDays,
    }
  })

  const positionsValue = valued.reduce(
    (sum, position) => sum + position.marketValue,
    0,
  )
  const totalValue = state.cash + positionsValue
  const withWeights = valued.map((position) => ({
    ...position,
    weight: totalValue === 0 ? 0 : (position.marketValue / totalValue) * 100,
  }))

  const dividends = state.trades
    .filter((trade) => trade.type === 'dividend')
    .reduce((sum, trade) => sum + trade.cashDelta, 0)
  const feesPaid = state.trades.reduce((sum, trade) => sum + trade.fees, 0)
  const realized = computeRealized(state)
  const performance = totalValue - state.initialCapital
  const performancePct =
    state.initialCapital === 0
      ? 0
      : (performance / state.initialCapital) * 100

  let concentratedTicker: string | null = null
  let concentratedName: string | null = null
  let concentratedWeight = 0
  let maxWeight = totalValue === 0 ? 0 : (state.cash / totalValue) * 100

  for (const position of withWeights) {
    if (position.weight > maxWeight) {
      maxWeight = position.weight
    }
    if (position.weight >= 40 && position.weight > concentratedWeight) {
      concentratedTicker = position.ticker
      concentratedName = position.name
      concentratedWeight = position.weight
    }
  }

  return {
    cash: state.cash,
    initialCapital: state.initialCapital,
    totalValue,
    performance,
    performancePct,
    realized,
    latent,
    dividends,
    feesPaid,
    positions: withWeights,
    maxWeight,
    isConcentrated: concentratedWeight >= 40,
    concentratedTicker,
    concentratedName,
    concentratedWeight,
  }
}

export function createEmptyPortfolio(initialCapital: number): PortfolioState {
  return {
    initialCapital,
    cash: initialCapital,
    positions: [],
    trades: [],
    feeRateDefault: 0.01,
    createdAt: new Date().toISOString(),
    valuationMode: 'current',
  }
}
