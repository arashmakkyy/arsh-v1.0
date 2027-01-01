# Usage Forecast

A billing period usage chart with a forecast cone and a draggable budget that dates the crossing.

## When to use

- Billing or usage pages that warn customers before they hit a budget.
- Metered products that show month to date usage with a forecast range.

## When not to use

- Use usage-meter for a simple progress bar against a limit.
- Use usage-pricing to estimate price from usage before buying.
- Use metric-explorer for general KPIs without a budget.

## Installation

```bash
npx shadcn@latest add @arsh/usage-forecast
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (declared in `registryDependencies`).

## Usage

```tsx
import { UsageForecast } from "@/components/arsh/blocks/usage-forecast";

export default function BillingUsagePage() {
  return (
    <section>
      <UsageForecast />
    </section>
  );
}
```

## API reference

### UsageForecast

Takes no required props; readings and metrics are sample data in `usage-data.ts`, and alert emails are simulated. An optional `className` is merged onto the root section.

Replace `METRICS` and the daily readings in `usage-data.ts` with your metering data. Each metric declares its unit, decimals, default budget and step, axis range and ticks, overage rate, measured readings (Sep 1–22), forecast readings (Sep 23–30), and likely-range bounds. Persist budget and alert rule changes to your billing settings; they are local state in the preview.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | On the plot, steps one day; on the budget handle, moves the budget one step. |
| Page up / Page down | Jumps a week on the plot, or five steps on the budget handle. |
| Home / End | Jumps to the first or last day, or to the minimum or maximum budget. |
| Escape | Clears the inspected day on the plot. |

## Accessibility

- The plot and the budget handle are `role="slider"` elements with `aria-valuetext` in plain words.
- The chart SVG has a full sentence label and is described by a data table; a polite live region reads the forecast summary.
- Alert rules are toggle buttons with `aria-pressed` and labels that include their current status.

## Motion

- The budget line follows drags directly and settles on a snappy spring when released or moved by keyboard.
- The crossing marker and inspection panel follow the scrubbed day on springs; numbers roll with the animated counter.
- Reduced motion drops the springs and applies changes immediately.

## Responsive & RTL

- Chart width follows its container through a ResizeObserver, and below 560px KPIs and the legend tighten.
- The plot uses `touch-action: pan-y` for scrubbing, while the budget handle uses `touch-action: none` so it can be dragged on touch.
- Layout mirrors with logical properties in RTL; the chart plot itself stays LTR like a time axis, with Latin values bidi-isolated.

## Notes for AI agents

- Use on a billing or usage page to warn customers before they hit a budget.
- Replace `METRICS` and daily readings in `usage-data.ts` with your metering data.
- Persist budget and alert rule changes to your billing settings; they are local state in the preview.
