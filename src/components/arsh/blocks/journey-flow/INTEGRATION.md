# Journey Flow

A Sankey of trial journeys across funnel stages. A channel switch morphs every band, hovering a step or band traces that cohort through the whole journey with a tooltip, and selecting a step pins its breakdown in a side panel with rolling counts. A data table toggle shows the same numbers.

## When to use

- Showing where users go between funnel stages, such as visit to signup to activation.
- Comparing flows across acquisition channels with a segment switch.
- Tracing one step to see which paths lead into and out of it.

## When not to use

- Use cohort-retention to show how groups retain over time.
- Use bar-chart for a simple linear funnel without branching paths.
- Use metrics-dashboard for a general KPI overview.

## Installation

```bash
npx shadcn@latest add @arsh/journey-flow
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed as a registry dependency).

## Usage

```tsx
import { JourneyFlow } from "@/components/arsh/blocks/journey-flow/journey-flow";

export default function FunnelPage() {
  return <JourneyFlow className="funnel" />;
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | Appended to the root element. |

Nodes, links, and per-segment counts are sample data in `data.ts`; replace the link counts with your own and layout, tracing, and rates are computed from them. Selection is internal; there are no callbacks.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | In the segment switch, move between channels. On steps, Up/Down moves within a stage and Left/Right to the nearest step in the next or previous stage. |
| Home / End | Jump to the first or last step. |
| Enter / Space | Selects a step to trace its flows. |
| Escape | Clears the traced step. |

## Accessibility

- Segments form a `role="radiogroup"`; steps sit in a `role="toolbar"` with roving `tabIndex` and `aria-pressed`.
- The diagram is `role="img"` with a text summary; each step button's label includes its users and share of visitors.
- A polite live region announces visits and paid plans when the channel changes.
- The breakdown panel is a labelled aside, and the data table toggle exposes `aria-expanded` for a non-visual reading of the chart.

## Motion

- Ribbons morph their widths on a spring slightly slower than a control when the segment changes; counts follow a beat later and never overshoot.
- Tracing dims everything outside the cohort; panel text settles with a short rise and digits roll in place.
- Reduced motion swaps the morph for an instant change with an opacity fade.

## Responsive & RTL

- From an 860px container the detail panel sits beside the chart at 280px; below that it moves under the chart.
- Below 560px the segment switch fills the width and padding tightens, and below 480px step labels shrink to 10 to 11px.
- A ResizeObserver feeds the chart width, so ribbons re-lay out on resize rather than scaling.
- The chart mirrors in RTL; Latin labels and counts stay bidi-isolated.

## Notes for AI agents

- Use to show where users go between funnel steps on an analytics page.
- Replace the sample counts in `data.ts` with your counts; layout, tracing, and percentages are computed.
- Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.
