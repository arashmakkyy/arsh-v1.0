# Agent Timeline

> A compact timeline of one orchestrated agent run: the orchestrator and its subagents share a time axis, handoffs draw in between rows, and a playhead replays thinking, tool calls and waiting while the header counts time, tokens and cost. Hover a span for what it did, or click it to trace its handoff path.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Showing how an orchestrator split work across subagents and how long each part took, in a run history, trace viewer or debugging panel.
- Replaying a finished agent run in a product demo or changelog, with real numbers for time, tokens and cost.
- Following a multi-agent run live as events stream in from your backend.

## When not to use

- Use `agent-orchestrator` for a full screen of agent lanes with streaming text and messages; this timeline is the compact, reusable view of timing.
- Use `observability-trace` for distributed request tracing across services rather than agents.
- Use `agent-run` or `research-run` when people need the agent's steps, sources and answer, not the timing.
- Use `tool-call` for the detail of a single tool invocation, and `agent-status` for one agent's current state.

## Installation

```bash
npx shadcn@latest add @arsh/agent-timeline
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout. This component is a client component and depends on `arsh-motion-tokens`.

## Usage

```tsx
import { AgentTimeline } from "@/components/arsh/components/agent-timeline";

// The built-in run, replaying when it scrolls into view.
<AgentTimeline />

// A finished run from your traces renders complete, ready to replay.
<AgentTimeline
  run={{
    title: "Weekly churn report",
    agents: [
      { id: "lead", name: "Orchestrator", model: "Claude Opus 5.5", price: 8 },
      { id: "sql", name: "Analyst", model: "Claude Haiku 5.5", price: 0.2 },
    ],
    spans: [
      { agentId: "lead", kind: "thinking", start: 0, end: 1.4, label: "Planned the report", tokens: 1200 },
      { agentId: "lead", kind: "waiting", start: 1.4, end: 6.2, label: "Waiting on the analyst" },
      { agentId: "sql", kind: "tool", tool: "PostgreSQL", start: 1.7, end: 4.1, label: "Pulled churn by plan", tokens: 2400 },
      { agentId: "sql", kind: "thinking", start: 4.1, end: 5.9, label: "Summarized the numbers", tokens: 900 },
    ],
    handoffs: [
      { from: "lead", to: "sql", at: 1.4, label: "Churn by plan, last 8 weeks" },
      { from: "sql", to: "lead", at: 6.2, label: "Churn is up on the Team plan" },
    ],
  }}
  onSpanSelect={(span) => console.log(span?.label)}
/>

// Live: keep appending events to the run and leave `end` off open spans.
<AgentTimeline run={liveRun} live={status === "running"} />

// Localized strings: pass any subset of the labels.
<AgentTimeline
  labels={{
    play: "تشغيل",
    pause: "إيقاف مؤقت",
    status: { playing: "إعادة التشغيل", paused: "متوقف مؤقتاً", live: "مباشر" },
  }}
