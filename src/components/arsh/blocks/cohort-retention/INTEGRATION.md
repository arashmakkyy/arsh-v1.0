# Cohort Retention

A cohort retention triangle that morphs into retention curves and rewashes by segment.

## When to use

- Growth or customer success dashboards comparing how signup cohorts retain month over month.
- Views that need both the cohort triangle and retention curves from the same data.

## When not to use

- Use journey-flow for paths between funnel steps.
- Use activity-heatmap for activity by day rather than by cohort.
- Use revenue-explorer for revenue over time.

## Installation

```bash
npx shadcn@latest add @arsh/cohort-retention
```

## Usage

```tsx
import { CohortRetention } from "@/components/arsh/blocks/cohort-retention";

export default function GrowthPage() {
  return (
    <section>
      <CohortRetention />
    </section>
  );
}
```

## API reference

### CohortRetention

A cohort retention triangle that morphs into retention curves, with segment filters and a keyboard-navigable cell cursor. Cohort sizes and retained counts come from `simulate()` in `cohort-data.ts`; pass `segments` to supply your own.

| Prop | Type | Default |
| --- | --- | --- |
| `segments` | `CohortSegment[]` | sample data from `simulate()` |
| `defaultSegmentId` | `string` | first segment |
| `defaultView` | `"heatmap" \| "curves"` | `"heatmap"` |
| `labels` | `Partial<CohortRetentionLabels>` | English defaults |
| `className` | `string` | `""` |

Each `CohortSegment` has `id`, `label` and `cohorts`; each cohort has `label`, `size` and `retained` counts per month (`null` = not yet measured). Rates, size-weighted averages, headline figures and deltas are derived.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | Move the cell cursor between cohorts (rows) and months (columns). |
| Home / End | Jump to the first or last month of the current cohort. |
| Escape | Clears the cursor. |

## Accessibility

- The chart is a focusable `role="group"` with `aria-describedby`, and a polite live region reads the focused cohort, month and rate.
- Decorative cells and curves are `aria-hidden`; the legend is a labelled `role="img"`.
- A screen-reader table carries the full retention matrix.

## Motion

- Cells morph into curves on the view switch and rewash their colour when the segment changes; headline figures roll with an animated counter.
- Reduced motion jumps values instantly and follows the pointer without springs.

## Responsive & RTL

- Chart geometry follows container width through a ResizeObserver.
- Below a 560px container padding tightens, the card chrome drops, cohort labels shorten and the KPI context wraps.
- The chart uses `touch-action: pan-y`, so touch scrubbing does not block vertical page scroll.
- Logical properties throughout; the triangle mirrors cleanly under `dir="rtl"` with Latin labels bidi-isolated.

## Notes for AI agents

- Use on a growth or customer success dashboard to compare how signup cohorts retain.
- Replace `simulate()` in `cohort-data.ts` with your cohort sizes and monthly retained counts; rates, averages, headline figures and deltas are derived.
- Edit the segments in `cohort-data.ts` to match your segments.
- Composes the segmented control pattern and an animated counter.
