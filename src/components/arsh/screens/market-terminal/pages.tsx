import { useMemo, useState } from "react";
import { Ban, Check, ChevronDown, Clock, X } from "lucide-react";
import { money, num, pct, signedMoney } from "./data";
import { CompanyMark } from "./marks";
import type { ActivityRecord, BrokerageAccount, MarketSymbol, OrderRecord } from "./types";

export interface AccountStats {
  value: number; today: number; todayPct: number; total: number; totalPct: number; positionsValue: number;
}

export function Summary({ account, stats }: { account: BrokerageAccount; stats: AccountStats }) {
  const tone = (v: number) => (v >= 0 ? "text-tone-green" : "text-tone-rose");
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 pb-5 pt-4 min-[1080px]:grid-cols-4">
      <div>
        <p className="text-xs leading-[16.8px] text-muted">Account value</p>
        <p className="mt-1 text-[26px] font-medium leading-[30px] tracking-[-0.02em] tabular-nums text-foreground">
          <bdi dir="ltr">{money(stats.value)}</bdi></p>
      </div>
      <div>
        <p className="text-xs leading-[16.8px] text-muted">Today</p>
        <p className={`mt-1.5 text-[15px] font-medium leading-[21px] tabular-nums ${tone(stats.today)}`}>
          <bdi dir="ltr">{signedMoney(stats.today)}</bdi>{" "}
          <span className="text-xs font-medium"><bdi dir="ltr">{pct(stats.todayPct)}</bdi></span></p>
      </div>
      <div>
        <p className="text-xs leading-[16.8px] text-muted">Total return</p>
        <p className={`mt-1.5 text-[15px] font-medium leading-[21px] tabular-nums ${tone(stats.total)}`}>
          <bdi dir="ltr">{signedMoney(stats.total)}</bdi>{" "}
          <span className="text-xs font-medium"><bdi dir="ltr">{pct(stats.totalPct)}</bdi></span></p>
      </div>
      <div>
        <p className="text-xs leading-[16.8px] text-muted">Buying power</p>
        <p className="mt-1.5 text-[15px] font-medium leading-[21px] tabular-nums text-foreground">
          <bdi dir="ltr">{money(account.buyingPower)}</bdi></p>
      </div>
    </div>
  );
}

const thCls = "px-2 py-2 text-end text-xs font-normal leading-[16.8px] text-muted";
const tdCls = "px-2 text-end text-[13px] leading-[18.2px] tabular-nums";

