# Observability trace

> A distributed trace waterfall builds itself span by span as a playhead sweeps the trace. A slow span is highlighted with its duration, an error span shows a badge, and the linked services light up in a small service map beside it.

- Type: Component (special)
- Access: Arc Pro
- Page: https://uiarc.dev/components/observability-trace
- Markdown: https://uiarc.dev/components/observability-trace/markdown
- Source file: `registry/components/observability-trace/observability-trace.tsx`
- Dependencies: motion
- Keywords: special, motion, illustration, new, distributed tracing, trace waterfall, spans, service map, observability, apm, latency, slow span, opentelemetry, animated diagram

## When to use

- A feature section about distributed tracing, APM, or finding the slow hop in a request.
- Docs that introduce spans, parent and child relationships, and service maps.

## When not to use

- Use flame-graph to show real profiling data that people explore.
- Use log-stream for a live feed of log lines.
- Use data-flow to explain how records move through a pipeline.

## Installation

Observability trace is part of Arc Pro. The live preview is public; the source and install command need Pro.

### CLI with a Pro token

1. Create a token in your account and set it in the environment (or `.env.local`). Never commit it.

```bash
export ARC_PRO_TOKEN=arc_pro_...
```

2. Add the Pro registry to `components.json`:

```json
{
  "registries": {
    "@uiarc": "https://uiarc.dev/r/{name}.json",
    "@uiarc-pro": {
      "url": "https://uiarc.dev/r/pro/{name}.json",
      "headers": {
        "Authorization": "Bearer ${ARC_PRO_TOKEN}"
      }
    }
  }
}
```

3. Install:

```bash
npx shadcn@latest add @uiarc-pro/observability-trace
```

### Manual

Signed-in Pro members can copy the source from the Manual tab on the docs page.

- Plans: https://uiarc.dev/pricing
- Create a Pro token: https://uiarc.dev/account#pro-access
- Setup guide: https://uiarc.dev/docs/ai#pro-access

## Usage

```tsx
import { ObservabilityTrace } from "@/components/arc/observability-trace/observability-trace";

const spans = [
  { id: "root", name: "GET /checkout", service: "gateway", start: 0, duration: 842 },
  { id: "order", name: "checkout.create", service: "checkout", parent: "root", start: 60, duration: 770 },
  { id: "charge", name: "payments.charge", service: "payments", parent: "order", start: 202, duration: 520 },
  { id: "email", name: "email.send", service: "email", parent: "order", start: 736, duration: 78, error: "503" },
];

export function TracingSection() {
  return <ObservabilityTrace
    spans={spans}
    services={[
      { id: "gateway", label: "Gateway" },
      { id: "checkout", label: "Checkout" },
      { id: "payments", label: "Payments", icon: "/block-logos/stripe-color.svg" },
      { id: "email", label: "Email" },
    ]}
    caption="Every request is traced end to end, so the slow hop is obvious."
  />;
}
```

## API reference

### ObservabilityTrace

An animated distributed trace illustration. A playhead sweeps the trace and the waterfall builds itself span by span: rows slide in as their span starts, bars grow in the accent while they run and settle to neutral when they end, and the trace duration counts up in the header. Beside it a small service map lights up each service as a packet carries the request along its edge. Once the trace completes, the slow span is highlighted with its duration and the path to its service lights up, while a failed span turns red with a badge and a dot on its service. Hovering a span or a service highlights both and shows a short tag.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `spans` | `TraceSpan[]` | `A 7 span checkout trace` | The spans of one trace: { id, name, service, parent?, start, duration, error?, slow? } with start and duration in milliseconds. Spans are ordered as a tree by parent, then by start. error is true or a short badge text such as "503"; slow marks the span to highlight, otherwise the span with the most time of its own is picked. |
| `services` | `TraceService[]` | `Gateway, Auth, Checkout, Inventory, Postgres, Payments, Email` | Names and marks for the service map: { id, label, icon?, color?, detail? }. icon is SVG path data on a 24 by 24 viewBox painted in color, an image URL for a full color logo, or any ReactNode. detail replaces the hover tag text. A service without an entry is named after its id. |
| `title` | `string` | – | Name of the traced request in the header. Defaults to the root span name. |
| `labels` | `{ slow?: string; error?: string; spans?: string; services?: string }` | `Slow, Error, spans, services` | Word before the slow duration, badge text for error: true, and the counts in the header. |
| `speed` | `number` | `1` | Multiplies the pace. At 1 the trace builds in about 4.6 seconds and the loop takes about 9.5. 0 holds still. |
| `paused` | `boolean` | `false` | Holds the diagram still where it is, easing to rest instead of stopping in one frame. |
| `accent` | `string` | – | Color of the playhead, running spans, packets, and the slow span. Defaults to the accent token. Errors stay on the danger token. |
| `hideMap` | `boolean` | `false` | Hides the service map and gives the waterfall the full width. |
| `label` | `string` | – | Accessible description of the diagram. Built from the spans, the slow span, and the failures when left out. |
| `caption` | `ReactNode` | – | Optional visible caption under the diagram, rendered as a figcaption. |
| `className` | `string` | – | Extra class on the root figure. |
| `style` | `CSSProperties` | – | Inline styles on the root figure. |

## Accessibility

