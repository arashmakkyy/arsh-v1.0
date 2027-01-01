import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Chart } from "./chart";
import { Header, SymbolSearch } from "./chrome";
import { ACCOUNTS, SYMBOLS, WATCHLISTS } from "./data";
import { PositionDrawer } from "./drawer";
import { computeStats, fillOrder } from "./logic";
import { ActivityPage, OrdersPage, PositionsPage, Summary } from "./pages";
import { COUNTS, generateSeries } from "./series";
import { Sidebar } from "./sidebar";
import { Ticket } from "./ticket";
import { Quote, Readout, Toolbar } from "./trade";
import type { AverageId, BrokerageAccount, MarketSymbol, OrderRecord, OrderRequest,
  OrderSide, OrderType, PageId, RangeId, Watchlist } from "./types";
export interface MarketTerminalProps {
  symbols?: MarketSymbol[];
  watchlists?: Watchlist[];
  accounts?: BrokerageAccount[];
  holdings?: BrokerageAccount["holdings"];
  buyingPower?: number;
  orders?: OrderRecord[];
  user?: { name: string; detail?: string };
  defaultTicker?: string;
  defaultRange?: RangeId;
  defaultPage?: PageId;
  defaultAverages?: AverageId[];
  live?: boolean;
  tickInterval?: number;
  onPlaceOrder?: (order: OrderRequest) => void;
  onCancelOrder?: (order: OrderRecord) => void;
  className?: string;
}
export function MarketTerminal({
  symbols = SYMBOLS, watchlists: watchlistProp = WATCHLISTS, accounts: accountProp = ACCOUNTS,
  holdings, buyingPower, orders, user = { name: "Ava Mitchell", detail: "ava.mitchell@fastmail.com" },
  defaultTicker = "NVDA", defaultRange = "6M", defaultPage = "trade",
  defaultAverages = ["ma20"], live = true, tickInterval = 1200,
  onPlaceOrder, onCancelOrder, className = "",
}: MarketTerminalProps) {
  const symbolMap = useMemo(() => Object.fromEntries(symbols.map(s => [s.ticker, s])), [symbols]);
  const [prices, setPrices] = useState<Record<string, number>>(
    () => Object.fromEntries(symbols.map(s => [s.ticker, s.price])));
  const [accounts, setAccounts] = useState<BrokerageAccount[]>(() => accountProp.map((a, i) => i === 0
    ? { ...a, holdings: holdings ?? a.holdings, buyingPower: buyingPower ?? a.buyingPower, orders: orders ?? a.orders }
    : a));
  const [accountId, setAccountId] = useState(accounts[0]!.id);
  const account = accounts.find(a => a.id === accountId) ?? accounts[0]!;
  const [watchlists, setWatchlists] = useState(watchlistProp);
  const [watchlistId, setWatchlistId] = useState(watchlists[0]!.id);
  const watchlist = watchlists.find(w => w.id === watchlistId) ?? watchlists[0]!;
  const [page, setPage] = useState<PageId>(defaultPage);
  const [ticker, setTicker] = useState(defaultTicker);
  const [range, setRange] = useState<RangeId>(defaultRange);
  const [averages, setAverages] = useState<AverageId[]>(defaultAverages);
  const [expanded, setExpanded] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [crosshair, setCrosshair] = useState<number | null>(null);
  const [view, setView] = useState<{ start: number; count: number } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [side, setSide] = useState<OrderSide>("buy");
  const [type, setType] = useState<OrderType>("market");
  const [shares, setShares] = useState(10);
  const [limitPrice, setLimitPrice] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const idRef = useRef(100);
  const symbol = symbolMap[ticker] ?? symbols[0]!;
  const price = prices[ticker] ?? symbol.price;
  const candles = useMemo(() => generateSeries(symbol, range, price), [symbol, range, price]);
  const chartView = view ?? { start: 0, count: candles.length };
  const readoutIndex = Math.min(crosshair ?? candles.length - 1, candles.length - 1);
  const held = account.holdings.find(h => h.ticker === ticker)?.shares ?? 0;
  const openOrders = account.orders.filter(o => o.status === "working");
  const stats = useMemo(() => computeStats(account, symbolMap, prices), [account, symbolMap, prices]);
  const patchAccount = useCallback((id: string, fn: (a: BrokerageAccount) => BrokerageAccount) =>
    setAccounts(prev => prev.map(a => (a.id === id ? fn(a) : a))), []);
  useEffect(() => {
    if (!live || paused) return;
    const timer = setInterval(() => {
      setPrices(prev => {
        const next = { ...prev };
        for (const s of symbols) {
          const drift = (Math.random() - 0.5) * 2 * s.volatility * 0.16;
          next[s.ticker] = Math.max(0.01, (prev[s.ticker] ?? s.price) * (1 + drift));
        }
        setAccounts(accts => accts.map(acct => {
          let result = acct;
          for (const o of acct.orders) {
            if (o.status !== "working" || o.type !== "limit") continue;
            const p = next[o.ticker] ?? 0;
            if ((o.side === "buy" && p <= o.price) || (o.side === "sell" && p >= o.price))
              result = fillOrder(result, o, o.price);
          }
          return result;
        }));
        return next;
      });
    }, tickInterval);
    return () => clearInterval(timer);
  }, [live, paused, tickInterval, symbols]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const mobileView = (count: number) => {
    const visible = window.innerWidth < 360 ? 44 : 64;
    return window.innerWidth < 700 && count > visible
      ? { start: count - visible, count: visible } : null;
  };
  useEffect(() => { setView(mobileView(candles.length)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const selectTicker = (t: string) => { setTicker(t); setCrosshair(null); setView(mobileView(candles.length)); setError(null); setSheetOpen(false); };
  const starred = watchlist.tickers.includes(ticker);
  const placeOrder = () => {
    const unit = type === "limit" ? limitPrice : price;
    if (shares <= 0) return setError("Enter at least one share.");
    if (type === "limit" && limitPrice <= 0) return setError("Enter a limit price.");
    if (side === "buy" && shares * unit > account.buyingPower) return setError("Not enough buying power for this order.");
    if (side === "sell" && shares > held) return setError(`You hold ${held} shares of ${ticker}.`);
    setError(null); setPending(true);
    const request: OrderRequest = { accountId, ticker, side, type, shares, price: unit };
    onPlaceOrder?.(request);
    const order: OrderRecord = { id: `o${idRef.current++}`, ticker, side, type, shares,
      price: unit, status: "working", time: "14:05" };
    window.setTimeout(() => {
      setPending(false);
      patchAccount(accountId, acct => {
        const withOrder = { ...acct, orders: [order, ...acct.orders] };
        const marketable = type === "market"
          || (side === "buy" && limitPrice >= price) || (side === "sell" && limitPrice <= price);
        return marketable ? fillOrder(withOrder, order, price) : withOrder;
      });
    }, 450);
  };
  const cancelOrder = (order: OrderRecord) => {
    onCancelOrder?.(order);
    patchAccount(accountId, acct => ({ ...acct,
      orders: acct.orders.map(o => o.id === order.id ? { ...o, status: "canceled" as const } : o) }));
  };
  const toggleStar = () => setWatchlists(w => w.map(x => x.id === watchlistId
    ? { ...x, tickers: starred ? x.tickers.filter(t => t !== ticker) : [...x.tickers, ticker] } : x));
  const sidebarProps = {
    expanded, onToggle: () => setExpanded(v => !v),
    accounts, account, onAccount: setAccountId, page,
    onPage: (p: PageId) => { setPage(p); setSheetOpen(false); },
    watchlists, watchlist, onWatchlist: setWatchlistId,
    onNewWatchlist: () => {
      const id = `w${idRef.current++}`;
      setWatchlists(w => [...w, { id, name: `Watchlist ${w.length + 1}`, tickers: [ticker] }]);
      setWatchlistId(id);
    },
    onReorder: (tickers: string[]) => setWatchlists(w => w.map(x => x.id === watchlistId ? { ...x, tickers } : x)),
    symbols: symbolMap, prices, ticker, onTicker: selectTicker,
    accountValue: stats.value, todayPct: stats.todayPct,
    positionsCount: account.holdings.length, ordersCount: openOrders.length, user,
  };
  const ticket = (
    <Ticket symbol={symbol} price={price} held={held} buyingPower={account.buyingPower}
      side={side} type={type} shares={shares}
      limitPrice={limitPrice || Math.round(price * 100) / 100}
      pending={pending} error={error}
      onSide={setSide} onType={t => { setType(t); if (t === "limit") setLimitPrice(Math.round(price * 100) / 100); }}
      onShares={setShares} onLimitPrice={setLimitPrice} onSubmit={placeOrder}
      openOrders={openOrders} showOpenOrders={page !== "orders"} onCancel={cancelOrder} onOrderTicker={selectTicker} />
  );
  const drawerSymbol = selected ? symbolMap[selected] : undefined;
  const aside = drawerSymbol && account.holdings.some(h => h.ticker === selected) ? (
    <PositionDrawer account={account} symbol={drawerSymbol} price={prices[selected!] ?? drawerSymbol.price}
      stats={stats} onClose={() => setSelected(null)}
      onChart={() => { selectTicker(selected!); setPage("trade"); }}
      onTrade={s => { selectTicker(selected!); setSide(s); setSelected(null); setPage("trade"); }} />
  ) : ticket;
  return (
    <div className={`flex h-full w-full min-h-0 bg-background text-foreground ${className}`}>
      <div className="hidden h-full min-[900px]:block"><Sidebar {...sidebarProps} /></div>
      <Dialog.Root open={sheetOpen} onOpenChange={setSheetOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-[oklch(15%_0_0/0.4)]" />
          <Dialog.Content aria-label="Navigation"
            className="fixed inset-y-0 start-0 z-50 bg-background shadow-xl outline-none">
            <Dialog.Title className="sr-only">Navigation</Dialog.Title>
            <button type="button" aria-label="Close navigation" onClick={() => setSheetOpen(false)}
              className="absolute end-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-xl text-secondary outline-none hover:bg-surface-muted">
              <X size={16} strokeWidth={1.5} /></button>
            <Sidebar {...sidebarProps} expanded inSheet />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <main className="min-w-0 flex-1 p-2 ps-0 max-[900px]:ps-2 max-[600px]:p-0">
        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-surface max-[600px]:rounded-none max-[600px]:border-0">
          <Header accountName={account.name} page={page} ticker={ticker} starred={starred}
            watchlistName={watchlist.name} paused={paused} onMenu={() => setSheetOpen(true)}
            onStar={toggleStar} onToggleLive={() => setPaused(v => !v)} />

          <div className="flex min-h-0 flex-1 max-[880px]:flex-col max-[880px]:overflow-y-auto">
            <section className="flex min-w-0 flex-1 flex-col min-[880px]:min-h-0">
              {page === "trade" && (
                <>
                  <Quote symbol={symbol} price={price} />
                  <Toolbar range={range} averages={averages}
                    onRange={r => { setRange(r); setView(mobileView(COUNTS[r])); setCrosshair(null); }}
                    onToggleAverage={a => setAverages(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a])}
                    onZoom={dir => setView(dir === "reset" ? { start: 0, count: candles.length }
                      : dir === "in" ? { start: chartView.start, count: Math.max(12, Math.round(chartView.count * 0.75)) }
                      : { start: Math.max(0, chartView.start - 8), count: Math.min(candles.length, Math.round(chartView.count * 1.35)) })} />
                  <div className="relative min-h-[280px] flex-1 px-2 pb-2 ps-5 max-[880px]:h-[320px] max-[880px]:flex-none">
                    <Readout candle={candles[readoutIndex]!} candles={candles} index={readoutIndex}
                      range={range} averages={averages} volume={symbol.volume} />
                    <Chart candles={candles} range={range} averages={averages}
                      crosshair={crosshair} view={chartView} lastPrice={price}
                      up={price >= symbol.previousClose}
                      onCrosshair={setCrosshair} onView={setView}
                      label={`${symbol.name} ${range} candlestick chart, last price ${price.toFixed(2)}`} />
                  </div>
                </>
              )}
              {page !== "trade" && (
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <Summary account={account} stats={stats} />
                  {page === "positions" && (
                    <PositionsPage account={account} symbols={symbolMap} prices={prices} stats={stats}
                      selected={selected} onSelect={setSelected} />)}
                  {page === "orders" && (
                    <OrdersPage orders={account.orders} onCancel={cancelOrder} onTicker={selectTicker} />)}
                  {page === "activity" && <ActivityPage activity={account.activity} />}
                </div>
              )}
            </section>
            <aside className="flex w-[332px] shrink-0 flex-col border-s border-border-subtle max-[880px]:w-full max-[880px]:border-s-0 max-[880px]:border-t">
              {aside}
            </aside>
          </div>
        </div>
      </main>

      <SymbolSearch open={searchOpen} onOpenChange={setSearchOpen} symbols={symbols}
        prices={prices} query={query} onQuery={setQuery}
        onSelect={t => { selectTicker(t); setPage("trade"); setSearchOpen(false); }} />
    </div>
  );
}
