import type { AccountStats } from "./pages";
import type { BrokerageAccount, MarketSymbol, OrderRecord } from "./types";

export function computeStats(account: BrokerageAccount, symbolMap: Record<string, MarketSymbol>,
  prices: Record<string, number>): AccountStats {
  let positionsValue = 0, today = 0, cost = 0;
  for (const h of account.holdings) {
    const sym = symbolMap[h.ticker]; if (!sym) continue;
    const p = prices[h.ticker] ?? sym.price;
    positionsValue += h.shares * p;
    today += h.shares * (p - sym.previousClose);
    cost += h.shares * h.averageCost;
  }
  return { value: positionsValue + account.buyingPower, positionsValue, today,
    todayPct: positionsValue - today ? (today / (positionsValue - today)) * 100 : 0,
    total: positionsValue - cost, totalPct: cost ? ((positionsValue - cost) / cost) * 100 : 0 };
}

export function fillOrder(acct: BrokerageAccount, o: OrderRecord, fillPrice: number): BrokerageAccount {
  const holdingsNext = [...acct.holdings];
  const idx = holdingsNext.findIndex(h => h.ticker === o.ticker);
  if (o.side === "buy") {
    if (idx >= 0) {
      const h = holdingsNext[idx]!;
      holdingsNext[idx] = { ...h, shares: h.shares + o.shares,
        averageCost: (h.shares * h.averageCost + o.shares * fillPrice) / (h.shares + o.shares) };
    } else holdingsNext.push({ ticker: o.ticker, shares: o.shares, averageCost: fillPrice });
  } else if (idx >= 0) {
    const h = holdingsNext[idx]!;
    if (h.shares - o.shares <= 0) holdingsNext.splice(idx, 1);
    else holdingsNext[idx] = { ...h, shares: h.shares - o.shares };
  }
  return { ...acct, holdings: holdingsNext,
    buyingPower: acct.buyingPower + (o.side === "buy" ? -1 : 1) * o.shares * fillPrice,
    orders: acct.orders.map(x => x.id === o.id ? { ...x, status: "filled" as const, price: fillPrice } : x),
    activity: [{ id: `fill-${o.id}`, date: "Nov 12", kind: "trade" as const,
      title: `${o.side === "buy" ? "Bought" : "Sold"} ${o.shares} ${o.ticker}`,
      detail: `Filled at $${fillPrice.toFixed(2)}`,
      amount: (o.side === "buy" ? -1 : 1) * o.shares * fillPrice }, ...acct.activity] };
}