/>
```

### Overriding a few props

`agents`, `spans` and `handoffs` replace the matching arrays from `run` when passed on their own, which is convenient when your data comes from separate queries. The built-in default run is used only when no data props are passed. Inline arrays are fine: the component derives a content signature over agents, spans, handoffs, duration and `startedAt`, and restarts only when that content changes.

## API reference

### `AgentTimeline`

A compact timeline of one orchestrated agent run. Each row is an agent with a color dot, its name and its model with the provider mark, the orchestrator on top. Spans on a shared time axis show thinking (a tint of the agent color), tool calls (solid) and waiting (hatched), and thin elbow connectors show work handed to a subagent and results coming back, with a dot where they meet the orchestrator. The run replays: a playhead sweeps, the active span grows with a square leading edge and a short shine, connectors draw in as handoffs happen, and the header counts elapsed time, tokens and cost until it settles into a summary such as "5 agents · 26.4s · 1.5x faster than sequential · $0.16". Hover or focus a span for a card with what it did, its tool or kind, duration, tokens and its handoff note; click or press Enter to pin it and dim everything off its handoff path. A failed tool call turns into a cross with a Failed label when it ends, and its retry shows a retry icon. Play, pause, restart, a speed control and scrubbing along the axis drive the replay; passing a finished run renders it complete, and live mode follows a run in progress.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `run` | `AgentTimelineRun` | built-in default run | The run: `{ title?, agents, spans, handoffs?, duration?, startedAt? }`. Rows follow agents in order and the first agent is the orchestrator. The default is an incident investigation with five agents, a failed query and a retry. |
| `agents` | `AgentTimelineAgent[]` | - | Overrides `run.agents`. Each agent is `{ id, name, model?, role?, color?, mark?, price? }`. `color` defaults to neutral for the first agent and `--series-1` to `--series-4` (cycling) after it; `mark` is inferred from the model name for Claude, GPT and Gemini; `price` is a blended USD rate per million tokens used for cost. |
| `spans` | `AgentTimelineSpan[]` | - | Overrides `run.spans`. Each span is `{ id?, agentId, kind: "thinking" \| "tool" \| "waiting", start, end?, label, detail?, tool?, tokens?, cost?, status?: "ok" \| "failed", retry? }` with times in seconds from the start of the run. `tool` is a name (GitHub, Web search, PostgreSQL and Notion have built-in marks) or `{ name, mark }`. Leave `end` out while a span is open in a live run. |
| `handoffs` | `AgentTimelineHandoff[]` | - | Overrides `run.handoffs`. Each handoff is `{ from, to, at, label? }`. A handoff whose target is the first row is drawn as a result; any other target is drawn as a dispatch. Labels are optional and feed the span card notes. |
| `title` | `string` | - | Heading (`h3`). Defaults to `run.title`, then `labels.defaultTitle` ("Agent run"). |
| `autoPlay` | `boolean` | `true` for the built-in run, `false` with data | Replay from zero when the timeline scrolls into view. Without it a run renders finished, ready to replay. Reduced motion always starts finished until the person presses play. |
| `speed` | `number` | `1` | Starting playback speed. `1` is real time. |
| `speeds` | `number[]` | `[1, 2]` | Options in the speed control, sorted and de-duplicated. The active `speed` is always included, so a speed outside `speeds` gets its own option. The control hides when the merged list has one option. |
| `live` | `boolean` | `false` | Follow a run in progress: the clock runs from `run.startedAt` (epoch ms) or from mount, open spans grow to now, the axis extends in calm steps and the playback controls hide while the legend stays. The header status word switches to `labels.status.live`. Append spans and handoffs as events arrive and set `live` to `false` when the run ends; the timeline settles on the summary. |
| `onSpanSelect` | `(span: AgentTimelineSpan \| null) => void` | - | Called when a span is pinned, with the original span object you passed in, or unpinned, with `null`. |
| `onComplete` | `() => void` | - | Called once each time a replay reaches the end or a live run ends. |
| `labels` | `Partial<AgentTimelineLabels>` | `DEFAULT_LABELS` | Overrides for every visible and announced string. Nested groups (`legend`, `kind`, `status`, `card`, `announcement`) merge key by key, so pass only the strings you want to change; top-level keys replace the default. |
| `className` | `string` | - | Class on the root element. |
| `style` | `CSSProperties` | - | Inline style on the root, for example to override `--series-1` to `--series-4`. |

### Data types

```ts
interface AgentTimelineAgent {
  id: string;
  name: string;
  model?: string;
  role?: string;
  color?: string;
  mark?: ReactNode;
  price?: number;
}

interface AgentTimelineSpan {
  id?: string;
  agentId: string;
  kind: "thinking" | "tool" | "waiting";
  start: number;
  end?: number;
  label: string;
  detail?: string;
  tool?: string | { name: string; mark?: ReactNode };
  tokens?: number;
  cost?: number;
  status?: "ok" | "failed";
  retry?: boolean;
}

