import type { ReactNode } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ArrowUpDown, Check, ChevronDown, PanelLeft, Plus } from "lucide-react";
import { money, pct } from "./data";
import { ActivityGlyph, OrdersGlyph, PositionsGlyph, TradeGlyph } from "./glyphs";
import { CompanyMark, TerraceMark } from "./marks";
import type { BrokerageAccount, MarketSymbol, PageId, Watchlist } from "./types";

export interface SidebarProps {
  expanded: boolean;
  onToggle: () => void;
  accounts: BrokerageAccount[];
  account: BrokerageAccount;
  onAccount: (id: string) => void;
  page: PageId;
  onPage: (page: PageId) => void;
  watchlists: Watchlist[];
  watchlist: Watchlist;
  onWatchlist: (id: string) => void;
  onNewWatchlist: () => void;
  onReorder: (tickers: string[]) => void;
  symbols: Record<string, MarketSymbol>;
  prices: Record<string, number>;
  ticker: string;
  onTicker: (ticker: string) => void;
  accountValue: number;
  todayPct: number;
  positionsCount: number;
  ordersCount: number;
  user: { name: string; detail?: string };
  inSheet?: boolean;
}

const PAGES: { id: PageId; label: string; Glyph: () => ReactNode }[] = [
  { id: "trade", label: "Trade", Glyph: TradeGlyph },
  { id: "positions", label: "Positions", Glyph: PositionsGlyph },
  { id: "orders", label: "Orders", Glyph: OrdersGlyph },
  { id: "activity", label: "Activity", Glyph: ActivityGlyph },
];

export function Orb({ size = 24 }: { size?: number }) {
  return <span aria-hidden className="block shrink-0 rounded-full" style={{
    width: size, height: size,
    background: "radial-gradient(circle at 32% 26%, oklch(96% 0.03 230) 0 18%, transparent 42%), radial-gradient(circle at 72% 82%, var(--tone-violet) 0 26%, transparent 58%), radial-gradient(circle at 50% 45%, var(--tone-sky), oklch(42% 0.13 255))",
    boxShadow: "inset 0 0 0 1px oklch(35% 0.08 255 / 0.45), inset -3px -4px 7px oklch(30% 0.1 265 / 0.5)",
  }} />;
}

const menuCls = "z-50 min-w-[228px] rounded-2xl border border-border bg-surface p-1.5 shadow-[0_16px_40px_oklch(20%_0_0/0.16)] outline-none";
const itemCls = "flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[13px] leading-[18.2px] outline-none data-[highlighted]:bg-surface-muted";

function WatchlistPanel(p: SidebarProps) {
  const rows = p.watchlist.tickers;
  const move = (i: number, dir: number) => {
    const next = [...rows]; const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!]; p.onReorder(next);
  };
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" className="flex h-8 items-center gap-1.5 rounded-[14px] border border-border bg-surface px-3 text-[13px] leading-[18.2px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-border-strong">
              {p.watchlist.name}<ChevronDown size={16} strokeWidth={1.5} className="text-muted" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className={menuCls} align="start" sideOffset={6}>
              {p.watchlists.map(w => (
                <DropdownMenu.Item key={w.id} className={itemCls} onSelect={() => p.onWatchlist(w.id)}>
                  <span className="flex-1">{w.name}</span>
                  {w.id === p.watchlist.id && <Check size={15} strokeWidth={1.5} />}
                </DropdownMenu.Item>
              ))}
              <DropdownMenu.Separator className="my-1.5 h-px bg-border-subtle" />
              <DropdownMenu.Item className={itemCls} onSelect={p.onNewWatchlist}>
                <Plus size={15} strokeWidth={1.5} />New watchlist
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        <span className="text-xs leading-[16.8px] text-muted"><bdi dir="ltr">{rows.length} symbols</bdi></span>
      </div>
      <ul className="mt-2" aria-label={`${p.watchlist.name} watchlist`}>
        {rows.map((t, i) => {
          const s = p.symbols[t]; if (!s) return null;
          const price = p.prices[t] ?? s.price;
          const change = ((price - s.previousClose) / s.previousClose) * 100;
          const active = t === p.ticker;
          return (
            <li key={t}>
              <button type="button" draggable aria-current={active || undefined}
                aria-label={`${t}, ${s.name}, ${price.toFixed(2)}, ${pct(change)} today. Alt arrow keys reorder.`}
                onClick={() => p.onTicker(t)}
                onDragStart={e => e.dataTransfer.setData("text/plain", String(i))}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); const from = Number(e.dataTransfer.getData("text/plain"));
                  const next = [...rows]; const [m] = next.splice(from, 1); next.splice(i, 0, m!); p.onReorder(next); }}
                onKeyDown={e => { if (e.altKey && e.key === "ArrowUp") { e.preventDefault(); move(i, -1); }
                  if (e.altKey && e.key === "ArrowDown") { e.preventDefault(); move(i, 1); } }}
                className={`flex h-8 w-full items-center gap-2 rounded-lg ps-3 pe-2.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-border-strong ${active ? "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)]" : "hover:bg-surface-muted"}`}>
                <CompanyMark ticker={t} />
                <span className={`w-[52px] text-[13px] font-medium leading-[18.2px] ${active ? "text-foreground" : "text-secondary"}`}><bdi dir="ltr">{t}</bdi></span>
                <span className={`flex-1 text-[13px] leading-[18.2px] tabular-nums ${active ? "text-foreground" : "text-secondary"}`}><bdi dir="ltr">{price.toFixed(2)}</bdi></span>
                <span className={`w-[54px] text-end text-xs leading-[16.8px] tabular-nums ${change >= 0 ? "text-tone-green" : "text-tone-rose"}`}><bdi dir="ltr">{pct(change)}</bdi></span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => p.onPage("positions")}
        className="mt-0 block w-full rounded-lg px-3 py-2 text-start outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-border-strong">
        <span className="block text-xs leading-[16.8px] text-muted">Account value</span>
        <span className="mt-0.5 flex items-baseline gap-3">
          <span className="text-[15px] font-medium leading-[21px] tabular-nums text-foreground"><bdi dir="ltr">{money(p.accountValue)}</bdi></span>
          <span className={`text-xs leading-[16.8px] tabular-nums ${p.todayPct >= 0 ? "text-tone-green" : "text-tone-rose"}`}><bdi dir="ltr">{pct(p.todayPct)} today</bdi></span>
        </span>
      </button>
    </div>
  );
}

