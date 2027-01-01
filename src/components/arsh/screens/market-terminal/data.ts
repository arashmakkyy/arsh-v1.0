import type { BrokerageAccount, MarketSymbol, Watchlist } from "./types";

export const SYMBOLS: MarketSymbol[] = [
  { ticker: "NVDA", name: "NVIDIA", exchange: "Nasdaq", price: 212.48, previousClose: 208.31, open: 208.10, high: 214.60, low: 207.42, volume: "134M", marketCap: "5.18T", pe: 52.4, volatility: 0.021 },
  { ticker: "AAPL", name: "Apple", exchange: "Nasdaq", price: 268.12, previousClose: 270.05, open: 270.05, high: 270.76, low: 267.17, volume: "36.4M", marketCap: "3.98T", pe: 35.1, volatility: 0.011 },
  { ticker: "MSFT", name: "Microsoft", exchange: "Nasdaq", price: 538.40, previousClose: 533.92, open: 533.53, high: 540.54, low: 531.63, volume: "15.6M", marketCap: "4.00T", pe: 38.6, volatility: 0.010 },
  { ticker: "AMZN", name: "Amazon", exchange: "Nasdaq", price: 241.77, previousClose: 243.60, open: 243.71, high: 247.20, low: 240.24, volume: "29.5M", marketCap: "2.58T", pe: 34.2, volatility: 0.014 },
  { ticker: "GOOGL", name: "Alphabet", exchange: "Nasdaq", price: 287.35, previousClose: 283.10, open: 283.80, high: 287.52, low: 283.04, volume: "23.3M", marketCap: "3.47T", pe: 27.8, volatility: 0.013 },
  { ticker: "META", name: "Meta Platforms", exchange: "Nasdaq", price: 742.60, previousClose: 748.90, open: 749.34, high: 752.59, low: 737.93, volume: "8.0M", marketCap: "1.87T", pe: 27.3, volatility: 0.016 },
  { ticker: "PLTR", name: "Palantir", exchange: "Nasdaq", price: 193.15, previousClose: 185.75, open: 184.80, high: 192.70, low: 182.99, volume: "45.2M", marketCap: "455.0B", pe: 410.0, volatility: 0.028 },
  { ticker: "AMD", name: "AMD", exchange: "Nasdaq", price: 254.18, previousClose: 247.80, open: 247.20, high: 258.61, low: 246.56, volume: "40.8M", marketCap: "412.0B", pe: 118.0, volatility: 0.024 },
  { ticker: "AVGO", name: "Broadcom", exchange: "Nasdaq", price: 370.80, previousClose: 366.40, open: 367.63, high: 372.49, low: 363.90, volume: "19.0M", marketCap: "1.75T", pe: 81.2, volatility: 0.017 },
  { ticker: "TSLA", name: "Tesla", exchange: "Nasdaq", price: 439.19, previousClose: 451.20, open: 452.13, high: 456.93, low: 437.18, volume: "74.4M", marketCap: "1.46T", pe: 248.0, volatility: 0.026 },
  { ticker: "COIN", name: "Coinbase", exchange: "Nasdaq", price: 319.20, previousClose: 326.10, open: 324.95, high: 329.92, low: 310.43, volume: "8.2M", marketCap: "81.0B", pe: 31.4, volatility: 0.032 },
  { ticker: "JPM", name: "JPMorgan Chase", exchange: "NYSE", price: 311.96, previousClose: 310.80, open: 310.81, high: 313.82, low: 310.53, volume: "6.8M", marketCap: "860.0B", pe: 15.6, volatility: 0.008 },
];

export const WATCHLISTS: Watchlist[] = [
  { id: "tech", name: "Tech leaders", tickers: ["NVDA", "AAPL", "MSFT", "AMZN", "GOOGL", "META"] },
  { id: "momentum", name: "Momentum", tickers: ["PLTR", "AMD", "AVGO", "TSLA", "COIN"] },
  { id: "dividend", name: "Dividend income", tickers: ["JPM", "MSFT", "AVGO", "AAPL"] },
];

