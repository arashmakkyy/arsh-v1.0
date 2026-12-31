# Revenue Explorer

A SaaS revenue chart you zoom with a brush while paths, axes and figures glide to the range. Monthly MRR is broken into new, expansion and churn series over a seeded 24-month series, with KPI figures, series toggles, a prior-period comparison and a hover scrubber.

## When to use

- Monthly MRR or revenue broken into new, expansion, and churn on an analytics page.
- Charts where people need to zoom a date range with an overview brush and compare against a prior period.

## When not to use

- Use mrr-waterfall to explain how MRR moved between two points in time.
- Use metric-explorer for a row of KPI cards that open into a chart.
- Use a bar chart or sparkline for a small chart inside a card.

## Installation

```bash
npx shadcn@latest add @arsh/revenue-explorer
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` in the host app.

## Usage

```tsx
import { RevenueExplorer } from "@/components/arsh/blocks/revenue-explorer";

export default function AnalyticsPage() {
  return (
    <section>
      <RevenueExplorer />
    </section>
  );
}
```

Replace the seeded months in `data.ts` with your billing data; the chart, brush, KPIs and comparison compute everything from that series.

## API reference

### RevenueExplorer

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Extra classes merged onto the root section. |

No other props or callbacks; lift the data into props if you load it at runtime. `REVENUE_MONTHS` and the `RevenueMonth` type are exported for reuse.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | On the plot, step the scrubbed month. On the brush or its handles, move the window or one edge by a month. |
| Shift + Arrow keys | Move the brush or a handle by three months. |
| Home / End | Jump to the range start or end (plot), or to the timeline edges (brush). |
| Escape | Clears the scrubbed month on the plot. |

## Accessibility

- The brush window and both handles are `role="slider"` with `aria-valuenow` and month-name `aria-valuetext`.
- Series toggles use `aria-pressed` and the comparison toggle is a `role="switch"` with `aria-checked`.
- The plot is a focusable slider described by a live summary; a visually hidden table lists every month in range.

## Motion

- Paths, axes and ticks glide to the new range while totals roll digit by digit.
- Reduced motion jumps values instantly.

## Responsive & RTL

- Chart width follows its container through a ResizeObserver, so axes and paths recompute at any width.
- Below a 560px container padding tightens, KPIs stack into rows and the comparison control wraps under the series toggles.
- Layout mirrors with logical properties; chart geometry stays LTR with bidi-isolated Latin figures, matching time-series convention.
- The plot uses `touch-action: pan-y` so vertical page scroll still works, while the brush uses `touch-action: none` and pointer capture for dragging.

## Notes for AI agents

- Use for MRR or other monthly flow metrics (new, expansion, churn) on an analytics page.
- Replace the seeded series and `START_MRR` in `data.ts` with your billing series; geometry, summaries and y domains are computed from it.
- Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.
