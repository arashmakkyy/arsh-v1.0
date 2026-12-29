# Budget Variance

Budget against actual operating spend by department as aligned bullet charts on one
shared scale, with favorable and unfavorable variance, a month / quarter / year to
date switch that springs every bar and counts every number, in-place drill-down into
budget lines, and a total row.

## When to use

- Monthly close and budget review screens comparing planned and actual operating spend by department or cost center.
- Finance dashboards where a controller needs to see which teams are over, which are under, and by how much.
- Any plan against actual comparison with a meaningful tolerance band, such as headcount cost or cloud spend by team.

## When not to use

- Explaining how a single total moved from one value to another (use a waterfall).
- Projecting spend against a cap over time (use a forecast).
- Trends across many periods; this block compares one window at a time.
- Dozens of cost centers where sorting matters more than the visual comparison (use a data table).

## Installation

```bash
npx shadcn@latest add @arsh/budget-variance
```

Requires the Arsh foundation tokens in the host app. The block itself depends on
`lucide-react`, `motion`, and the `arsh-motion-tokens` registry item.

## Usage

```tsx
import { BudgetVariance } from "@/components/arsh/blocks/budget-variance";

export function FinanceOverview({ departments }) {
  return (
    <BudgetVariance
      departments={departments}
      defaultPeriod="quarter"
      ranges={[0.9, 1.05]}
      onDepartmentToggle={(id, open) => open && prefetchLines(id)}
    />
  );
}
```

Render `<BudgetVariance />` with no props for the bundled sample data.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `departments` | `BudgetDepartment[]` | `budgetDepartments` | Departments with an id, a name, an owner (`{ name, avatar? }`) and budget lines. Each line has an id, a name, and budget and actual amounts keyed by period id. Department figures and the total are summed from the lines. |
| `periods` | `BudgetPeriod[]` | `budgetPeriods` | Reporting windows for the switch, each with an id, a short label, a description shown under the title and a phrase for screen reader sentences ("in the third quarter"). |
| `defaultPeriod` | `string` | first period | Id of the window shown first. |
| `defaultExpanded` | `string \| null` | `"engineering"` | Id of the department open on first render. Pass `null` to start with every department closed. |
| `ranges` | `[number, number]` | `[0.9, 1.1]` | Qualitative band edges as shares of budget. Spend between them is within tolerance; the bands step darker past the upper edge. |
| `onPlanThreshold` | `number` | `0.005` | Variance smaller than this share of budget reads as on plan and stays neutral. |
| `currency` | `string` | `"$"` | Symbol placed before every amount. Amounts shorten to k and M. |
| `title` | `string` | `"Budget vs actual"` | Heading of the block. |
| `description` | `string` | period description | Replaces the period description under the title. |
| `onPeriodChange` | `(periodId: string) => void` | – | Called when the reporting window changes. |
| `onDepartmentToggle` | `(departmentId: string, open: boolean) => void` | – | Called when a department opens or closes. Opening one closes the one that was open, which is reported first. |
| `labels` | `Partial<BudgetVarianceLabels>` | English defaults | Override any UI string, including the legend and variance words. |
| `className` | `string` | – | Class on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves to the period switch, then into the department list, then out of the block. |
| Arrow left / Arrow right | On the period switch, changes the reporting window. |
| Arrow up / Arrow down | In the department list, moves to the previous or next department. |
| Home / End | In the department list, jumps to the first or last department. |
| Enter / Space | Opens or closes the budget lines of the department in focus. |

## Accessibility

- Each department is a heading with a disclosure button (`aria-expanded`, `aria-controls`) whose name is a full sentence: spent, budget, variance and whether it is favorable.
- The total and every budget line carry the same sentence in visually hidden text; the charts and the counting numbers are hidden from assistive technology so nothing is read twice or mid-count.
- Changing the window announces the new window and the total through a polite live region.
- Variance never relies on color: amounts carry a sign and every share ends in over, under or on plan.
- Pointer focus draws no ring; keyboard focus shows the shared focus ring and a filled row.

## Motion

- Switching the window springs every bar to its new length on one critically damped spring and counts every amount and share to the new value, all written to the DOM from motion values.
- The overspend is the same bar clipped to the space past budget, so the danger color appears exactly as the bar crosses the tick, with no second animation to keep in sync.
- Opening a department grows its lines in height and opacity together without overshoot; closing is faster. The chevron turns on the shared spring curve.
- Every animation is interruptible: a new window or toggle starts from wherever the bars and numbers are.
- Reduced motion jumps bars and numbers to their final values and opens lines at full height.

## Responsive & RTL

- From a 760px container the block is a table: name and owner, the bullet chart, actual, budget, variance and the disclosure chevron in aligned columns.
- Below that each row puts the name, its actual of budget and the variance on top and the bullet chart across the full width below, so the chart never gets squeezed.
- Long names wrap instead of truncating. The period switch fills the width on phones.
- Rows are at least 60px tall. All layout uses logical properties, so `dir="rtl"` mirrors the table, the charts and the switch; Latin amounts stay bidi-isolated.

## Notes for AI agents

- Choose it for cost centers where spending under budget is favorable. Every department and line is read as an expense.
- Pass one amount per period id for both budget and actual on every line; departments and the total are summed, so they always reconcile.
- The scale is shared by every row and every period (at least 120 percent of budget, rounded up to fit the largest line), so the budget tick never moves when the window changes.
- Bands mix the text color and the overspend uses the danger token, so the block stays neutral in any accent. The accent marks only the open department, its chevron and the selected window.
- The first render formats every number from props, so server and client match.
