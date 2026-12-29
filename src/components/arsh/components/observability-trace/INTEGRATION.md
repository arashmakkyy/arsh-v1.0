# Observability Trace

An animated distributed trace illustration. A playhead sweeps the trace and the
waterfall builds itself span by span: rows slide in as their span starts, bars
grow in the accent while they run and settle to neutral when they end, and the
trace duration counts up in the header. Beside it a small service map lights up
each service as a packet carries the request along its edge. Once the trace
completes, the slow span is highlighted with its duration and the path to its
service lights up, while a failed span turns red with a badge and a dot on its
service. Hovering a span or a service highlights both and shows a short tag.

Requires the Arsh foundation tokens and `arsh-brand-icons` in the host app.

## When to use

- A feature section about distributed tracing, APM, or finding the slow hop in
  a request.
- Docs that introduce spans, parent and child relationships, and service maps.

## When not to use

- Use a flame graph to show real profiling data that people explore.
- Use a log stream for a live feed of log lines.
- Use a data-flow diagram to explain how records move through a pipeline.

## Installation

```bash
npx shadcn@latest add @arsh/observability-trace
```

## Usage

```tsx
import { ObservabilityTrace } from "@/components/arsh/observability-trace";

const spans = [
  { id: "root", name: "GET /checkout", service: "gateway", start: 0, duration: 842 },
  { id: "order", name: "checkout.create", service: "checkout", parent: "root", start: 60, duration: 770 },
  { id: "charge", name: "payments.charge", service: "payments", parent: "order", start: 202, duration: 520 },
  { id: "email", name: "email.send", service: "email", parent: "order", start: 736, duration: 78, error: "503" },
];

export function TracingSection() {
  return (
    <ObservabilityTrace
      spans={spans}
      services={[
        { id: "gateway", label: "Gateway" },
        { id: "checkout", label: "Checkout" },
        { id: "payments", label: "Payments" },
        { id: "email", label: "Email" },
      ]}
      caption="Every request is traced end to end, so the slow hop is obvious."
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `spans` | `TraceSpan[]` | A 7 span checkout trace | The spans of one trace: `{ id, name, service, parent?, start, duration, error?, slow? }` with start and duration in milliseconds. Spans are ordered as a tree by parent, then by start. `error` is `true` or a short badge text such as `"503"`; `slow` marks the span to highlight, otherwise the span with the most time of its own is picked. |
| `services` | `TraceService[]` | Gateway, Auth, Checkout, Inventory, Postgres, Payments, Email | Names and marks for the service map: `{ id, label, icon?, color?, detail? }`. `icon` is SVG path data on a 24 by 24 viewBox painted in `color`, an image URL for a full color logo, or any ReactNode. `detail` replaces the hover tag text. A service without an entry is named after its id. |
| `title` | `string` | – | Name of the traced request in the header. Defaults to the root span name. |
| `labels` | `{ slow?: string; error?: string; spans?: string; services?: string }` | `Slow, Error, spans, services` | Word before the slow duration, badge text for `error: true`, and the counts in the header. |
| `speed` | `number` | `1` | Multiplies the pace. At 1 the trace builds in about 4.6 seconds and the loop takes about 9.5. `0` holds still. |
| `paused` | `boolean` | `false` | Holds the diagram still where it is, easing to rest instead of stopping in one frame. |
| `accent` | `string` | – | Color of the playhead, running spans, packets, and the slow span. Defaults to the accent token. Errors stay on the danger token. |
| `hideMap` | `boolean` | `false` | Hides the service map and gives the waterfall the full width. |
| `label` | `string` | – | Accessible description of the diagram. Built from the spans, the slow span, and the failures when left out. |
| `caption` | `ReactNode` | – | Optional visible caption under the diagram, rendered as a figcaption. |
| `className` | `string` | – | Extra class on the root figure. |
| `style` | `CSSProperties` | – | Inline styles on the root figure. |

## Keyboard interactions

The diagram is not interactive: spans and services are not controls, so
nothing enters the tab order and there are no keyboard shortcuts. Hover tags
only repeat detail that is already in the accessible description.

## Accessibility

- The diagram is one element with `role="img"` and an aria-label that explains
  it: the request, the services it crosses, the slow span with its duration,
  and any failed span with its error.
- State never relies on color alone: the slow span carries a text chip with
  its duration, a failure carries a badge with its error, and every span
  shows its duration.
- Pass `caption` for a visible explanation under the diagram.

## Motion

- One rAF loop writes SVG attributes, transforms, opacity, and the header
  count straight to the DOM; React does not render per frame.
- The whole story is a pure function of time, so the loop repeats seamlessly:
  the sweep, the settled trace with the slow span highlighted, then rows leave
  top to bottom and the next trace begins.
- The playhead runs at trace speed and eases only at both ends. Bars grow
  exactly with it, so short spans are short and the slow span visibly takes
  its time.
- Packets travel the service map on eased cubic curves sampled once per
  layout, drawing the edge behind them, which then settles to a hairline.
- Speed changes, pausing, and hover (which slows the story by half) ease on a
  damped spring. The loop stops off screen and in hidden tabs.
- Reduced motion shows the finished trace: every span, the slow span
  highlighted with its path, and the error badge.

## Responsive & RTL

- The diagram is measured in real pixels and drawn in an SVG viewBox of that
  size, so text and hairlines stay crisp at any width.
- From 640px the service map sits beside the waterfall; below it moves under
  the waterfall, span names sit on their own line above full width bars, and
  durations and chips end that line. The card frame drops away on narrow
  widths.
- Hover tags only appear for a mouse; touch shows the same diagram without
  them.
- In RTL the waterfall and service map mirror, Latin span names and durations
  stay bidi-isolated, and the playhead sweeps from the inline start.

## Notes for AI agents

- Use it to explain tracing or observability on a landing page or in docs.
  Feed it a realistic trace with 4 to 10 spans.
- Keep one error at most, and mark the span you want to talk about with
  `slow: true` if the automatic pick is not the one.
- Use a real brand logo on a service only when that dependency matters to
  the story.
