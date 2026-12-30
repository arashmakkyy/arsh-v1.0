# Horizon Chart

A horizon chart that stacks many daily series as compact folded rows. Each
row folds its curve into bands of rising intensity, one hue above the
baseline and one below, so a dozen series fit in the height of two line
charts. A synced crosshair reads every row on the same day, rows sort by
name, peak swing or latest value on one spring, a band count setting folds
and unfolds every row together, and a legend explains how to read the bands.

## When to use

- Operations or growth dashboards comparing many markets, services or
  products against their own baseline over weeks or months.
- Monitoring views where the reader scans for which rows broke from normal
  and when, then reads exact values on one day.
- Any time series comparison where small multiples of line charts would need
  too much height.

## When not to use

- Use small multiples when there are only a few series and the reader needs
  axes and exact levels in each panel.
- Use a ridgeline for distributions rather than values over time.
- Use a streamgraph for parts adding up to a total over time.
- Use a line chart for one to four series read precisely against a y axis.

## Installation

```bash
npx shadcn@latest add @arsh/horizon-chart
```

## Usage

```tsx
import { HorizonChart } from "@/components/arsh/blocks/horizon-chart";

export default function MarketHealth({ markets, days }) {
  return (
    <HorizonChart
      title="Sessions against baseline"
      series={markets}
      days={days}
      baselineLabel="spring average"
      defaultBands={3}
      onDayChange={(index) => setInspectedDay(index)}
    />
  );
}
```

Render `<HorizonChart />` with no props for the sample data: fourteen
markets, daily sessions versus their spring averages, June to September
2026. The sample data lives in `data.ts` (`horizonSeries`, `horizonDays`,
`horizonMonthTicks`, `horizonDescription`).

## API reference

### HorizonChart

| Prop | Type | Default |
| --- | --- | --- |
| `series` | `HorizonSeries[]` | `horizonSeries` |
| `days` | `HorizonDay[]` | `horizonDays` |
| `ticks` | `HorizonTick[]` | `horizonMonthTicks` |
| `title` | `string` | `"Sessions against baseline"` |
| `description` | `string` | `horizonDescription` (empty string hides it) |
| `baselineLabel` | `string` | `"spring average"` |
| `defaultSort` | `"name" \| "peak" \| "latest"` | `"peak"` |
| `defaultBands` | `1 \| 2 \| 3 \| 4` | `3` |
| `extent` | `number` | largest value rounded up to a multiple of 12 |
| `formatValue` | `(value: number) => string` | signed whole percent, true minus |
| `onSortChange` | `(sort: HorizonSort) => void` | – |
| `onBandsChange` | `(bands: HorizonBands) => void` | – |
| `onDayChange` | `(index: number \| null) => void` | – |
| `className` | `string` | `""` |

Each `HorizonSeries` has an `id`, a `name` and one signed value per day as a
distance from its baseline (12 means 12% above, -8 means 8% below). Each
`HorizonDay` has a `short` label and a `long` label for the readout and
screen readers, oldest first. Each tick places a `label` at a day `index`.
Peak sorts by the largest swing from baseline in either direction, latest by
the value on the last day. One band draws a plain area chart. Values past
`extent` stay in the strongest band.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves to the sort switch, the band count switch and the chart. |
| Arrow keys | On a switch, moves the selection. On the chart, moves the crosshair one day. |
| Shift + Arrow | On the chart, moves the crosshair one week. |
| Home / End | On the chart, jumps to the first or last day. |
| Escape | On the chart, clears the crosshair and shows the latest day again. |

## Accessibility

- The chart is a focusable group with a keyboard hint; focusing it places
  the crosshair on the latest day.
- A visually hidden table lists every row with its latest value and its
  highest and lowest values with dates, in the current order.
- Moving the crosshair by keyboard announces the day with the highest and
  lowest row through one polite live region; sort and band changes are
  announced there too.
- Values carry a sign and the legend names both sides, so direction never
  depends on color alone. The color scale is an image with a full text
  label.
- Pointer focus draws no ring; keyboard focus shows the shared focus ring.

## Motion

- Changing the band count animates one motion value driving two custom
  properties on the root, so every layer folds or unfolds together on a
  no-overshoot spring, on transform and opacity alone.
- Sorting moves each row to its new place with a layout spring that never
  overshoots.
- The crosshair is a full-width track translated by a share of its own
  width, following the pointer on a short critically damped spring; it
  appears in place instead of sliding in from its last day.
- Reduced motion makes the fold, the reorder and the crosshair instant.

## Responsive behavior

- Rows share one plot column, so the crosshair spans every row at any width.
- Below a 560px container the name and value columns narrow, text steps down
  and the switches wrap under the title.
- Switches grow to 44px on touch. Tapping or dragging across the chart sets
  the crosshair and keeps it after the finger lifts; vertical scrolling is
  never captured.
- The legend moves under the readout on narrow screens and keeps its fixed
  scale so band changes never shift the layout.

## Notes for AI agents

- Choose it for 8 to 30 series on one time axis where each value is a
  deviation from a baseline: sessions against a seasonal average, latency
  against a target, demand against a forecast, returns against a benchmark.
- Pass signed values against the baseline, not raw levels. Convert levels
  first (value / baseline - 1) so rows of different sizes compare on one
  scale.
- The above side follows the accent hue and the below side its complement,
  both derived from the `--accent` token; a near-neutral accent falls back
  to blue above and amber below. Keep the derivation if you restyle.
- Every row always renders four layers per side; a layer above the band
  count covers values past the extent and stays empty, which is what lets
  the band count animate continuously.
- Comfortable up to about 40 rows of a few hundred days; beyond that,
  aggregate days into weeks.
