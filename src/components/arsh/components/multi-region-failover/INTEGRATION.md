# Multi-region Failover

Animated 2.5D diagram of a multi-region failover: users stream requests through a global load balancer to two regions; the primary degrades, fails three health checks, its share of traffic shifts smoothly to the healthy region, then it recovers, passes three checks, and traffic ramps back to an even split.

## When to use

- Explaining how a multi-region setup survives a region outage, on a landing page, in docs, or in a status/reliability story.
- Showing what health checks, traffic weights, and warm-up ramps do during a failover, without a wall of text.

## When not to use

- For a live status dashboard — this is an illustrative loop, not real telemetry.
- When you need more than two regions or per-instance controls; the story is deliberately one primary and one secondary.
- In dense UI chrome where a 21-second narrated animation would distract.

## Installation

```bash
npx shadcn@latest add @arsh-pro/multi-region-failover
```

This pulls in `lucide-react`, `motion`, and the shared `arsh-brand-icons` registry item (the default load-balancer mark).

## Usage

```tsx
import { MultiRegionFailover } from "@/components/arsh/components/multi-region-failover";

export function ReliabilitySection() {
  return <MultiRegionFailover hostname="api.acme.dev" requestsPerSecond={12000} />;
}
```

Rename the regions, or swap the load balancer's mark, through `nodes`:

```tsx
<MultiRegionFailover
  hostname="api.example.com"
  nodes={{
    primary: { label: "Frankfurt", meta: "eu-central-1" },
    secondary: { label: "Oregon", meta: "us-west-2" },
  }}
/>
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `hostname` | `string` | `"api.acme.dev"` | Hostname shown under the load balancer. |
| `requestsPerSecond` | `number` | `12000` | Total request rate the counters are derived from. |
| `latencyMs` | `number` | `38` | Primary region p50 latency; the secondary sits slightly higher and rises under full load. |
| `nodes` | `Partial<Record<FailoverNodeId, FailoverNodeOverride>>` | — | Per-node overrides for `users`, `balancer`, `primary`, `secondary`: `label`, `meta`, `detail` (hover tag), `icon`, `color`. |
| `speed` | `number` | `1` | Playback speed multiplier; `0` holds the scene still. |
| `paused` | `boolean` | `false` | Start paused on the moment traffic shifts away from the unhealthy region. |
| `accent` | `string` | theme accent | CSS color for packets, routes, dial, and scrubber fills. |
| `controls` | `boolean` | `true` | Show the six-step scrubber and pause button. |
| `caption` | `boolean` | `true` | Show the narrated caption under the stage. |
| `label` | `string` | generated | Accessible name for the whole drawing. |
| `className` | `string` | — | Extra classes on the root figure. |
| `style` | `CSSProperties` | — | Inline styles on the root figure. |

`nodes.*.icon` accepts Simple Icons path data, an image URL, or a React node. The load balancer defaults to a real brand mark from the shared brand-icons library; pass `icon` to replace it.

## Keyboard interactions

- The scrubber is six real buttons (“Step 1 of 6” … “Step 6 of 6”); the current step carries `aria-current="step"`.
- Arrow keys move between steps (direction-aware in RTL), `Home` jumps to the first step, `End` to the last.
- The pause button toggles playback and reports `aria-pressed`.
- Hovering a node slows the animation, dims the others, and shows its detail tag; this is pointer-only decoration, everything essential is in the caption and accessible name.

## Accessibility

- The drawing is a single `role="img"` with a stable label that tells the whole failover story; labels, counters, and the health-check chip inside are part of that image, and the narrated caption is `aria-hidden` so nothing is announced twice or churns.
- Status is never color alone: chips pair a tone with text (“Failed checks 2/3”, “Out of rotation”, “Warming 62%”, “Errors 27.3%”), and failing instances also change outline.
- With `prefers-reduced-motion`, the scene settles on the failover frame and the scrubber switches between settled stage frames instead of animating.
- The loop stops when the component is offscreen or the tab is hidden.

## Motion

One `requestAnimationFrame` loop writes SVG attributes, transforms, opacity, and counter text directly; React does not re-render per frame. Every frame is a pure function of a single 21-second clock, so the loop is seamless and scrubbing is exact. Requests are a deterministic stream routed by the balancer's current weight when they reach it, landing on a specific instance that flashes; requests to a down instance stall, turn to errors, and fade. Arcs use a glide ease with a floor shadow that slides and shrinks. Pause, speed, and hover slowdown ease on a critically damped spring. The pool is fixed at 15 request dots; there is no canvas, image, filter, or blur.

## Responsive & RTL

One SVG viewBox with non-scaling 1px strokes, so the drawing stays crisp at any width. At 640px and wider the scene is landscape with regions stacked on the inline-end side; below that it switches to a portrait layout with users on top, the balancer in the middle, and the regions side by side. HTML labels, chips, counters, the traffic split, and the health chip are positioned by percentage so text never scales. Container queries hide step names on phones and meta lines in the narrowest landscape range; scrubber buttons keep a tall touch target. In RTL the stage mirrors, Latin labels and counters are bidi-isolated, and arrow-key scrubbing flips with direction.

## Notes for AI agents

- Do not add per-frame React state; extend the timeline's pure `frameAt` function and the paint step instead.
- Keep the six stage captions and status strings in sync with the timeline timings — the accessible label narrates the same story.
- Real brand logos must come from the shared `brand-icons` library; never approximate a logo with geometric shapes. Fictional sample brands keep a clean geometric mark.
- Sample data (hostname, region names, request rate) is illustrative; pass real values through props rather than editing defaults in place.
