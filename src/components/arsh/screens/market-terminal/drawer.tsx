import type { ReactNode } from "react";
import { X } from "lucide-react";
import { money, pct, signedMoney } from "./data";
import { CompanyMark } from "./marks";
import type { AccountStats } from "./pages";
import type { BrokerageAccount, MarketSymbol } from "./types";

export function PositionDrawer({ account, symbol, price, stats, onClose, onChart, onTrade }: {
  account: BrokerageAccount; symbol: MarketSymbol; price: number; stats: AccountStats;
  onClose: () => void; onChart: () => void; onTrade: (side: "buy" | "sell") => void;
}) {
  const holding = account.holdings.find(h => h.ticker === symbol.ticker);
  if (!holding) return null;
  const value = holding.shares * price;
  const total = holding.shares * (price - holding.averageCost);
  const today = holding.shares * (price - symbol.previousClose);
  const lots = account.taxLots?.[symbol.ticker] ?? [
    { shares: holding.shares, cost: holding.averageCost, detail: "Long term" }];
  const row = (k: string, val: ReactNode, tone = "") => (
    <div className="flex items-baseline justify-between gap-3 border-b border-border-subtle py-2.5">
      <dt className="text-[13px] leading-[18.2px] text-secondary">{k}</dt>
      <dd className={`text-[13px] font-medium leading-[18.2px] tabular-nums ${tone || "text-foreground"}`}>{val}</dd>
    </div>
  );
  return (
    <div role="dialog" aria-label={`${symbol.name} position`} className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-start gap-2.5 px-4 pt-3.5">
        <CompanyMark ticker={symbol.ticker} size={20} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium leading-[15.4px] text-foreground">{symbol.name}</span>
          <span className="block text-xs leading-[16.8px] text-muted"><bdi dir="ltr">{holding.shares} shares of {symbol.ticker}</bdi></span>
        </span>
        <button type="button" aria-label="Close position details" onClick={onClose} autoFocus
          className="grid h-9 w-9 place-items-center rounded-full border-2 border-foreground text-foreground outline-none focus-visible:ring-2 focus-visible:ring-border-strong">
          <X size={16} strokeWidth={2} /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <p className="mt-4 text-[26px] font-medium leading-[30px] tracking-[-0.02em] tabular-nums text-foreground">
          <bdi dir="ltr">{money(value)}</bdi></p>
        <p className={`mt-1 text-[15px] font-medium leading-[21px] tabular-nums ${total >= 0 ? "text-tone-green" : "text-tone-rose"}`}>
          <bdi dir="ltr">{signedMoney(total)}</bdi> <span className="text-xs"><bdi dir="ltr">{pct((price - holding.averageCost) / holding.averageCost * 100)}</bdi></span></p>
        <dl className="mt-4">
          {row("Today", <><bdi dir="ltr">{signedMoney(today)}</bdi> <span className="text-xs"><bdi dir="ltr">{pct((price - symbol.previousClose) / symbol.previousClose * 100)}</bdi></span></>,
            today >= 0 ? "text-tone-green" : "text-tone-rose")}
          {row("Average cost", <bdi dir="ltr">{money(holding.averageCost)}</bdi>)}
          {row("Cost basis", <bdi dir="ltr">{money(holding.shares * holding.averageCost)}</bdi>)}
          {row("Last price", <bdi dir="ltr">{money(price)}</bdi>)}
          {row("Share of portfolio", <bdi dir="ltr">{(stats.value ? value / stats.value * 100 : 0).toFixed(1)}%</bdi>)}
        </dl>
        <h3 className="mt-5 text-[13px] font-medium leading-[14.3px] text-foreground">Tax lots</h3>
        <ul className="mt-2">
          {lots.map((lot, i) => (
            <li key={i} className="flex items-start justify-between gap-3 py-2">
              <span>
                <span className="block text-[13px] font-medium leading-[18.2px] text-foreground"><bdi dir="ltr">{lot.shares} shares</bdi></span>
                <span className="block text-xs leading-[16.8px] text-muted">{lot.detail}</span>
              </span>
              <span className="text-end">
                <span className="block text-[12.5px] leading-[17.5px] tabular-nums text-foreground"><bdi dir="ltr">{money(lot.cost)}</bdi></span>
                <span className={`block text-[12.5px] leading-[17.5px] tabular-nums ${price >= lot.cost ? "text-tone-green" : "text-tone-rose"}`}>
                  <bdi dir="ltr">{signedMoney(lot.shares * (price - lot.cost))}</bdi></span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex gap-2 border-t border-border-subtle p-3">
        <button type="button" onClick={onChart}
          className="h-10 flex-1 rounded-[14px] border border-border text-[13px] text-foreground outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-border-strong">View chart</button>
        <button type="button" onClick={() => onTrade("sell")}
          className="h-10 flex-1 rounded-[14px] border border-border text-[13px] text-foreground outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-border-strong">Sell</button>
        <button type="button" onClick={() => onTrade("buy")}
          className="h-10 flex-1 rounded-[14px] bg-foreground text-[13px] text-background outline-none focus-visible:ring-2 focus-visible:ring-border-strong">Buy more</button>
      </div>
    </div>
  );
}