- The diagram is one element with role="img" and an aria-label that explains it: the request, the services it crosses, the slow span with its duration, and any failed span with its error.
- Spans and services are not controls, so nothing enters the tab order; hover tags only repeat detail.
- State never relies on color alone: the slow span carries a text chip with its duration, a failure carries a badge with its error, and every span shows its duration.
- Pass caption for a visible explanation under the diagram.
- Pointer focus draws no ring; keyboard focus shows Arc's shared focus ring.

## Motion

- One rAF loop writes SVG attributes, transforms, opacity, and the header count straight to the DOM, and only when a value changed; React does not render per frame.
- The whole story is a pure function of time, so the loop repeats seamlessly: the sweep, the settled trace with the slow span highlighted, then rows leave top to bottom and the next trace begins.
- The playhead runs at trace speed and eases only at both ends. Bars grow exactly with it, so short spans are short and the slow span visibly takes its time.
- Packets travel the service map on eased cubic curves sampled once per layout, drawing the edge behind them, which then settles to a solid hairline.
- Speed changes, pausing, and hover (which slows the story by half) ease on a critically damped spring.
- The loop stops off screen, in hidden tabs, and when paused. Reduced motion shows the finished trace: every span, the slow span highlighted with its path, and the error badge.

## Responsive behavior

- The diagram is measured in real pixels and drawn in an SVG viewBox of that size, so text and hairlines stay crisp at any width.
- From 640px the service map sits beside the waterfall; below it moves under the waterfall, span names sit on their own line above full width bars, and durations and chips end that line.
- Hover tags only appear for a mouse; touch shows the same diagram without them.

## Performance

- About eight SVG elements per span and five per service, driven by a single loop that caches every written value.
- Edge curves are sampled once per layout into a small length table; nothing is measured per frame.

## Notes for AI

- Use it to explain tracing or observability on a landing page or in docs. Feed it a realistic trace with 4 to 10 spans.
- Keep one error at most, and mark the span you want to talk about with slow: true if the automatic pick is not the one.
- Use a real brand logo on a service only when that dependency matters to the story.

## Related

- [Data flow](https://uiarc.dev/components/data-flow/markdown): Data flow illustration. Sources (app, database, events) are on the left, a processing core with a live count sits in the middle, and destinations (warehouse, dashboard, alerts) are on the right. Records leave as hollow dots and travel curved paths. In the core they turn into solid accent squares, then fan out to each destination; alerts receives about every third record.

## Also in illustrations

- [Payment flow](https://uiarc.dev/components/payment-flow/markdown): A card tap goes to a processor, then the network, then the bank and back with authorization, then settlement; each hop lights up with a status label and the amount travels as a chip.
- [DNS resolution](https://uiarc.dev/components/dns-resolution/markdown): A browser asks for a domain and the query hops from the resolver to a root server, the TLD server and the authoritative nameserver, each pointing to the next, until an IP address comes back and the page connects. The resolver keeps the answer with a TTL ring that drains, and a second lookup is answered straight from that cache in one short hop.
- [Model training](https://uiarc.dev/components/model-training/markdown): Training data batches feed a small neural net diagram whose connections strengthen, a loss curve descends beside it, and an evaluation check turns green at the end.
- [Multi-region failover](https://uiarc.dev/components/multi-region-failover/markdown): Animated multi-region failover on a 2.5D stage: users stream requests through a global load balancer to two regions; the primary degrades, fails three health checks, traffic shifts smoothly to the healthy region, then it recovers, passes three checks and traffic ramps back to an even split.
- [Vector search](https://uiarc.dev/components/vector-search/markdown): Documents drop onto a tilted embedding plane and fold into points that cluster by topic; the index links neighbours, a query is typed, embedded and lowered onto the plane, a signal hops along the graph toward it, and a widening ring lights the nearest documents with connecting lines, similarity scores and a ranked list.
- [Branch graph](https://uiarc.dev/components/branch-graph/markdown): A git commit graph where branches draw in as colored lanes, merge commits join lines, a rebase lifts commits and replays them onto main, a squash folds them into one, and hovering a commit shows its message, author and diff stats.
- [Agent loop](https://uiarc.dev/components/agent-loop/markdown): An illustration of the agent loop: gather context, take action, verify, repeat, with a bright head circling three stations around the model.
- [Mixture of experts](https://uiarc.dev/components/mixture-of-experts/markdown): An illustration of mixture of experts routing: each token is scored by a router, travels to its top experts, and their outputs merge into the token's result.
- [Speculative decoding](https://uiarc.dev/components/speculative-decoding/markdown): An illustration of speculative decoding: a fast draft model guesses a few tokens, the target model checks them in one pass, and accepted guesses join the answer.
- [Prompt cache](https://uiarc.dev/components/prompt-cache/markdown): An animated explainer for prompt caching: the shared prefix of each request is cached once, later requests read it back, and the cost and time saved add up.
- [Reasoning tree](https://uiarc.dev/components/reasoning-tree/markdown): An illustration of tree search over thoughts: candidates are scored, weak branches fade, the best expand, and the winning path from question to answer draws in.

## Guidance for AI tools

Observability trace: A distributed trace waterfall builds itself span by span as a playhead sweeps the trace. A slow span is highlighted with its duration, an error span shows a badge, and the linked services light up in a small service map beside it. Follow the declared prop types and do not invent props. Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.

Full library index: https://uiarc.dev/llms.txt
