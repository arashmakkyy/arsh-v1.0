# Sankey flow

Flows between stages as ribbons with drifting particles; hover any node or
ribbon to pour its share through the whole journey.

## When to use

- Showing how a total splits and recombines across three to five stages.
- Explaining where a funnel leaks, with the share at each step one hover away.
- Comparing two periods of the same flow by switching data.

## When not to use

- Use bar-chart for a simple linear funnel with no branches.
- Use sunburst for a strict hierarchy where each part has one parent.
- Avoid more than about 12 nodes per column; small flows become unreadable slivers.

## Installation

```bash
npx shadcn@latest add @arsh/sankey-flow
```

Installs the component files only; it has no registry dependencies. The Arsh
foundation tokens (`foundation.css`) must already be present in the host
app; they are never overwritten by item installs.

## Usage

```tsx
import { SankeyFlow } from "@/components/arsh/components/sankey-flow";

const nodes = [
  { id: "organic", label: "Organic" }, { id: "paid", label: "Paid" },
  { id: "activated", label: "Activated" }, { id: "inactive", label: "Not activated" },
  { id: "free", label: "Free" }, { id: "pro", label: "Pro" },
];
const links = [
  { source: "organic", target: "activated", value: 3380 }, { source: "organic", target: "inactive", value: 1820 },
  { source: "paid", target: "activated", value: 1990 }, { source: "paid", target: "inactive", value: 1910 },
  { source: "activated", target: "free", value: 3860 }, { source: "activated", target: "pro", value: 1510 },
];

export function SignupJourney() {
  return <SankeyFlow nodes={nodes} links={links} label="Signup journey" columns={["Source", "Activation", "Plan"]} unit="people" totalLabel="signups" />;
}
```

## API reference

### SankeyFlow

A Sankey diagram with smooth ribbons, values on every node, and fine
particles drifting along each flow. Hovering a node or ribbon pours the
share of every flow that passes through it, end to end. Sources wear the
series palette derived from the accent, and a trace pours in its source's hue.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `nodes` (required) | `{ id: string; label: string; column?: number }[]` | – | Nodes in the order they stack within each column. Columns default to each node's distance from a source. |
| `links` (required) | `{ source: string; target: string; value: number }[]` | – | Flows between node ids. A node's value is the larger of what flows in and out. |
| `label` (required) | `string` | – | Names the chart for assistive technology. |
| `columns` | `string[]` | – | Stage names printed above each column. Hidden when a name would not fit, and in the upright layout. |
| `unit` | `string` | `""` | Unit after values in the tooltip and table, such as "people". |
| `totalLabel` | `string` | `"the total"` | What the first column adds up to, used in shares such as "21% of signups". |
| `formatValue` | `(value: number) => string` | – | Formats node values, the tooltip, and the table. |
| `height` | `number` | `340` | Plot height in pixels. The upright layout below 420px wide uses at least 480. |
| `particles` | `boolean` | – | Controlled particles along the ribbons. |
| `defaultParticles` | `boolean` | `true` | Initial particles state when uncontrolled. |
| `onParticlesChange` | `(on: boolean) => void` | – | Called when the built in toggle is pressed. |
| `particleToggle` | `boolean` | `true` | Shows the Flow toggle under the plot. |
| `emptyLabel` | `string` | `"No flows yet"` | Shown when there are no positive links. |
| `labels` | `Partial<SankeyLabels>` | – | Overrides for the toggle, table headings, and tooltip wording. |
| `className` | `string` | – | Extra class on the figure. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Focuses the diagram and highlights the first node. |
| ArrowUp / ArrowDown | Moves between nodes in a column (left and right in the upright layout). |
| ArrowLeft / ArrowRight | Steps to the nearest node in the previous or next column (up and down in the upright layout). |
| Home / End | Jumps to the first or last column. |
| Escape | Clears the highlight. |

## Accessibility

- The plot is one focusable group; the node in focus is announced with its value, share of the total, and where it flows next.
- A visually hidden table lists every flow with its value and share of the source.
- Labels, particles, and ribbons are aria-hidden; the table and announcements carry the data.
- Highlighting uses the accent plus dimming of everything else, never color alone; values are printed on nodes.

## Motion

- Nodes and ribbons grow in from their centres on first view, and morph from the layout on screen to the new one when data changes.
- Focus pours the traced share into each ribbon on a short spring and drains it back out when focus leaves.
- Particles move at one constant speed on a canvas and pause when the chart is off screen.
- Reduced motion jumps to the final layout and removes particles and the toggle.

## Responsive & RTL

- Below 420px wide the diagram turns upright: stages run top to bottom and labels sit under each node at full width.
- On wide layouts the last column labels to its right in a gutter sized to its labels, so no two labels share a gap.
- Touch taps a node or ribbon to trace it and taps again to clear; the tooltip stays inside the plot.
- In `dir="rtl"` the stages mirror: sources sit at the inline start and ribbons pour toward the inline end, with Latin labels bidi-isolated.

## Notes for AI agents

- Choose it for funnels that split and merge: acquisition to activation to plan, budget sources to spend, traffic between pages.
- Keep node ids stable across datasets so switching periods morphs instead of redrawing.
- Order nodes within a column the way people read them, such as good outcomes on top; the layout keeps that order.
- Tracing assumes each node mixes what reaches it, which fits aggregates. Say so if exact per person paths matter.
