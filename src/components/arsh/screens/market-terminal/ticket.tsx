import { Minus, Plus, X } from "lucide-react";
import { money, num } from "./data";
import { CompanyMark } from "./marks";
import type { MarketSymbol, OrderRecord, OrderSide, OrderType } from "./types";

export interface TicketProps {
  symbol: MarketSymbol;
  price: number;
  held: number;
  buyingPower: number;
  side: OrderSide;
  type: OrderType;
  shares: number;
  limitPrice: number;
  pending: boolean;
  error: string | null;
  onSide: (s: OrderSide) => void;
  onType: (t: OrderType) => void;
  onShares: (n: number) => void;
  onLimitPrice: (n: number) => void;
  onSubmit: () => void;
  openOrders: OrderRecord[];
  showOpenOrders?: boolean;
  onCancel: (order: OrderRecord) => void;
  onOrderTicker: (ticker: string) => void;
}

function Segmented<T extends string>({ value, options, onChange, label }: {
  value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-[14px] bg-surface-muted p-1">
      {options.map(o => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}
          className={`h-8 rounded-[10px] px-3 text-[13px] leading-[18.2px] outline-none focus-visible:ring-2 focus-visible:ring-border-strong ${
            value === o.id ? "bg-surface text-foreground shadow-[0_1px_3px_oklch(20%_0_0/0.12)]" : "text-muted hover:text-foreground"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Ticket(p: TicketProps) {
  const unit = p.type === "limit" ? p.limitPrice : p.price;
  const cost = unit * p.shares;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <section aria-label={`Trade ${p.symbol.ticker}`} className="px-4 pb-3.5 pt-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[13px] font-medium leading-[14.3px] text-foreground"><bdi dir="ltr">Trade {p.symbol.ticker}</bdi></h2>
          <span className="text-xs leading-[16.8px] text-muted">
            {p.held > 0 ? <bdi dir="ltr">{p.held} shares held</bdi> : "No position"}
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Segmented label="Order side" value={p.side} onChange={p.onSide}
            options={[{ id: "buy", label: "Buy" }, { id: "sell", label: "Sell" }]} />
          <Segmented label="Order type" value={p.type} onChange={p.onType}
            options={[{ id: "market", label: "Market" }, { id: "limit", label: "Limit" }]} />
        </div>
        <div className="mt-4">
          <label htmlFor="mt-shares" className="text-xs font-medium leading-[16.8px] text-foreground">Shares</label>
          <div className="mt-1.5 flex h-10 w-[164px] items-center rounded-[14px] border border-border bg-surface px-1">
            <button type="button" aria-label="Decrease shares" onClick={() => p.onShares(Math.max(1, p.shares - 1))}
              className="grid h-8 w-6 place-items-center rounded-[10px] text-muted outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-border-strong">
              <Minus size={15} strokeWidth={1.5} /></button>
            <input id="mt-shares" inputMode="numeric" value={p.shares}
              onChange={e => p.onShares(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
              className="min-w-0 flex-1 bg-transparent text-center text-sm font-medium leading-[19.6px] tabular-nums text-foreground outline-none" />
            <button type="button" aria-label="Increase shares" onClick={() => p.onShares(p.shares + 1)}
              className="grid h-8 w-6 place-items-center rounded-[10px] text-muted outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-border-strong">
              <Plus size={15} strokeWidth={1.5} /></button>
          </div>
        </div>
        {p.type === "limit" && (
          <div className="mt-3">
            <label htmlFor="mt-limit" className="text-xs font-medium leading-[16.8px] text-foreground">Limit price</label>
            <div className="mt-1.5 flex h-10 w-[164px] items-center gap-1 rounded-[14px] border border-border bg-surface px-3">
              <span className="text-sm text-muted">$</span>
              <input id="mt-limit" inputMode="decimal" value={p.limitPrice}
                onChange={e => p.onLimitPrice(Number(e.target.value) || 0)}
                className="min-w-0 flex-1 bg-transparent text-sm font-medium tabular-nums text-foreground outline-none" />
            </div>
          </div>
        )}
        <dl className="mt-4 space-y-1 border-t border-border-subtle pt-2.5">
          {[
            [p.type === "limit" ? "Limit price" : "Market price", money(unit)],
            [p.side === "buy" ? "Estimated cost" : "Estimated proceeds", money(cost)],
            ["Buying power", money(p.buyingPower)],
          ].map(([k, val]) => (
            <div key={k} className="flex items-baseline justify-between gap-3">
              <dt className="text-[13px] leading-[18.2px] text-secondary">{k}</dt>
              <dd className="text-[13px] font-medium leading-[18.2px] tabular-nums text-foreground"><bdi dir="ltr">{val}</bdi></dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={p.onSubmit} disabled={p.pending}
          className="mt-5 h-10 w-full rounded-[14px] bg-foreground text-[13px] leading-[18.2px] text-background outline-none transition-transform active:scale-[0.97] disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-border-strong">
          {p.pending ? "Placing…" : `${p.side === "buy" ? "Buy" : "Sell"} ${p.shares} ${p.symbol.ticker}`}
        </button>
        {p.error
          ? <p role="status" className="mt-2 text-center text-[11.5px] leading-[16.1px] text-tone-rose">{p.error}</p>
          : <p className="mt-2 text-center text-[11.5px] leading-[16.1px] text-muted"><bdi dir="ltr">Kestrel paper trading. Orders are simulated.</bdi></p>}
      </section>
      {p.showOpenOrders !== false && (
      <section aria-label="Open orders" className="min-h-0 flex-1 border-t border-border-subtle">
        <div className="flex items-baseline justify-between px-4 pb-1 pt-3.5">
          <h2 className="text-[13px] font-medium leading-[14.3px] text-foreground">Open orders</h2>
          <span className="text-xs leading-[16.8px] text-muted tabular-nums">{p.openOrders.length || ""}</span>
        </div>
        <ul className="px-2 pb-2">
          {p.openOrders.map(o => (
            <li key={o.id} className="flex items-center">
              <button type="button" onClick={() => p.onOrderTicker(o.ticker)}
                className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 text-start outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-border-strong">
                <CompanyMark ticker={o.ticker} size={18} />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium leading-[18.2px] text-foreground">
                    <bdi dir="ltr"><span className={o.side === "buy" ? "text-tone-green" : "text-tone-rose"}>{o.side === "buy" ? "Buy" : "Sell"}</span>
                    {" "}{o.shares} {o.ticker}</bdi>
                  </span>
                  <span className="block truncate text-xs leading-[16.8px] text-muted">
                    <bdi dir="ltr">{o.type === "limit" ? `Limit at $${num(o.price)}` : "Market"}, placed {o.time}</bdi>
                  </span>
                </span>
              </button>
              <button type="button" aria-label={`Cancel ${o.side} ${o.shares} ${o.ticker}`} onClick={() => p.onCancel(o)}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-muted outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-border-strong">
                <X size={15} strokeWidth={1.5} /></button>
            </li>
          ))}
          {p.openOrders.length === 0 && <li className="px-2 py-2 text-[13px] text-muted">No open orders</li>}
        </ul>
      </section>)}
    </div>
  );
}
