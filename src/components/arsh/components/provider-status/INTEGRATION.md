# Provider Status

A status card for the AI providers your product depends on, with health, p50 latency, 30-day uptime bars, expandable incident timelines and a visible refresh countdown.

## When to use

- Showing live health, latency and recent uptime of model providers you route to.
- Explaining degraded AI features with the provider's incident updates in place.
- A routing or fallback settings page.

## When not to use

- A full public status page with components, subscriptions and history.
- A single provider's state inside a chat header.
- Detailed latency charts over time.

## Installation

```bash
npx shadcn@latest add @arsh/provider-status
```

Requires the Arsh foundation tokens, `arsh-motion-tokens` and `arsh-brand-icons` in the host app.

## Usage

```tsx
import { ProviderStatus, type ProviderStatusItem } from "@/components/arsh/provider-status";

<ProviderStatus
  providers={providers}
  refreshInterval={60_000}
  onRefresh={async signal => {
    const res = await fetch("/api/provider-status", { signal });
    if (!res.ok) throw new Error("Couldn’t reach the status feeds. Showing the last results.");
    return (await res.json()) as ProviderStatusItem[];
  }}
  footnote="Latency is the median over the last 5 minutes."
/>
```

With no props it plays a simulated sample story (OpenAI outage and Gemini slowdown resolve, a short Mistral incident, one failed check) on an 8-second countdown. `sampleProviders(check)` is exported for prototypes and tests; the story loops every 11 checks. Provider mark components (`AnthropicMark`, `OpenaiMark`, `GeminiColorMark`, `MistralColorMark`, `XaiMark`, `AwsMark`) are exported for building your own rows.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `providers` | `ProviderStatusItem[]` | sample | id, name, mark (16px ReactNode), detail, status, latencyMs, days, incident. |
| `providers[].days` | `ProviderDay[]` | – | Oldest first; last 30 shown, missing padded as No data. `date`, `uptime` 0–100 or null, optional `status` (derived: <99.9 degraded, <99 outage), optional `note`. Last day is Today. |
| `providers[].incident` | `{ id; title; updates; url? }` | – | Row expands into updates (stage, at, message), newest first. |
| `onRefresh` | `(signal) => Promise<ProviderStatusItem[] \| void>` | – | Fetches on countdown/refresh. Throw to show the error state with last results kept. Without it (and with providers) refresh controls hide. |
| `refreshInterval` | `number \| null` | `30000` (sample `8000`) | Auto-check cadence; pauses off screen/hidden tab. Null keeps the button only. |
| `loading` | `boolean` | `false` | Skeleton rows at row height. |
| `error` | `string \| null` | – | Header error, e.g. failed first load. |
| `title` | `string` | `"AI providers"` | Card title. |
| `expandedId` / `defaultExpandedId` / `onExpandedChange` | `string \| null` | sample opens OpenAI | Controlled/uncontrolled incident expansion. |
| `onOpenIncident` | `(provider, incident) => void` | opens `incident.url` | Status page link handler; link hidden with neither. |
| `footnote` | `ReactNode` | sample note | Quiet line under the list. |
| `notice` | `string` | – | Screen-reader announcement. |
| `labels` | `Partial<ProviderStatusLabels>` | English | Localize UI strings. |
| `className` | `string` | – | Root class. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Refresh button, each incident row, each uptime bar. |
| Enter / Space | Open or close an incident row. |
| Arrow Left / Right | Move the day tooltip on an uptime bar (RTL-mirrored). |
| Home / End | Oldest day / today. |
| Escape | Hide the day tooltip. |

## Accessibility

Labelled section; rows are a list; incident rows are full-row buttons with `aria-expanded`/`aria-controls`. Health is icon + label, never color alone. Each uptime bar is one tab stop summarizing the 30 days; arrow keys inspect days via a polite live region. Checks and errors are announced.

## Motion

Values crossfade in place; the incident panel springs to measured height with no bounce; ticks recolor over 200ms; the countdown ring drains linearly and pauses off screen. Reduced motion drops springs and spin.

## Responsive & RTL

Container query: from 560px one line per row (status, p50, bar, percentage); below, two lines with a full-width bar, latency at the end, detail hidden, and a borderless card. Logical properties throughout; Latin names, figures and messages are bidi-isolated; arrow keys and the chevron mirror in RTL.

## Notes for AI agents

Wire `onRefresh` to your own aggregation endpoint; do not poll provider status pages from the browser. Pass real 16px marks (mono marks use currentColor). Keep latency/uptime as plain numbers — formatting is built in. Label sample numbers via `footnote`.