export function PositionsPage({ account, symbols, prices, stats, selected, onSelect }: {
  account: BrokerageAccount; symbols: Record<string, MarketSymbol>; prices: Record<string, number>;
  stats: AccountStats; selected: string | null; onSelect: (t: string) => void;
}) {
  const [sortKey, setSortKey] = useState("value");
  const rows = useMemo(() => account.holdings.map(h => {
    const s = symbols[h.ticker]!; const price = prices[h.ticker] ?? s.price;
    const value = h.shares * price;
    return { h, s, price, value, today: h.shares * (price - s.previousClose),
      todayPct: ((price - s.previousClose) / s.previousClose) * 100,
      total: h.shares * (price - h.averageCost),
      totalPct: ((price - h.averageCost) / h.averageCost) * 100,
      alloc: stats.value ? (value / stats.value) * 100 : 0 };
  }).sort((a, b) => sortKey === "value" ? b.value - a.value
    : sortKey === "today" ? b.today - a.today : b.total - a.total),
  [account, symbols, prices, stats.value, sortKey]);
  const head = (label: string, key?: string, cls = "") => (
    <th scope="col" aria-sort={key && sortKey === key ? "descending" : undefined} className={`${thCls} ${cls}`}>
      {key
        ? <button type="button" onClick={() => setSortKey(key)}
            className={`inline-flex items-center gap-1 outline-none focus-visible:ring-2 focus-visible:ring-border-strong ${sortKey === key ? "text-foreground" : ""}`}>
            {label}{sortKey === key && <ChevronDown size={13} strokeWidth={1.5} />}</button>
        : label}
    </th>
  );
  return (
    <div className="px-3 pb-6">
      <div className="flex items-baseline justify-between px-2 pb-2 pt-1">
        <h2 className="text-[13px] font-medium leading-[14.3px] text-foreground">{rows.length} positions</h2>
        <span className="text-xs leading-[16.8px] text-muted">Select a position for details</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse">
          <thead><tr className="border-b border-border-subtle">
            <th scope="col" className={`${thCls} text-start`}>Symbol</th>
            {head("Shares")}{head("Avg cost", undefined, "max-[1080px]:hidden")}{head("Price")}
            {head("Market value", "value")}{head("Today", "today")}{head("Total return", "total")}
            {head("Allocation", undefined, "max-[1080px]:hidden")}
          </tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.h.ticker} className={`border-b border-border-subtle ${selected === r.h.ticker ? "bg-surface-muted" : ""}`}>
                <td className="px-2">
                  <button type="button" onClick={() => onSelect(r.h.ticker)}
                    className="flex h-12 items-center gap-2.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-border-strong">
                    <CompanyMark ticker={r.h.ticker} size={18} />
                    <span className="min-w-0">
                      <span className="block max-w-[36px] truncate text-[13px] font-medium leading-[18.2px] text-foreground"><bdi dir="ltr">{r.h.ticker}</bdi></span>
                      <span className="block max-w-[36px] truncate text-xs leading-[16.8px] text-muted">{r.s.name}</span>
                    </span>
                  </button>
                </td>
                <td className={`${tdCls} text-foreground`}><bdi dir="ltr">{r.h.shares}</bdi></td>
                <td className={`${tdCls} text-muted max-[1080px]:hidden`}><bdi dir="ltr">{num(r.h.averageCost)}</bdi></td>
                <td className={`${tdCls} text-foreground`}><bdi dir="ltr">{num(r.price)}</bdi></td>
                <td className={`${tdCls} font-medium text-foreground`}><bdi dir="ltr">{money(r.value)}</bdi></td>
                <td className={`${tdCls} ${r.today >= 0 ? "text-tone-green" : "text-tone-rose"}`}>
                  <bdi dir="ltr">{signedMoney(r.today)}</bdi> <span className="text-xs"><bdi dir="ltr">{pct(r.todayPct)}</bdi></span></td>
                <td className={`${tdCls} ${r.total >= 0 ? "text-tone-green" : "text-tone-rose"}`}>
                  <bdi dir="ltr">{signedMoney(r.total)}</bdi> <span className="text-xs"><bdi dir="ltr">{pct(r.totalPct)}</bdi></span></td>
                <td className={`${tdCls} text-foreground max-[1080px]:hidden`}>
                  <span className="me-2 inline-block h-[3px] w-12 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_14%,transparent)] align-middle">
                    <span className="block h-full rounded-full bg-foreground" style={{ width: `${Math.min(100, r.alloc)}%` }} />
                  </span><bdi dir="ltr">{r.alloc.toFixed(1)}%</bdi></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FilterTabs<T extends string>({ value, options, onChange, label }: {
  value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-[14px] bg-surface-muted p-1">
      {options.map(o => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}
          className={`h-8 rounded-[10px] px-3 text-[13px] leading-[18.2px] outline-none focus-visible:ring-2 focus-visible:ring-border-strong ${
            value === o.id ? "bg-surface text-foreground shadow-[0_1px_3px_oklch(20%_0_0/0.12)]" : "text-muted hover:text-foreground"}`}>
          {o.label}</button>
      ))}
    </div>
  );
}

const STATUS = {
  working: { label: "Working", Icon: Clock, cls: "bg-[color-mix(in_oklab,var(--tone-sky)_14%,transparent)] text-tone-sky" },
  filled: { label: "Filled", Icon: Check, cls: "bg-[color-mix(in_oklab,var(--tone-green)_14%,transparent)] text-tone-green" },
  canceled: { label: "Canceled", Icon: Ban, cls: "bg-surface-muted text-secondary" },
} as const;

