export type TradeType = "buy" | "sell" | "dividend";

export type Trade = {
  id: string;
  date: string;
  type: TradeType;
  ticker: string;
  name: string;
  quantity: number;
  price: number;
  fees: number;
  cashDelta: number;
  note?: string;
};

export type PositionLot = {
  ticker: string;
  name: string;
  quantity: number;
  avgCost: number;
};

export type PortfolioState = {
  initialCapital: number;
  cash: number;
  positions: PositionLot[];
  trades: Trade[];
  feeRateDefault: number;
  createdAt: string;
  /** Interrupteur démo pour le bandeau de valorisation ancienne. */
  valuationMode: "current" | "stale";
};

export type BuyInput = {
  ticker: string;
  name: string;
  quantity: number;
  price: number;
  feeRate: number;
  note?: string;
  lastPrice: number;
};

export type SellInput = {
  ticker: string;
  quantity: number;
  price: number;
  feeRate: number;
  note?: string;
};
