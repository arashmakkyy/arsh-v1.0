# Metrics Dashboard

A complete product analytics app on the screen shell, with sites, saved views, a date range and filters. It has KPI tabs over one chart you can drag to zoom, breakdowns by page, source, location and device, goals, sortable tables, and a detail panel for any row.

## When to use

- A full analytics product screen: KPIs over one chart, top pages, sources, locations, devices and goals, with a date range, filters and saved views.
- Product, marketing or docs analytics where people move between an overview and a table per dimension, and open any row for detail.

## When not to use

- Use metric-explorer or revenue-explorer for one explorable chart inside an existing page.
- Use stat-card for a single number and sparkline for inline trends in a table.
- Use screen-shell directly when you need the frame for a different kind of app.

## Installation

```bash
npx shadcn@latest add @arsh/metrics-dashboard
```

Installs the screen plus its `arsh-motion-tokens` and `arsh-brand-icons` registry dependencies. The Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { MetricsDashboard } from "@/components/arsh/screens/metrics-dashboard";

export function AnalyticsPage() {
  return (
    <div style={{ height: "100dvh" }}>
      <MetricsDashboard defaultRange="30d" />
    </div>
  );
}
```

## API reference

### MetricsDashboard

A complete product analytics screen. Sites live in the workspace switcher under Halden's wedge mark, each in its own tone. The sidebar holds saved views as rows (a glyph for what each one filters and its range) and a realtime footer with the online count and the last 30 minutes by minute. The header has a date range menu and a CSV export. The overview pairs five KPI tabs with one chart (hover or arrow keys to inspect, drag or Shift with the arrows to zoom, a Compare switch for the previous period), breakdown cards for pages, sources, locations and devices, and an engagement table. Each nav item opens a sortable, searchable table, and any row opens a floating detail panel with its trend, stats, a related breakdown and a filter action. All figures are sample data for a fictional site, halden.io, ending 11 Nov 2026.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultSite` | `"web" \| "docs" \| "status"` | `"web"` | The site the screen opens on: halden.io, docs.halden.io or status.halden.io. |
| `defaultRange` | `"7d" \| "30d" \| "90d" \| "mtd" \| "lastMonth"` | `"30d"` | The starting date range. |
| `defaultMetric` | `"visitors" \| "pageviews" \| "signups" \| "bounce" \| "duration"` | `"visitors"` | The KPI the main chart starts on. |
| `className` | `string` | – | Class on the outer wrapper. The screen fills its parent's height (at least 640px), so give the parent a height. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| ArrowLeft / ArrowRight | On the KPI tabs, moves to the next metric and charts it. On the focused chart, inspects the previous or next day. |
| Shift + ArrowLeft / ArrowRight, then Enter | Selects a span of days on the chart and zooms into it. Escape clears the selection. |
| ArrowUp / ArrowDown | Move between items in the filter list. |
| ArrowLeft / ArrowRight on a card switcher | Moves between the views of a breakdown card, such as Top pages and Entry pages. |
| Enter | On a row, opens its detail panel and moves focus to its close button. In the filter search, applies the highlighted value. |
| Escape | Closes the date range menu, the filter popover or the detail panel, and returns focus to what opened it. |

## Accessibility

- KPIs are a tablist with aria-selected and roving tabindex; the chart is a labelled image with instructions, and the inspected day is announced through a status region.
- The date range is a dropdown menu with a check on the current range; the filter popover holds a combobox with aria-activedescendant over a listbox; filter chips are buttons named "Remove filter: Source is Google". Compare is a switch.
- Saved views are buttons and the open one carries aria-current. The realtime count is a polite live region.
- Table headers are sort buttons with aria-sort. Deltas carry a text direction, not only colour.
- The detail panel is a labelled complementary region. Escape and the close button return focus to the row; Export confirms through a polite live region.

## Motion

- KPI values and the online count update in place; bars rescale on a short transition.
- The selected KPI and the open saved view take a calm fill in place, never travelling between items.
- The detail panel slides 16px in from the inline end over the page, so nothing beneath it reflows.
- Buttons press to 0.97 while menu triggers answer with colour only. Export confirms inside a reserved width, so nothing shifts. Reduced motion makes every change immediate.

## Responsive & RTL

- The sidebar becomes a sheet below 900px and the page goes edge to edge below 600px.
- The page adapts to its container: three breakdown columns, then two below 1080px and one below 640px. Tables drop signups, then duration and page views, then bounce rate as the column narrows.
- Below 860px the KPI strip scrolls sideways; below 760px the header buttons shrink to icons and a short range label. At phone widths the chart is 180px tall and the detail panel covers the page.
- The page scrolls inside the frame with hidden scrollbars; the screen itself never scrolls.
- Layout uses logical properties throughout and mirrors cleanly under `dir="rtl"`; the chart keeps its LTR time axis and Latin figures are bidi-isolated.

## Notes for AI agents

- Use as a full analytics product screen. Replace `data.ts` and `series.ts` with your analytics source: the screen reads sites, rows per dimension, a daily series and goals from them.
- Filters OR values within a dimension and AND across dimensions; the sample data reshapes every figure and breakdown from them.
- Export downloads a real CSV of what the page shows. Saved views and the realtime count are local state.
- The detail panel floats inside the page, so opening it never shifts the dashboard.
- For a single explorable chart, prefer metric-explorer or revenue-explorer.
