# Data Flow

Data flow illustration. Sources (app, database, events) sit on one side, a processing core with a live count sits in the middle, and destinations (warehouse, dashboard, alerts) sit on the other. Records leave as hollow dots and travel curved paths. In the core they turn into solid accent squares, then fan out to each destination; alerts receives about every third record.

## When to use

- A hero or feature section explaining how data moves through a product.
- Docs pages introducing an ingestion, transform, or routing concept.
- Integration pages that show which sources feed which destinations.

## When not to use

- Use a sankey-style flow to show real volumes between stages.
- Use a pipeline status component for the live state of a CI or data job.
- Use a table or list when people need to act on individual records.

## Installation

```bash
npx shadcn@latest add @arsh/data-flow
```

Requires the Arsh foundation tokens and `arsh-brand-icons` in the host app.

## Usage

```tsx
import { DataFlow } from "@/components/arsh/data-flow";
import { AppWindow, LayoutDashboard, Warehouse } from "lucide-react";
import { SlackLogo, StripeLogo, SupabaseLogo } from "@/components/arsh/lib/brand-icons";

const sources = [
  { label: "App", meta: "Web and iOS", icon: <AppWindow size={16} /> },
  { label: "Database", meta: "Supabase", icon: <SupabaseLogo size={16} /> },
  { label: "Events", meta: "Stripe webhooks", icon: <StripeLogo size={16} /> },
];
const destinations = [
  { label: "Warehouse", meta: "Every record", icon: <Warehouse size={16} /> },
  { label: "Dashboard", meta: "Live metrics", icon: <LayoutDashboard size={16} /> },
  { label: "Alerts", meta: "Slack", icon: <SlackLogo size={16} />, share: 0.34 },
];

export function PipelineHero() {
  return <DataFlow sources={sources} destinations={destinations} core={{ label: "Transform" }} />;
}
```

Brand marks keep their full color; lucide icons follow the muted text color.

## API reference

### DataFlow

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sources` | `{ id?: string; label: string; meta?: string; detail?: string; icon?: string \| ReactNode; color?: string }[]` | `App, Database, Events` | Where records come from. Three read best. `meta` is the second line (hidden on narrow layouts), `detail` is the hover tag. `icon` is SVG path data on a 24 by 24 viewBox painted in `color`, an image URL for a full-color logo, or any ReactNode. |
| `destinations` | `{ id?: string; label: string; meta?: string; detail?: string; icon?: string \| ReactNode; color?: string; share?: number }[]` | `Warehouse, Dashboard, Alerts` | Where processed records go. `share` (0 to 1) thins out a destination evenly, so 0.34 sends about every third record, as alerts do in the default. |
| `core` | `{ label?: string; detail?: string; countLabel?: string; countStart?: number }` | `{ label: "Transform", countLabel: "processed", countStart: 12480 }` | The processing step: its name, hover tag, the word after the live count, and the number the count starts from. |
| `speed` | `number` | `1` | Multiplies the flow speed. At 1 a record takes about four seconds end to end. 0 holds still. |
| `paused` | `boolean` | `false` | Holds the flow still where it is, easing to rest instead of stopping in one frame. |
| `accent` | `string` | – | Color of processed records, trails, and active paths. Defaults to the accent token. |
| `label` | `string` | – | Accessible description of the diagram. Built from the source, core, and destination labels when left out. |
| `caption` | `ReactNode` | – | Optional visible caption under the diagram, rendered as a figcaption. |
| `className` | `string` | – | Extra class on the root figure. |
| `style` | `CSSProperties` | – | Inline styles on the root figure. |

## Keyboard interactions

- The diagram is a single `role="img"` element; nodes are not controls, so nothing enters the tab order.
- Hover tags repeat optional `detail` text and only appear for a mouse pointer.

## Accessibility

- The root figure carries `role="img"` and an aria-label describing the whole flow, built from the labels unless `label` is passed.
- Raw and processed records differ in shape (hollow dot, solid square), not only color.
- Pass `caption` for a visible explanation under the diagram.
- Reduced motion shows a still frame instead of the animated flow.

## Motion

- One rAF loop writes SVG transforms, opacity, and dash offsets straight to the DOM, and only when a value changed; React does not render per frame.
- Records travel along real cubic paths at an even pace from an arc-length table, eased in and out on each leg, with a short trail that stops at the core outline.
- In the core each record swells slightly as it morphs from a hollow dot into an accent square, the core outline widens and fades, and the dashed ring quickens for a moment. On the way out one copy carries the record while the others fade in as they split off, so the fan-out never clumps.
- Six records per 6.6 second cycle are a pure function of time, so the loop repeats seamlessly; ports and node borders light up as records leave and land.
- Speed changes, pausing, and hover (which slows the flow a little) ease on a critically damped spring.
- The loop stops off screen and in hidden tabs. Reduced motion shows a still frame: a raw record on each in path and a processed record on each out path.

## Responsive & RTL

- From 600px wide the flow runs inline with two-line nodes; below that it stacks with sources in a row above the core and destinations below, and `meta` lines hide.
- The diagram is measured in real pixels and drawn in an SVG viewBox of that size, so text and hairlines stay crisp at any width.
- In RTL the whole diagram mirrors: sources sit at the inline-start side and records flow toward the inline-end.
- Hover tags only appear for a mouse; touch shows the same diagram without them.

## Notes for AI agents

- Use it to explain a pipeline on a landing page or in docs: ingestion, ETL, event routing, sync.
- Keep labels to one or two words and put the product in `meta`, such as Database with Supabase.
- Use real brand logos only where the product matters to the story; keep generic roles on lucide icons.
- Use `share` on destinations that receive a subset, such as alerts, so the fan-out tells the truth.
