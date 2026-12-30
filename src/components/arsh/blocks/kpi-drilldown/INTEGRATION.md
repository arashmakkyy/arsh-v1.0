# KPI Drilldown

KPI cards that expand into a full detail chart with period comparison and a
breakdown table, then fold back into the grid.

## When to use

- An analytics or finance overview where each number deserves a closer look.
- Executive dashboards that compare the current period with the previous one.

## When not to use

- Comparing many metrics on one chart.
- A static summary without drill down.
- Real-time monitoring where values change every second.

## Installation

```bash
npx shadcn@latest add @arsh/kpi-drilldown
```

## Usage

```tsx
import { KpiDrilldown } from "@/components/arsh/blocks/kpi-drilldown";

export function Overview({ metrics }: { metrics: Kpi[] }) {
  const [metric, setMetric] = useQueryState("metric");
  return <KpiDrilldown kpis={metrics} selected={metric} onSelectedChange={setMetric} />;
}
```

## API reference

### KpiDrilldown

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `kpis` | `Kpi[]` | sample metrics | Metrics: id, label, format, kind (total or rate), lowerIsBetter, daily series, breakdowns by dimension, and a description. |
| `dimensions` | `{ value: string; label: string }[]` | Plan / Region / Channel | Breakdown dimensions; values match keys in each metric's breakdowns. |
| `end` | `string` | today | ISO date of the last value in every series. |
| `defaultRange` | `"7" \| "30" \| "90"` | `"30"` | Initial range in days. |
| `selected` | `string \| null` | – | Controlled open metric id, or null for the grid. |
| `onSelectedChange` | `(id: string \| null) => void` | – | Called when a metric opens or closes. Use it to keep the selection in the URL. |
| `title` | `string` | `"Overview"` | Heading. |
| `className` | `string` | – | Class on the root. |

Each `Kpi` carries a daily `series` (oldest first), a `format`
(`"eur-k" | "eur" | "count" | "percent"`), a `kind` (`"total"` changes read in
percent, `"rate"` changes read in points), optional `lowerIsBetter` (churn,
latency), a `description`, and `breakdowns` keyed by dimension value. A
breakdown row has a `label`, a `share` percent, a `change`, and — for rate
metrics — an explicit `value`; totals derive the value from the share.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space on a card | Opens the metric; focus moves to the close button. |
| Escape | Folds the detail back into its card and returns focus to it. |
| Arrow left / Arrow right | Moves the chart cursor one day while the chart has focus. |

## Accessibility

- Cards are buttons whose name includes the value and the change.
- The detail is a labeled region; the grid behind it is hidden from assistive
  technology while it is open.
- The chart has a spoken summary and a keyboard cursor; changes pair an arrow
  and sign with color.
- Breakdowns are real tables with row headers.

## Motion

- The card grows into the detail on one spring, and the detail folds back into
  the same card.
- Every range is resampled to the same number of points, so sparklines and the
  detail line morph instead of redrawing.
- Values roll digit by digit when the range changes.
- The previous period line fades in and out with Compare; breakdown rows
  crossfade and their share bars fill with a small stagger.
- Reduced motion jumps between grid and detail and keeps short fades.

## Responsive & RTL

- Three columns above 760px, two down to 520px, then one (container queries).
- Below 520px the share column hides and the header wraps.
- The detail scrolls inside its panel when it is taller than the grid.
- Logical properties throughout; numbers and dates stay LTR inside RTL layouts.

## Notes for AI agents

- Give each metric at least twice the longest range of daily values so the
  comparison period exists.
- Use kind `rate` for percentages so changes read in points, and set
  `lowerIsBetter` for churn or latency.
- Keep `selected` in the URL with `onSelectedChange` so a detail can be shared.
- Six metrics fit best.
