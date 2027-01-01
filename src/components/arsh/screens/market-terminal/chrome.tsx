import * as Dialog from "@radix-ui/react-dialog";
import { Menu, Search, Star } from "lucide-react";
import { LiveGlyph } from "./glyphs";
import type { MarketSymbol, PageId } from "./types";

const PAGE_LABEL: Record<PageId, string> = { trade: "Trade", positions: "Positions", orders: "Orders", activity: "Activity" };

export function Header({ accountName, page, ticker, starred, watchlistName, paused, onMenu, onStar, onToggleLive }: {
  accountName: string; page: PageId; ticker: string; starred: boolean; watchlistName: string;
  paused: boolean; onMenu: () => void; onStar: () => void; onToggleLive: () => void;
}) {
  return (
    <header className="flex h-[53px] shrink-0 items-center gap-2 border-b border-border-subtle pe-3 ps-5 max-[900px]:ps-3">
      <button type="button" aria-label="Open navigation" onClick={onMenu}
        className="grid h-8 w-8 place-items-center rounded-xl text-secondary outline-none hover:bg-surface-muted min-[900px]:hidden">
        <Menu size={17} strokeWidth={1.5} /></button>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px] leading-[18.2px]">
        <span className="text-muted max-[600px]:hidden">{accountName}</span>
        <span aria-hidden className="text-muted max-[600px]:hidden">›</span>
        <span className="font-medium text-foreground">{PAGE_LABEL[page]}</span>
        <span className="ms-1.5 text-xs leading-[16.8px] text-muted max-[700px]:hidden">
          <bdi dir="ltr">Market open, 14:05 ET</bdi></span>
      </nav>
      <div className="ms-auto flex items-center gap-2">
        {page === "trade" && <button type="button" aria-label={starred ? `Remove ${ticker} from ${watchlistName}` : `Add ${ticker} to ${watchlistName}`}
          aria-pressed={starred}
          onClick={onStar}
          className="grid h-8 w-8 place-items-center rounded-xl text-secondary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-border-strong">
          <Star size={17} strokeWidth={1.5} /></button>}
        <button type="button" onClick={onToggleLive} aria-pressed={!paused}
          className="flex h-8 w-[102px] items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-[13px] leading-[18.2px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-border-strong">
          <LiveGlyph />{paused ? "Paused" : "Live"}</button>
      </div>
    </header>
  );
}

export function SymbolSearch({ open, onOpenChange, symbols, prices, query, onQuery, onSelect }: {
  open: boolean; onOpenChange: (v: boolean) => void; symbols: MarketSymbol[];
  prices: Record<string, number>; query: string; onQuery: (q: string) => void;
  onSelect: (ticker: string) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[oklch(15%_0_0/0.4)]" />
        <Dialog.Content aria-label="Search symbols"
          className="fixed start-1/2 top-[18%] z-50 w-[min(420px,92vw)] -translate-x-1/2 rtl:translate-x-1/2 rounded-2xl border border-border bg-surface p-2 shadow-xl outline-none">
          <Dialog.Title className="sr-only">Search symbols</Dialog.Title>
          <div className="flex items-center gap-2 px-2">
            <Search size={16} strokeWidth={1.5} className="text-muted" />
            <input autoFocus value={query} onChange={e => onQuery(e.target.value)}
              placeholder="Search symbols" aria-label="Search symbols"
              className="h-10 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted" />
          </div>
          <ul className="max-h-64 overflow-y-auto">
            {symbols.filter(s => `${s.ticker} ${s.name}`.toLowerCase().includes(query.toLowerCase())).map(s => (
              <li key={s.ticker}>
                <button type="button" onClick={() => onSelect(s.ticker)}
                  className="flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-start text-[13px] outline-none hover:bg-surface-muted">
                  <span className="font-medium text-foreground"><bdi dir="ltr">{s.ticker}</bdi></span>
                  <span className="flex-1 truncate text-muted">{s.name}</span>
                  <span className="tabular-nums text-secondary"><bdi dir="ltr">{(prices[s.ticker] ?? s.price).toFixed(2)}</bdi></span>
                </button>
              </li>
            ))}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
