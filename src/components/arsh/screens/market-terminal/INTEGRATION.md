# Market Terminal

## When to use

A full brokerage/trading screen: watchlists, a live candlestick chart, an order
ticket with open orders, and positions/orders/activity pages for one or more
accounts. Use it as the main surface of a paper-trading or portfolio product.

## When not to use

For a read-only quote widget, a single price chart, or a portfolio summary card,
use a smaller block instead — this screen owns its sidebar, pages and ticket.

## Installation

Install through the Arsh registry (`@arsh/market-terminal`). It needs the Arsh
foundation tokens and the npm dependencies listed in `registry-item.json`
(Radix Dialog + Dropdown Menu, lucide-react). Installing it also installs
the shared `arsh-brand-icons` logo library used for the company marks.

## Usage

```tsx
import { MarketTerminal } from "@/components/arsh/screens/market-terminal";

<div className="h-dvh">
  <MarketTerminal
    defaultTicker="NVDA"
    defaultRange="6M"
    onPlaceOrder={order => console.log(order)}
    onCancelOrder={order => console.log(order.id)}
  />
</div>
```

The screen fills its parent (`h-full w-full`); give the parent a definite
height. With no props it renders the built-in Kestrel sample data.

## API reference

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `symbols` | `MarketSymbol[]` | sample 12 | Ticker, name, exchange, price, previous close, OHLC, volume, market cap, P/E, volatility |
| `watchlists` | `Watchlist[]` | sample 3 | Named ticker lists; reorder/star/new list are built in |
| `accounts` | `BrokerageAccount[]` | sample 2 | Holdings, buying power, orders, activity, tax lots per account |
| `holdings` | `Holding[]` | — | Overrides the first account's holdings |
| `buyingPower` | `number` | `24860.35` | Overrides the first account's buying power |
| `orders` | `OrderRecord[]` | — | Overrides the first account's orders |
| `user` | `{ name, detail? }` | Ava Mitchell | Sidebar footer identity |
| `defaultTicker` | `string` | `"NVDA"` | Initially charted symbol |
| `defaultRange` | `RangeId` | `"6M"` | `1D` `5D` `1M` `6M` `1Y` |
| `defaultPage` | `PageId` | `"trade"` | `trade` `positions` `orders` `activity` |
| `defaultAverages` | `AverageId[]` | `["ma20"]` | `ma20` / `ma50` overlays |
| `live` | `boolean` | `true` | Simulated price ticks |
| `tickInterval` | `number` | `1200` | Milliseconds between ticks |
| `onPlaceOrder` | `(order: OrderRequest) => void` | — | Fired on submit, before the simulated fill |
| `onCancelOrder` | `(order: OrderRecord) => void` | — | Fired when a working order is canceled |
| `className` | `string` | — | Merged onto the root |

Everything is simulated client-side: market and marketable limit orders fill
immediately (limit fills at the better market price), working limit orders
fill when a tick crosses their price, and fills update holdings, buying power,
orders and activity.

## Keyboard interactions

- `⌘K` / `Ctrl+K` opens symbol search.
- Watchlist rows: `Alt+↑` / `Alt+↓` reorder; rows are also draggable.
- Range and filter segmented controls: `←` / `→` move the selection.
- Chart (focused): `←` / `→` move the crosshair (`Shift` = 10 candles),
  `Home` / `End` jump to the ends, `+` / `−` zoom, `0` resets zoom,
  `Escape` clears the crosshair.
- `Escape` closes menus, the search dialog, the mobile navigation sheet and
  the position drawer (close button is focused on open).

## Accessibility

Pages are real buttons with `aria-current`; watchlist rows announce ticker,
name, price and today's change; the chart is a labelled `img` with a text
readout of the crosshair candle (OHLC, change, volume, moving averages);
segmented controls expose pressed state; order errors are announced via
`role="status"`; tables use column headers and `aria-sort` on the active
positions sort.

## Motion

Ticks glide the last candle and price line; the header price and watchlist
prices update in place; the position drawer replaces the ticket column; page
changes crossfade. With `prefers-reduced-motion`, transitions are effectively
instant and the canvas only redraws on state change.

## Responsive & RTL

Below 900px the sidebar becomes a navigation sheet; below 880px the ticket
and open orders stack under the chart and the page scrolls as one; below
600px the screen is edge-to-edge, quote stats drop to four columns and the
range control spans the width; table columns drop below 1080px. Layout uses
logical properties throughout, so RTL mirrors cleanly; tickers, prices and
other Latin/numeric runs are bidi-isolated.

## Notes for AI agents

- Do not hardcode a height on the component; size the parent instead.
- Pass real data through `symbols` / `accounts` / `watchlists`; keep tickers
  consistent across all three or rows will be skipped.
- `tickInterval` can be set very large to pin the sample quotes (as the demo
  does) while keeping the Live/Paused control functional.
- Company marks for the sample tickers come from `arsh-brand-icons`
  (AAPL/GOOGL/META keep inline Simple Icons CC0 variants matching the
  reference); unknown tickers fall back to a letter mark.