export const ACCOUNTS: BrokerageAccount[] = [
  {
    id: "individual", name: "Individual", detail: "Kestrel brokerage ··4821", buyingPower: 24860.35,
    holdings: [
      { ticker: "NVDA", shares: 120, averageCost: 148.20 },
      { ticker: "AAPL", shares: 45, averageCost: 201.35 },
      { ticker: "PLTR", shares: 60, averageCost: 96.40 },
      { ticker: "MSFT", shares: 18, averageCost: 452.10 },
      { ticker: "AVGO", shares: 22, averageCost: 288.75 },
      { ticker: "TSLA", shares: 12, averageCost: 402.60 },
    ],
    orders: [
      { id: "o1", side: "sell", type: "limit", ticker: "MSFT", shares: 4, price: 545.00, status: "working", time: "11:18" },
      { id: "o2", side: "buy", type: "market", ticker: "NVDA", shares: 20, price: 209.64, status: "filled", time: "10:42" },
      { id: "o3", side: "buy", type: "limit", ticker: "PLTR", shares: 15, price: 185.00, status: "working", time: "9:51" },
      { id: "o4", side: "buy", type: "limit", ticker: "AMD", shares: 10, price: 238.00, status: "canceled", time: "Nov 11" },
    ],
    activity: [
      { id: "a1", date: "Today", kind: "trade", title: "Bought 20 NVDA", detail: "Market order at $209.64", amount: -4192.80 },
      { id: "a2", date: "Nov 10", kind: "dividend", title: "Dividend from AAPL", detail: "45 shares at $0.26", amount: 11.70 },
      { id: "a3", date: "Nov 7", kind: "transfer", title: "Deposit from checking ···2290", detail: "Recurring, every month on the 7th", amount: 2500.00 },
      { id: "a4", date: "Nov 5", kind: "trade", title: "Sold 10 TSLA", detail: "Limit order at $452.00", amount: 4520.00 },
      { id: "a5", date: "Nov 2", kind: "interest", title: "Interest on cash", detail: "3.75% APY for October", amount: 71.42 },
      { id: "a6", date: "Oct 30", kind: "dividend", title: "Dividend from MSFT", detail: "18 shares at $0.91", amount: 16.38 },
      { id: "a7", date: "Oct 28", kind: "trade", title: "Bought 15 AVGO", detail: "Market order at $352.10", amount: -5281.50 },
      { id: "a8", date: "Oct 7", kind: "transfer", title: "Deposit from checking ···2290", detail: "Recurring, every month on the 7th", amount: 2500.00 },
    ],
    taxLots: {
      NVDA: [
        { shares: 74, cost: 139.31, detail: "Bought Mar 4, 2025, long term" },
        { shares: 46, cost: 162.50, detail: "Bought Aug 19, 2025, long term" },
      ],
    },
  },
  {
    id: "roth", name: "Roth IRA", detail: "Kestrel retirement ··0937", buyingPower: 6412.80,
    holdings: [
      { ticker: "MSFT", shares: 40, averageCost: 391.20 },
      { ticker: "AAPL", shares: 30, averageCost: 172.80 },
      { ticker: "JPM", shares: 25, averageCost: 241.10 },
      { ticker: "GOOGL", shares: 20, averageCost: 168.55 },
      { ticker: "AVGO", shares: 12, averageCost: 210.40 },
    ],
    orders: [
      { id: "r1", side: "buy", type: "limit", ticker: "JPM", shares: 5, price: 305.00, status: "working", time: "10:05" },
    ],
    activity: [
      { id: "ra1", date: "Oct 31", kind: "dividend", title: "Dividend from JPM", detail: "25 shares at $1.50", amount: 37.50 },
      { id: "ra2", date: "Sep 30", kind: "dividend", title: "Dividend from AVGO", detail: "12 shares at $0.59", amount: 7.08 },
      { id: "ra3", date: "Jan 6", kind: "transfer", title: "Contribution for 2026", detail: "From checking ···2290", amount: 7000.00 },
    ],
  },
];

export const money = (v: number, digits = 2) =>
  `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
export const signedMoney = (v: number) => `${v < 0 ? "−" : "+"}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const pct = (v: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(2)}%`;
export const num = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