export function OrdersPage({ orders, onCancel, onTicker }: {
  orders: OrderRecord[]; onCancel: (o: OrderRecord) => void; onTicker: (t: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | OrderRecord["status"]>("all");
  const rows = orders.filter(o => filter === "all" || o.status === filter);
  return (
    <div className="px-3 pb-6">
      <div className="flex items-center justify-between gap-3 px-2 pb-3 pt-1">
        <h2 className="text-[13px] font-medium leading-[14.3px] text-foreground">{orders.length} orders</h2>
        <FilterTabs label="Order filter" value={filter} onChange={setFilter} options={[
          { id: "all", label: "All" }, { id: "working", label: "Working" },
          { id: "filled", label: "Filled" }, { id: "canceled", label: "Canceled" }]} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse">
          <thead><tr className="border-b border-border-subtle">
            <th scope="col" className={`${thCls} text-start`}>Order</th>
            {["Type", "Price", "Total", "Time", "Status"].map(h => <th key={h} scope="col" className={thCls}>{h}</th>)}
            <th scope="col" className={thCls}><span className="sr-only">Actions</span></th>
          </tr></thead>
          <tbody>
            {rows.map(o => {
              const st = STATUS[o.status];
              return (
                <tr key={o.id} className="border-b border-border-subtle">
                  <td className="px-2">
                    <button type="button" onClick={() => onTicker(o.ticker)}
                      className={`flex h-10 items-center gap-2.5 text-start text-[13px] font-medium leading-[18.2px] outline-none focus-visible:ring-2 focus-visible:ring-border-strong ${o.status === "canceled" ? "text-muted" : "text-foreground"}`}>
                      <CompanyMark ticker={o.ticker} size={18} />
                      <bdi dir="ltr"><span className={o.side === "buy" ? "text-tone-green" : "text-tone-rose"}>{o.side === "buy" ? "Buy" : "Sell"}</span>
                      {" "}{o.shares} {o.ticker}</bdi>
                    </button>
                  </td>
                  <td className={`${tdCls} text-muted`}>{o.type === "limit" ? "Limit" : "Market"}</td>
                  <td className={`${tdCls} text-foreground`}><bdi dir="ltr">{num(o.price)}</bdi></td>
                  <td className={`${tdCls} text-foreground`}><bdi dir="ltr">{money(o.price * o.shares)}</bdi></td>
                  <td className={`${tdCls} text-muted`}><bdi dir="ltr">{o.time}</bdi></td>
                  <td className={tdCls}>
                    <span className={`inline-flex h-5 items-center gap-1 rounded-full px-2 text-[11px] font-medium leading-none ${st.cls}`}>
                      <st.Icon size={11} strokeWidth={1.8} />{st.label}</span>
                  </td>
                  <td className="w-10 px-1 text-end">
                    {o.status === "working" && (
                      <button type="button" aria-label={`Cancel ${o.side} ${o.shares} ${o.ticker}`} onClick={() => onCancel(o)}
                        className="grid h-8 w-8 place-items-center rounded-xl text-muted outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-border-strong">
                        <X size={15} strokeWidth={1.5} /></button>)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const KIND_LABEL = { trade: "Trade", dividend: "Dividend", transfer: "Transfer", interest: "Interest" } as const;

export function ActivityPage({ activity }: { activity: ActivityRecord[] }) {
  const [filter, setFilter] = useState<"all" | "trades" | "dividends" | "cash">("all");
  const rows = activity.filter(a => filter === "all"
    || (filter === "trades" && a.kind === "trade")
    || (filter === "dividends" && a.kind === "dividend")
    || (filter === "cash" && (a.kind === "transfer" || a.kind === "interest")));
  return (
    <div className="px-3 pb-6">
      <div className="flex items-center justify-between gap-3 px-2 pb-2 pt-1">
        <h2 className="text-[13px] font-medium leading-[14.3px] text-foreground">Recent activity</h2>
        <FilterTabs label="Activity filter" value={filter} onChange={setFilter} options={[
          { id: "all", label: "All" }, { id: "trades", label: "Trades" },
          { id: "dividends", label: "Dividends" }, { id: "cash", label: "Cash" }]} />
      </div>
      <ul>
        {rows.map(a => (
          <li key={a.id} className="grid grid-cols-[76px_1fr_auto] items-start gap-3 px-2 py-3">
            <span>
              <span className="block text-xs leading-[16.8px] text-muted">{a.date}</span>
              <span className={`mt-3 block text-xs leading-[16.8px] ${a.kind === "dividend" || a.kind === "interest" ? "text-tone-green" : "text-secondary"}`}>
                {KIND_LABEL[a.kind]}</span>
            </span>
            <span className="min-w-0 pt-5">
              <span className="block truncate text-[13px] font-medium leading-[18.2px] text-foreground">{a.title}</span>
              <span className="block truncate text-xs leading-[16.8px] text-muted">{a.detail}</span>
            </span>
            <span className={`pt-5 text-[13px] font-medium leading-[18.2px] tabular-nums ${a.amount > 0 ? "text-tone-green" : "text-foreground"}`}>
              <bdi dir="ltr">{signedMoney(a.amount)}</bdi></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