function NavButtons(p: SidebarProps) {
  const expanded = p.expanded || !!p.inSheet;
  const counts: Partial<Record<PageId, number>> = { positions: p.positionsCount, orders: p.ordersCount };
  return (
    <nav aria-label="Brokerage" className={expanded ? "mt-1 space-y-0.5" : "mt-2 space-y-0.5 px-2"}>
      {PAGES.map(({ id, label, Glyph }) => (
        <button key={id} type="button" onClick={() => p.onPage(id)} aria-current={p.page === id ? "page" : undefined}
          aria-label={expanded ? undefined : label} title={expanded ? undefined : label}
          className={`flex h-8 items-center rounded-lg text-[13px] leading-[18.2px] outline-none focus-visible:ring-2 focus-visible:ring-border-strong ${
            expanded ? "w-full gap-2.5 px-3" : "w-10 justify-center"} ${
            p.inSheet
              ? p.page === id
                ? "border-[1.5px] border-[color-mix(in_oklab,var(--foreground)_75%,transparent)] bg-surface text-foreground"
                : "border-[1.5px] border-transparent text-secondary hover:bg-surface-muted"
              : p.page === id ? "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] text-foreground" : "text-secondary hover:bg-surface-muted"}`}>
          <Glyph />
          {expanded && <><span className="flex-1 text-start">{label}</span>
            {counts[id] != null && <span className="text-xs text-muted tabular-nums">{counts[id]}</span>}</>}
        </button>
      ))}
    </nav>
  );
}

export function Sidebar(p: SidebarProps) {
  if (!p.expanded && !p.inSheet) {
    return (
      <div className="flex h-full shrink-0">
        <div className="flex w-14 shrink-0 flex-col items-center border-e border-border py-2.5">
          <button type="button" onClick={p.onToggle} aria-label="Expand sidebar" title="Expand sidebar"
            className="grid h-8 w-8 place-items-center rounded-xl text-foreground outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-border-strong">
            <TerraceMark size={18} />
          </button>
          <NavButtons {...p} />
          <div className="mt-auto pb-1" title={`${p.user.name} ${p.user.detail ?? ""}`}><Orb /></div>
        </div>
        <div className="w-[232px] shrink-0 border-e border-border px-2 pb-2 pt-4">
          <WatchlistPanel {...p} />
        </div>
      </div>
    );
  }
  return (
    <div className={`flex h-full shrink-0 flex-col border-e border-border px-2 pb-2 pt-2.5 ${p.inSheet ? "w-[242px]" : "w-[288px]"}`}>
      <div className="flex items-center gap-1">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" className={`flex h-9 items-center gap-2 rounded-[10px] bg-surface-muted px-2.5 text-[13px] font-medium leading-[18.2px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-border-strong ${p.inSheet ? "" : "flex-1"}`}>
              <TerraceMark size={16} /><span className="flex-1 text-start">{p.account.name}</span>
              <ChevronDown size={15} strokeWidth={1.5} className="text-muted" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className={menuCls} align="start" sideOffset={6}>
              {p.accounts.map(a => (
                <DropdownMenu.Item key={a.id} className={itemCls} onSelect={() => p.onAccount(a.id)}>
                  <TerraceMark size={16} />
                  <span className="flex-1"><span className="block font-medium">{a.name}</span>
                    <span className="block text-xs text-muted">{a.detail}</span></span>
                  {a.id === p.account.id && <Check size={15} strokeWidth={1.5} />}
                </DropdownMenu.Item>
              ))}
              <DropdownMenu.Separator className="my-1.5 h-px bg-border-subtle" />
              <DropdownMenu.Item className={itemCls} onSelect={() => p.onPage("positions")}><PositionsGlyph />Positions</DropdownMenu.Item>
              <DropdownMenu.Item className={itemCls} onSelect={() => p.onPage("orders")}><OrdersGlyph />Orders</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        {!p.inSheet && (
          <button type="button" onClick={p.onToggle} aria-label="Collapse sidebar" title="Collapse sidebar"
            className="grid h-8 w-8 place-items-center rounded-xl text-secondary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-border-strong">
            <PanelLeft size={16} strokeWidth={1.5} />
          </button>
        )}
      </div>
      <NavButtons {...p} />
      <div className="mt-4 px-1"><WatchlistPanel {...p} /></div>
      <div className="mt-auto flex items-center gap-2 px-1 pb-1 pt-3">
        <Orb />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium leading-[16px] text-foreground">{p.user.name}</span>
          <span className="block truncate text-xs leading-[16px] text-muted">{p.user.detail}</span>
        </span>
        <ArrowUpDown size={14} strokeWidth={1.5} className="text-muted" />
      </div>
    </div>
  );
}
