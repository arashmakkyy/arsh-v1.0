# Uptime Status

## When to use

Use as a public status page or an in-app reliability panel: overall health,
90-day uptime per service, response-time percentiles for the selected
service, and a readable incident history with per-incident update timelines.

## When not to use

Do not use for real-time alerting or on-call workflows, for per-request
tracing, or where uptime must be computed from live probes — the sample data
in `uptime-data.ts` is static and the incident button is a simulation. Swap
the data module for your own feed before shipping.

## Installation

```bash
npx shadcn@latest add @arsh-pro/uptime-status
```

Requires the Arsh foundation tokens and the `arsh-motion-tokens` registry
item. npm dependencies: `motion`, `tailwind-merge`.

## Usage

```tsx
import { UptimeStatus } from "@/components/arsh/blocks/uptime-status";

export function StatusPage() {
  return <UptimeStatus />;
}
```

The block fills its container width and adapts with container queries, so it
can sit in a full page or a narrower dashboard column.

## API reference

`UptimeStatus` takes no props. Sample data lives in `uptime-data.ts`:

- `SERVICES` — each service has an `id`, `name`, `uptime` string, latency
  `target`, chart `axisMax`/`axisStep`, 48 half-hour `p50`/`p95` points for
  the last 24 hours, and 90 `days` entries (`operational`, `degraded`, or
  `major`, with the incident title and duration on non-clean days).
- `INCIDENTS` — past incidents with severity, title, meta line, and ordered
  status updates (label, UTC time, body).
- `SIMULATED_INCIDENT` / `SIMULATED_WEBHOOKS` — the degraded state shown
  while the simulation is active.

Selecting a service row morphs the response-time chart to that service.
"Simulate incident" degrades Webhooks, prepends an investigating incident,
and spikes its latency; "Resolve incident" restores the healthy state.

## Keyboard interactions

- Service rows are buttons (`aria-pressed`); Enter/Space selects a service.
- Each 90-day strip is focusable: Arrow keys inspect a day, PageUp/PageDown
  jump a week, Home/End jump to the first/latest day, Enter/Space selects
  the service, Escape clears the inspection.
- The chart is focusable: Arrow keys inspect each half hour, PageUp/PageDown
  jump six hours, Home/End jump to the first/latest point, Escape clears.

## Accessibility

- Strips are `role="group"` with a label and a visually hidden summary of
  uptime and incident days; the day tooltip is visual only.
- The chart group label summarizes p95, p50, and target; inspected points
  are announced through a polite live region.
- Overall status changes are announced through a polite live region.
- Incident headers are disclosure buttons with `aria-expanded` and
  `aria-controls`; severity and resolved state are available to assistive
  tech even when the badge is visually hidden.
- Rolling numbers expose the plain value to assistive tech.

## Motion

The selected-row highlight springs between rows, digits roll when values
change, the latency line and area morph between services, status text rises
on swap, and incident timelines expand with a height animation. All springs
and morphs are removed under `prefers-reduced-motion`.

## Responsive & RTL

Below an 860px container the chart and incidents stack; below 560px panel
padding tightens and the status button wraps under the summary. Strips and
the chart use `touch-action: pan-y` so vertical scrolling still works.
Layout uses logical properties throughout and mirrors in RTL; Latin names,
dates, and numbers are bidi-isolated.

## Notes for AI agents

- Keep the 90-day strip, chart, and incident data in `uptime-data.ts`; do
  not hardcode sample values in the components.
- Day indices are chronological from `STRIP_START`; incident days in the
  strip should match the incident list.
- The chart axis is per service (`axisMax`/`axisStep`); keep the target
  inside the axis range.
- Do not add hex colors: status colors come from the `--success`,
  `--warning`, and `--danger` foundation tokens.
