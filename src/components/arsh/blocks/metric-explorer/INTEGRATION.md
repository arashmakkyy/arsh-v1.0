# Metric Explorer

KPI cards that open into a scrubbable chart and morph between metrics and ranges.

## When to use

- The top of a SaaS analytics or finance page with KPI cards that open into a chart.
- Dashboards where people move between a few metrics and date ranges.

## When not to use

- Static KPI tiles with no drill-down.
- A full dashboard layout with many unrelated widgets.

## Installation

```bash
npx shadcn@latest add @arsh/metric-explorer
```

## Usage

```tsx
import { MetricExplorer } from "@/components/arsh/blocks/metric-explorer";

export default function AnalyticsPage() {
  return (
    <main>
      <MetricExplorer />
    </main>
  );
}
```

Replace the seeded series in `data.ts` with daily values from your warehouse or metrics API; the range and comparison math stay the same. Series index 0 is the day before the window opens, and each metric's y-axis domain per range lives in `geometry.ts`.

## API reference

### MetricExplorer

A row of KPI cards that morph open into a scrubbable chart with metric tabs and a range switch (30D / 90D / 12M).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `labels` | `Partial<MetricExplorerLabels>` | English defaults | Override the title, updated stamp, legend, and announcements. |
| `className` | `string` | `""` | Extra classes on the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow left / Arrow right | On the metric tabs, switches metric; on the chart, steps back or forward one interval. |
| Home / End | Jumps to the first or last metric tab, or the first or last point in range. |
| Escape | Clears the scrubbed point, then closes the chart back to its card. |

## Accessibility

- Each card is a button whose label reads the value, change and range.
- The open chart uses a tablist and tabpanel, and the scrubber is a `role="slider"` with a dated `aria-valuetext`.
- The close button advertises Escape with `aria-keyshortcuts`, and a polite live region announces changes.

## Motion

- A card's surface morphs into the chart panel with a shared layout transition and back on close.
- The line morphs between metrics and ranges, the tab highlight slides with the selection, and the change figure rolls digit by digit.
- Reduced motion replaces the morph and slides with instant changes.

## Responsive & RTL

- Four cards per row drop to two below a 760px container and one below 440px.
- Below 640px tab values hide and the readout stacks; below 440px card padding shrinks.
- The chart uses `touch-action: pan-y`, so touch scrubbing does not block page scroll.
- Logical properties throughout; the chart itself stays left-to-right in RTL while tabs, legend and readout mirror.

## Notes for AI agents

- Use at the top of a SaaS analytics or finance page.
- Replace the sample data in `data.ts` and keep the declared prop types; do not invent props.
- Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.
