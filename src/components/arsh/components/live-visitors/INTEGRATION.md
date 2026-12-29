# Live visitors

A realtime visitors card where the live count rolls digit by digit, new arrivals ping in on a dotted world map, the top pages reorder with bars, and signups and upgrades tick in with country flags.

## When to use

- Realtime visitors on a marketing site or app, next to signups and upgrades as they happen.
- Launch days and campaigns where a team watches traffic and conversions live.
- Admin and growth dashboards that need one glanceable tile for right now.

## When not to use

- Historical trends over days or weeks; use a chart with axes.
- Precise geography or per-country breakdowns; use a table or a proper map.
- A single number with no context; use a stat card.

## Installation

```bash
npx shadcn@latest add @arsh/live-visitors
```

Requires the Arsh foundation tokens in the host app.

## Usage

```tsx
import { LiveVisitors } from "@/components/arsh/components/live-visitors";

export function RealtimeCard({ count, pages, arrivals, conversions, status }) {
  // Feed it from your realtime source (a websocket, SSE or a 2s poll).
  return (
    <LiveVisitors
      count={count}
      pages={pages}
      visitors={arrivals}
      events={conversions}
      connection={status}
      onPausedChange={(paused) => (paused ? socket.pause() : socket.resume())}
    />
  );
}
```

With no props it plays a simulated stream of a SaaS marketing site and shows a "Sample data" note. `useLiveVisitorsSimulation(active)` exposes that stream for prototypes and tests.

## API reference

### LiveVisitors

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | – | People on the site right now. Leave it out to play the simulated stream; once set, the card shows only the data you pass. |
| `pages` | `LivePage[]` | `[]` | Pages with people on them: `{ path, visitors }`. Sorted internally; top few listed with bars scaled to the busiest page. Rows slide when the order changes. |
| `visitors` | `LiveVisitorPing[]` | `[]` | Recent arrivals as map dots: `{ id, lat, lon, kind? }`. New ids ping in, removed ids fade out. `kind: "event"` draws a stronger ring. Keep it to the last few seconds. |
| `events` | `LiveVisitorEvent[]` | `[]` | Recent conversions, newest first: `{ id, label, city, country, at, lat?, lon?, flag? }`. `country` is an ISO alpha-2 code; US, GB, DE, FR, NL, SE, CH, JP, IN and BR have built-in flags, others take `flag` or a neutral swatch. With `lat`/`lon` the newest event is labelled on the map for 2s. |
| `connection` | `"live" \| "connecting" \| "reconnecting"` | `"live"` | Stream state. `connecting` shows placeholders in the same space; `reconnecting` keeps the last data with a warning status. |
| `paused` | `boolean` | – | Controlled pause state. While paused the card holds the last snapshot. |
| `defaultPaused` | `boolean` | `false` | Starts paused when uncontrolled. |
| `onPausedChange` | `(paused: boolean) => void` | – | Called from the pause button; use it to pause your own subscription. |
| `hidePause` | `boolean` | `false` | Hides the pause button. |
| `label` | `(count: number) => string` | `"people on the site now"` | Words after the number, pluralized from the count. |
| `maxPages` | `number` | `4` | How many pages to list. |
| `maxEvents` | `number` | `4` | How many events to list. |
| `title` | `string` | `"Live visitors"` | Accessible name of the card. |
| `className` | `string` | – | Extra class on the card. At most 640px wide; fills narrower containers. |

### useLiveVisitorsSimulation

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `active` | `boolean` | `true` | Holds the stream when false. Returns `{ count, pages, visitors, events }`. |

About 128 people, a new arrival every 600ms, drifting page counts and a signup or upgrade every 2.4s. Nothing is fetched or tracked.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Reaches the pause button. The map and lists are read-only. |
| Enter / Space | Pauses or resumes live updates. |

## Accessibility

- The card is a labelled section; the count is read once as plain text ("128 people on the site now") and the rolling digits are hidden from screen readers.
- The pause button is a toggle with `aria-pressed` and a label that names the action; its tooltip says the same.
- Status is never color alone: the badge always reads Live, Paused, Connecting or Reconnecting.
- Each event row reads as one sentence with the country spelled out and the time in words. Flags are decorative.
- The map is decorative and hidden; the same information is in the lists.
- Count changes are not announced. A polite live region reports pause and resume, and says when the stream is simulated.

## Motion

- Digits roll on their own strips (280ms ease-out) with tabular numerals; a new leading digit grows in.
- New visitors fade in on the map with one expanding ring (900ms); events get a stronger ring and a city label for 2s. Expired dots fade out over 400ms.
- Page and event rows slide by one row height (280ms); the new row fades in and the last fades out below the clip. Bars ease to their new width.
- The state label crossfades in a reserved width. The simulation and clock stop off screen or while paused.
- Reduced motion keeps every update but drops the rolls, rings and slides.

## Responsive & RTL

- At most 640px wide, fills narrower containers through a container query.
- Below 520px card width the card goes borderless, the two lists stack and padding drops; the map scales with the card.
- Paths, cities and labels truncate with an ellipsis; counts and times keep fixed end-aligned columns.
- Logical properties throughout: header, lists, bars and rows mirror under `dir="rtl"`; Latin paths, cities and labels are bidi-isolated. The map itself is geographic and does not mirror.

## Notes for AI agents

- Pick this for a realtime analytics view, an admin home or a launch-day dashboard tile that answers who is here right now.
- Without `count` it is a self-playing demo. As soon as you pass `count`, pass `pages`, `visitors` and `events` too.
- Send arrivals as a rolling window (ids that stay for 5 to 8 seconds); the component handles enter and exit animations from id changes.
- Keep event labels short and past tense (Signed up, Upgraded to Pro) and never show personal data such as emails in the ticker.
- Use `connection` to reflect the socket state instead of hiding the card.
