export type RangeId = "1D" | "5D" | "1M" | "6M" | "1Y";
export type PageId = "trade" | "positions" | "orders" | "activity";
export type AverageId = "ma20" | "ma50";
export type OrderSide = "buy" | "sell";
export type OrderType = "market" | "limit";
export type OrderStatus = "filled" | "working" | "canceled";

export interface MarketSymbol {
  ticker: string;
  name: string;
  exchange: string;
  price: number;
  previousClose: number;
  open: number;
  high: number;
  low: number;
  volume: string;
  marketCap?: string;
  pe?: number;
  volatility: number;
}

export interface Watchlist {
  id: string;
  name: string;
  tickers: string[];
}

export interface Holding {
  ticker: string;
  shares: number;
  averageCost: number;
}

export interface OrderRecord {
  id: string;
  side: OrderSide;
  type: OrderType;
  ticker: string;
  shares: number;
  price: number;
  status: OrderStatus;
  time: string;
}

export interface ActivityRecord {
  id: string;
  date: string;
  kind: "trade" | "dividend" | "transfer" | "interest";
  title: string;
  detail: string;
  amount: number;
}

export interface TaxLot {
  shares: number;
  cost: number;
  detail: string;
}

export interface BrokerageAccount {
  id: string;
  name: string;
  detail: string;
  holdings: Holding[];
  buyingPower: number;
  orders: OrderRecord[];
  activity: ActivityRecord[];
  taxLots?: Record<string, TaxLot[]>;
}

export interface OrderRequest {
  accountId: string;
  side: OrderSide;
  type: OrderType;
  ticker: string;
  shares: number;
  price: number;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
