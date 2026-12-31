# MRR Waterfall

## When to use

Use this block on a SaaS finance or revenue dashboard to explain how MRR moved
between two points in time: starting MRR, new business, expansion, reactivation,
contraction, churn, and ending MRR. Each bar opens the accounts behind that
movement, so it suits monthly/quarterly revenue reviews where the follow-up
question is always "which accounts drove that?".

## When not to use

Do not use it for a simple MRR trend over time (use a line/area chart), for
cash collected rather than recurring revenue, or when movements do not sum
exactly from the starting to the ending level — the bridge geometry assumes
`start + gains − losses = end`.

## Installation

Install the `mrr-waterfall` registry item (`@arsh-pro/mrr-waterfall`). It
depends on `lucide-react`, `motion`, and `tailwind-merge`, plus the
`arsh-motion-tokens` registry item. The Arsh foundation tokens (surface,
foreground, accent, success, danger, border) must be present, as with every
Arsh item.

## Usage

```tsx
import { MrrWaterfall } from "@/components/arsh/blocks/mrr-waterfall";

export function RevenueSection() {
  return <MrrWaterfall />;
}
```

With no props it renders the bundled sample data (Jul/Aug/Sep/Q3 2025). Pass
your own `periods` to use real data:

```tsx
<MrrWaterfall periods={periods} defaultPeriodId="q3" defaultMovementIndex={1} />
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `periods` | `MrrPeriod[]` | sample data | Periods offered in the period segmented control. |
| `title` | `string` | `"MRR movement"` | Card heading. |
| `defaultPeriodId` | `string` | last period | Initially selected period. |
| `defaultMovementIndex` | `number` | `1` (New business) | Initially selected bar, by index. |
| `className` | `string` | — | Extra classes on the root section. |

`MrrPeriod` is `{ id, label, range, headline, since, stats, movements }` where
`stats` is `{ nrr, quickRatio, logoChurn }` (percent, ratio, percent) and
`movements` is exactly seven `MrrMovement` entries in bridge order:
start, new, expansion, reactivation, contraction, churn, end. Each movement
is `{ id, kind, axis, shortAxis, title, amount, accounts, meta, rows }`;
`amount` is signed for gains/losses and the absolute MRR level for start/end.
`rows` are the top accounts `{ name, amount, detail }`, conventionally ending
with an "Other accounts" roll-up row. `SAMPLE_PERIODS` is exported as a
starting point.

## Keyboard interactions

The bars form a `radiogroup` with roving tabindex. Tab reaches the selected
bar; Arrow keys move and select (wrapping at both ends), Home/End jump to the
first/last bar. Period and unit segmented controls are regular buttons.
Hovering a bar with a fine pointer previews its accounts panel; clicking (or
tapping) selects it.

## Accessibility

Each bar is a `radio` labelled with its movement, amount, and account count
(e.g. "Churn, −$26,540, 118 accounts cancelled"). Selection changes are
announced through a polite live region. The SVG chart carries a text summary,
and a visually hidden table lists every movement with amount, share of
starting MRR, and account count. The accounts panel is labelled by the
selected movement heading. Rolling counters expose their final value to
assistive technology and hide the digit columns.

## Motion

Bars morph between periods and between USD / percent-of-start with a 0.5s
standard-ease path interpolation; gridlines, tick labels, and value labels
travel with them. The selected marker springs under the active bar, segmented
pills slide, figures roll digit-by-digit, and account rows reorder with a
layout animation while share bars resize. All motion collapses to short fades
under `prefers-reduced-motion`.

## Responsive & RTL

The card is a container-query component. Below an 800px container the accounts
panel stacks under the chart; at 800px and wider it sits beside it. Below
640px the summary stats move under the headline in three columns with smaller
figures, controls wrap under the title, bar value labels hide, and axis labels
abbreviate and stagger. In RTL the card chrome mirrors while the chart keeps
its physical left-to-right bridge geometry; Latin labels and figures are
bidi-isolated so they never scramble.

## Notes for AI agents

- Keep exactly seven movements per period in the documented order; the chart,
  domain calculation, and panel all assume the bridge shape.
- Movement amounts must reconcile: start + new + expansion + reactivation −
  contraction − churn = end, and each movement's rows should sum to its
  amount (use an "Other accounts" roll-up for the tail).
- Do not hardcode colors; the block derives its gain/loss/accent shades from
  the foundation `--success`, `--danger`, and `--accent` tokens so accent
  presets and dark mode keep working.
- The axis is intentionally truncated (start/end bars show a break slash);
  do not "fix" it to a zero baseline.