interface AgentTimelineHandoff {
  from: string;
  to: string;
  at: number;
  label?: string;
}
```

When a span has no explicit `cost`, it is derived from `tokens * agent.price / 1,000,000`. Run duration is the largest of `run.duration`, the latest span end (or start for an open span) and the latest handoff time, with a floor of 0.1s. Open spans settle to the run duration in a finished run and stay open in live mode. Duplicate span ids are renamed and spans for unknown agents are dropped, so keep ids stable.

Handoff shape is inferred from the data: a handoff to the first row (from a subagent) is a result that leaves the source row at `at`, lands on the orchestrator row 0.3s later and is matched to the spans around those times; any other handoff is a dispatch that drops from the source row at `at` and enters the target's next span at or after `at`. Handoffs with unknown agents, from and to the same row, or an empty source or target row are skipped. Each handoff is drawn in the color of the row it lands on or leaves from; connectors are decorative, and the spans and their card notes carry the meaning.

The span card note is chosen in this order: a `failed` span shows `labels.failedWithDetail(detail)` (or `labels.failed`); a `retry` span shows its `detail` or `labels.retryNote`; a `waiting` span with exactly one outgoing labelled handoff shows `{labels.card.to(agent)}: {label}`; a `waiting` span that contains one or more handoffs shows `labels.handoffsDuring(count)`; a span with an outgoing labelled result handoff shows the outgoing `To ...` note; a span with an incoming labelled handoff shows the last incoming `From ...` note; otherwise `span.detail` is shown when present. Agent names inside these notes are lowercased.

### `AgentTimelineLabels`

All strings are overridable through the `labels` prop; `DEFAULT_LABELS` is exported as the merge base. Values are plain strings or functions, never literal unions, so any copy change is a type-safe override.

| Key | Type | Purpose |
| --- | --- | --- |
| `defaultTitle` | `string` | Fallback heading when neither the `title` prop nor `run.title` is set. |
| `legend` | `{ thinking, tool, waiting, handoff, failed }` | Footer legend entries, always shown (including live mode). |
| `legendLabel` | `string` | Accessible name of the legend list. |
| `kind` | `Record<"thinking" \| "tool" \| "waiting", string>` | Kind names used in span accessible names and the card eyebrow when a span has no tool. |
| `status` | `{ playing, paused, ready, live }` | Header status words: `playing` during replay, `live` while `live`, `paused` when paused mid-run, `ready` before start. |
| `agents` | `(count: number) => string` | Summary agent count. |
| `working` | `(count: number) => string` | Screen-reader suffix on the running counter line, e.g. "2 agents working". |
| `faster` | `(multiplier: string) => string` | Summary speedup phrase, included only when the speedup is at least 1.1x. |
| `tokens` | `(formatted: string) => string` | Token text in the span card, e.g. "1,920 tokens". |
| `tokensUnit` | `string` | Unit printed after the header token counter. |
| `finishedPrefix` | `string` | Screen-reader prefix before the finished summary segments. |
| `separator` | `string` | Dot separator used in the header counters, summary and card meta. |
| `scrubber` | `string` | Accessible name of the time slider. |
| `scrubberValue` | `(current: string, total: string) => string` | Slider value text, e.g. "12.4s of 26.4s". |
| `play` / `pause` / `replay` | `string` | Primary button name: Replay when finished, Pause while playing, Play when paused. |
| `restart` | `string` | Restart button name and tooltip. |
| `speed` | `string` | Accessible name of the speed option group. |
| `speedValue` | `(value: number) => string` | Speed option text, e.g. "1x", "2x". |
| `failed` | `string` | Failed card note when the span has no `detail`. |
| `retryNote` | `string` | Default retry note when a retry span has no `detail`. |
| `failedWithDetail` | `(detail: string) => string` | Failed card note when the span has a `detail`. |
| `retried` | `(label: string) => string` | Card title for a retry span. |
| `handoffsDuring` | `(count: number) => string` | Card note for a waiting span that contains handoffs. |
| `now` | `string` | End word for open spans in span names, e.g. "0.0s to now". |
| `range` | `(start: string, end: string) => string` | Span range phrase in the accessible name. |
| `card` | `{ from(agent: string), to(agent: string) }` | Handoff notes in the span card, formatted as `From {agent}: {label}` and `To {agent}: {label}`. |
| `spanName` | `(input: { agent, kind, tool?, failed, retry, label, range, tokens? }) => string` | Accessible name of a span button. |
| `rowName` | `(agent: string, role?: string) => string` | Accessible name of an agent row group. |
| `announcement` | `{ playing(speed), paused(current), finished(summary), liveEnded(summary) }` | Polite live-region messages. `summary` is the comma-joined finished summary, e.g. "5 agents, 26.4s, 1.5x faster than sequential, $0.16". |

### Other exports

`index.ts` exports `AgentTimeline` (named and default), the data and prop types (`AgentTimelineAgent`, `AgentTimelineHandoff`, `AgentTimelineProps`, `AgentTimelineRun`, `AgentTimelineSpan`, `AgentTimelineSpanKind`, `AgentTimelineSpanStatus`, `AgentTimelineTool`), `AgentTimelineLabels`, `DEFAULT_LABELS`, and the built-in marks: `ClaudeMark`, `GptMark`, `GeminiMark`, `GithubMark`, `WebSearchMark`, `PostgresMark`, `NotionMark` and `ModelMark`. Pass any of them as an agent `mark` or tool `mark` when you want to bypass name inference.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the timeline in DOM order: the span row (one roving tab stop, on the earliest visible span), the time scrubber, then the footer controls (Play/Pause/Replay, Restart and the speed options when more than one speed exists). |
| Arrow Left / Arrow Right | On a span, moves to the previous or next span in the same row, mirrored in RTL. On the scrubber, steps time by half a second in the visual direction (in RTL, Arrow Right goes back and Arrow Left goes forward). On the speed group, moves between options following text direction. |
| Arrow Up / Arrow Down | On a span, moves to the nearest span in the row above or below. On the scrubber, increases or decreases time by half a second. On the speed group, selects the next or previous speed. |
| Shift + Arrow (scrubber) | Steps time by five seconds. |
| Page Up / Page Down (scrubber) | Steps time by five seconds. |
| Home / End | On a span, jumps to the first or last span in its row. On the scrubber, jumps to the start or end of the axis. On the speed group, selects the first or last speed. |
| Enter, Space | On a focused span button, pins it and highlights its handoff path; pressed again it unpins. |
| Escape | Unpins the pinned span from anywhere inside the timeline. |

## Accessibility

- The root is a labelled `section` whose heading is an `h3` wired with `aria-labelledby`, so it nests cleanly on pages that already own an `h1` and `h2`.
- Each agent row is a `role="group"` named by `labels.rowName(agent, role)`. Every span is a button named by `labels.spanName` (agent, kind, tool, failure, retry, label, range and tokens); `aria-pressed` marks the pinned span.
- Spans use a roving tab index, so the chart is a single tab stop: the tab stop follows the earliest span the playhead has reached, and arrow keys move between spans by row and by time. Spans not yet reached have zero width and are skipped by the roving stop.
- The scrubber is a slider with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and a value text such as "12.4s of 26.4s", full keyboard support and pointer dragging anywhere on the axis. In live mode the slider is replaced by a static, decorative knob.
- The axis row is the pointer target for scrubbing, and the speed group exposes pressed state per option with a single tab stop inside the group.
- Status is never conveyed by color alone: a failed call shows a cross icon and a Failed label in its card and the legend, a retry shows a retry icon and its note, and the finished state shows a check icon with the summary.
- A single polite live region announces replay start, pause, the finished summary and when a live run ends. It stays silent on first mount of a finished run (including with `autoPlay={false}` or reduced motion), when a new run replaces the previous one, and while a live run is streaming, so screen readers are not flooded. The counting header line is not live.
- The span card repeats what the span's accessible name already carries, so it is hidden from assistive technology and ignores pointer events.
- Pointer focus draws no ring; keyboard focus shows the shared focus ring on spans, the scrubber knob and footer controls through `--focus-outline` (falling back to `--accent`).

## Motion

- The root exposes `--now`, updated every animation frame by the playback clock, and spans, connectors, ports and the playhead read it in CSS, so bars grow smoothly without a React render per frame. React state (counters, states, announcements) updates at most about every 45ms.
- An active span has a square, solid leading edge and a short shine that stops when it ends; its corners round off as it completes. A failed tool call switches to its failed look with a quick color fade when it ends.
- Connectors draw in with a stroke reveal from the side the handoff leaves (about 360ms), and the port dot pops in when a dispatch leaves or a result lands.
- The span card glides between spans on the `morph` spring, crossfades its content and springs to its new height; the status line and play/pause glyph swap with one short crossfade.
- When the run ends the playhead fades out, the header settles from the running counters into the finished summary, and the footer primary button becomes Replay.
- With reduced motion, the run starts finished and the shine, connector draw, port pop, span icon animations and all transitions are disabled. Pressing Play or Replay still plays the run by stepping `--now`; the live clock and auto-follow keep working.

## Responsive & RTL

- The component fills its container and sizes itself with container queries on its own width (the demo centers it in a 760px column). Below a 520px container the gutter becomes 16px, the label column 132px, the plot minimum 300px, the agent label collapses to dot plus name and the model line is hidden (the model stays in the span card). Below 440px the gutter becomes 8px, the label column 112px, the plot minimum 180px and the label gap 6px. The legend stays visible at every width and wraps onto a second line when needed.
- When the plot would be narrower than its minimum width, the chart scrolls horizontally inside its own frame with the agent labels pinned at the inline start and a subtle edge shadow once scrolled. At 320px the label column and plot total 312px against a 286px frame, so the chart scrolls by 26px.
- While playing or live, auto-follow keeps the playhead inside the first 76% of the visible frame and then scrolls the chart with it. A manual scroll or wheel pauses auto-follow for about 2.5 seconds so the person can look around. Restarting, replaying, a backward jump or loading another run snaps the chart back to the start.
- The status line only wraps after a separator (never before), and counters reserve the width of their final value with a hidden sizer, so the header never shifts while it counts. The summary keeps the same segments joined for screen readers and the live region.
- Hover cards are anchored inside the component, flip below the row when there is no room above and clamp to the component edges. In RTL the card anchor, handoff arrows, connectors, axis ticks, tick labels, scrubber position and keyboard directions mirror automatically.
- Every spacing, alignment, sticky edge and time position uses logical properties (`inset-inline-start`, `margin-inline-start`, `start`/`end` grid columns, `border-inline`), and the root sets `data-rtl="true"` when its inherited direction is RTL. Direction is re-read when `dir` changes on any ancestor.
- Data strings (span labels, card title and detail, model names) use `dir="auto"` where needed, and card text aligns with the surrounding layout, so English runs inside an RTL interface keep their punctuation and truncate at the end instead of reversing.
- Supports light, dark (`.dark` and `[data-theme="dark"]` on any ancestor or on the root itself) and all eight `data-accent` presets through foundation tokens. Agent colors use `--text-secondary` for the orchestrator and `--series-1` to `--series-4` for subagents, all overridable on the root `style`; the scrubber knob uses `--accent`, and the playhead uses `--link-accent` when your foundation provides it, otherwise `--accent`.

## Notes for AI agents

- Choose it to show one orchestrated multi-agent run as a timeline: which agent did what, when, in parallel, with handoffs. It fits a card 320 to 760px wide.
- Put the orchestrator first. Order subagents so connectors pass through idle rows: the subagent that returns first sits right under the orchestrator, and dispatches go to the deepest row first.
- Give each handoff a time that matches the spans around it: a dispatch just before the target's first span, a result just after the source's last span. Handoffs into the first row are results; all others are dispatches.
- Labels on handoffs drive the span card notes (`To analyst: Summarized the numbers`, `From orchestrator: Churn by plan, last 8 weeks`). Without labels the card falls back to the waiting-span handoff count or `span.detail`.
- Use kind `"waiting"` for an agent that is blocked on others, so parallelism and idle time read at a glance; the summary's speedup counts only real work (thinking and tool calls), never waiting spans, and is shown only from 1.1x.
- Mark a failed tool call with `status: "failed"` and a `detail` message, and the call that retried it with `retry: true`; the failed span draws as a cross once it ends, and the retry shows the retry icon and note.
- Live mode: append spans and handoffs as events arrive, leave `end` off open spans and flip `live` to `false` when the run ends. The header shows `labels.status.live`, controls hide, the axis grows in whole tick intervals, and `onComplete` fires once when the run ends.
- `autoPlay` defaults to true only for the built-in run. Runs passed through `run`, `agents`, `spans` or `handoffs` render finished until the person presses Replay unless `autoPlay` is set. Reduced motion always starts finished.
- Data changes restart playback only when agents, spans, handoffs, duration or `startedAt` actually change; keep ids stable for spans you want to announce through `onSpanSelect`.
- `labels` overrides are deep-merged for `legend`, `kind`, `status`, `card` and `announcement`, so partial objects are safe. `labels.defaultTitle` only applies when neither `title` nor `run.title` is set.
- Real model and tool marks are built in by name (Claude, GPT, Gemini; GitHub, Web search, PostgreSQL, Notion); pass `mark` for anything else. Brand marks are sample content, never implied endorsements.
- Follow the declared prop types and do not invent props. Use `labels` for translation or copy changes rather than editing strings inside the component.
