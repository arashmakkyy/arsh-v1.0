# Agent Loop

> An illustration of the agent loop: gather context, take action, verify, repeat, with a bright head circling three stations around the model.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-tooltip`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`, `text-shimmer`

## When to use

- Docs, explainers and landing pages that teach how an AI agent works: it gathers context, calls tools, checks the result and repeats until the task is done.
- Showing why agents take several passes, with a failed check or a failed tool call that sends the loop round again.
- A visual summary of a finished agent run with the tools it used and the context it built up.

## When not to use

- Use `agent-run` or `research-run` to show a real agent's live steps and streamed output.
- Use `tool-call` for a single tool call card inside a chat or a log.
- Use `reasoning-tree` to explain search over thoughts rather than tool use.
- Use `mcp-flow` to explain how a host talks to MCP servers over a transport.
- Use `context-window` to show what fills a model's context and how close it is to the limit.

## Installation

```bash
npx shadcn@latest add @arsh/agent-loop
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout. This component is a client component and depends on `arsh-motion-tokens` and `text-shimmer`. It ships no CSS file of its own; all styling uses Tailwind CSS v4 utilities and foundation tokens.

## Usage

```tsx
import { AgentLoop } from "@/components/arsh/components/agent-loop";

// With no props it plays the sample triage run.
export function AgentLoopPreview() {
  return <AgentLoop />;
}
```

```tsx
import {
  AgentLoop,
  GithubMark,
  SlackColorMark,
  type AgentLoopIteration,
} from "@/components/arsh/components/agent-loop";

const iterations: AgentLoopIteration[] = [
  {
    gather: { label: "Build log", detail: "Step 4 of 9 failed", tokens: 3200 },
    calls: [
      {
        tool: "GitHub",
        mark: <GithubMark />,
        action: "Read workflow run",
        result: "Cache key mismatch",
        status: "error",
      },
    ],
    verify: { passed: false, note: "Fix not applied yet" },
  },
  {
    gather: {
      label: "Workflow file",
      detail: "deploy.yml, 84 lines",
      tokens: 1900,
      mark: <GithubMark />,
    },
    calls: [
      {
        tool: "GitHub",
        mark: <GithubMark />,
        action: "Clear cache and rerun",
        result: "Deploy passed in 3m 12s",
      },
      {
        tool: "Slack",
        mark: <SlackColorMark />,
        action: "Post update",
        result: "Posted in #releases",
      },
    ],
    verify: { passed: true, note: "Deploy green, team told" },
  },
];

export function DeployLoop() {
  return (
    <AgentLoop
      title="Deploy loop"
      task="Fix the failing deploy on main and tell #releases."
      summary="The build cache was stale. Cleared it, the deploy passed and #releases knows."
      iterations={iterations}
      onStationChange={(station, iteration) => console.log(station, iteration)}
      onDone={() => console.log("loop finished")}
    />
  );
}
```

## API reference

### `AgentLoop`

An illustration of the agent loop: gather context, take action, verify, repeat. A bright head with a soft gradient trail runs clockwise round a ring past three stations, with the model at the center. At Gather context a block joins the context stack beside the ring and the token count rolls up; at Take action a tool call with its real mark drops out of the ring on a short pin and resolves with a result (or an error); at Verify a check passes or leaves a retry note that sends the loop round again. A counter rolls with each loop, and the last one ends in a done state with the ring drawn in, a check at the center and the summary as the caption, or a stopped state when the last check fails. Play, pause, step, restart and speed drive it. The run, the tool calls and their results are sample data; nothing calls a real service.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `iterations` | `AgentLoopIteration[]` | Sample triage run (3 loops) | The loops, in order. Each is `{ gather, calls, verify }`: gather is the context block `{ label, detail?, tokens, mark? }`, calls are one to three tool calls `{ tool, mark?, action, result, status? }` shown one after another, and verify is `{ passed, note }`. A failed check reads as a retry note; when the last one fails the run ends as stopped. An empty array shows the ring at rest with the controls off. |
| `task` | `string` | `"Find out why EU cards are declined at checkout, then update the team."` | The caption while the loop is ready, running or paused. |
| `summary` | `string` | Count of loops and tool calls, or a stopped note | The caption once the loop ends. Defaults to a count of loops and tool calls, or a stopped note when the last check fails (the sample run has its own summary). |
| `model` | `{ name: string; mark?: ReactNode } \| null` | `Claude Opus 5.5` with the Claude mark | The model at the center. Pass `null` to show only the loop counter. |
| `title` | `string` | `"Agent loop"` | Card title and accessible group name. |
| `stationLabels` | `Partial<Record<"gather" \| "act" \| "verify", string>>` | `Gather context`, `Take action`, `Verify` | Station names. Keep them to about two words; a longer name truncates beside its station. |
| `autoPlay` | `boolean` | `true` | Starts playback the first time the card is mostly in view. Under reduced motion the card opens on the end state instead. |
| `loop` | `boolean` | `false` | Plays again about four seconds after a passing run reaches done. |
| `speed` | `number` | – | Controlled playback speed. At 1 the sample run takes about 18 seconds; 0 holds still. Pair it with `onSpeedChange`. |
| `defaultSpeed` | `number` | `1` | Starting speed when uncontrolled. The control offers 0.5, 1 and 2. |
| `onSpeedChange` | `(speed: number) => void` | – | Called when the speed control changes. |
| `controls` | `boolean` | `true` | Shows play and pause, step, restart and the speed control. |
| `onStationChange` | `(station: "gather" \| "act" \| "verify", iteration: number) => void` | – | Called once when the head reaches each station, with the zero based loop index. Fires once per beat, never per frame. |
| `onDone` | `() => void` | – | Called each time a run reaches the done state, once per run (including loop replays). Not called when a run ends stopped or opens directly on the done state under reduced motion. |
| `className` | `string` | – | Class on the root element. |
| `style` | `CSSProperties` | – | Inline style on the root. Set `--al-accent` to recolor the head, trail, pins and active stations (defaults to `--series-1`). |

### Exports

- `AgentLoop` (named and default export).
- Marks: `GithubMark`, `SlackColorMark`, `SlackMark`, `StripeMark`, `ClaudeMark` — 16px SVG marks that accept standard SVG props and are hidden from assistive technology by default.
- Types: `AgentLoopProps`, `AgentLoopIteration`, `AgentLoopGather`, `AgentLoopCall`, `AgentLoopCallStatus`, `AgentLoopVerify`, `AgentLoopModel`, `AgentLoopStation`, `AgentLoopStatus`.

`AgentLoopIteration` fields: `gather: { label, detail?, tokens, mark? }`, `calls: AgentLoopCall[]`, `verify: { passed, note }`. Each call is `{ tool, mark?, action, result, status?: "ok" | "error" }`. Set `status: "error"` to show a failed call followed by an automatic retry in the same action beat.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through Play or Pause, Next step, Restart and the speed control. |
| Enter / Space | On Play or Pause, pauses or resumes; on Next step, plays to the next beat (a new context block, a tool result, a check or the end) and stops there; on Restart, starts over from the ready state. |
| Arrow left / Arrow right | On the speed control, moves between 0.5×, 1× and 2×. Directions flip under `dir="rtl"`. |
| Arrow up / Arrow down | On the speed control, moves between 0.5×, 1× and 2×. |
| Home / End | On the speed control, jumps to 0.5× or 2×. |

## Accessibility

- The card is a labelled group (`role="group"` named by its title heading). Station names, tool calls, results, checks and context blocks are real text, and the ring drawing itself (track, pins, head) is hidden from assistive technology.
- A polite status region speaks each beat when you step or pause (for example "GitHub returned: EU cards, since Oct 18"), and the summary at the end, but stays quiet while the loop plays on its own.
- Status never relies on color: ready, running, paused, done and stopped each pair an icon with a label; a tool result shows a check or a cross, a failed call says "failed: " to screen readers, and a check shows a check icon with "Check passed" or a rotate icon with "Retry".
- The context list is an ordered list (`<ol aria-label="Context gathered">`), read in the order blocks were gathered, with the running token total beside the Context heading.
- When stepping reaches the end, Next step turns off and focus moves to Restart instead of falling back to the page.
- Pointer focus draws no ring; keyboard focus uses the shared inset focus ring on every control.
- Playback controls expose a labelled button group, and the speed control is a labelled radio group with roving tabindex and `aria-checked`.

## Motion

- The head eases from station to station round the ring and drags a soft gradient trail that stretches with its speed and shrinks to nothing when it lands, so it never sits still with a tail. Small chevrons on the track show the direction.
- The active station's node fills, a thin ring settles around it and its label carries a calm shimmer that stops with a clear solid state.
- A tool call drops out of the ring: the pin under Take action draws down in about 180ms, then the chip lands at its end with a 6px drop and a slight scale on a critically damped spring (no bounce), growing from the pin. Its spinner crossfades to a check or a cross as the result fades in. A second call crossfades into the same lane after the old one fades out in 80ms, so nothing reflows. Checks drop from Verify the same way.
- A new context block fades in at the end of the stack with a short drop while the token count rolls up in tabular numerals; the space for every block is reserved, so the card never grows.
- The loop counter rolls its digit up inside a fixed width. Labels such as the status and the caption swap with one short crossfade.
- At the end the ring draws in clockwise in about 760ms and the head fades out. A stopped run leaves the ring neutral.
- Tooltips enter on the shared snappy spring and portal into the card's own layer, so they never clip against surrounding layouts.
- Reduced motion opens on the done state when `autoPlay` is on. Playing and stepping still work, with no travel, no trail and no spinners: the head jumps between stations and each change applies in place. Automatic loop replay is skipped.

## Responsive & RTL

- From a 640px container the context stack sits in a 192px column beside the ring, with the check and the tool call side by side in two lanes, each at the end of its station's pin.
- Narrower, the context stack moves under the ring (two columns between 460 and 640px) and one lane shows the latest tool call or check, crossfading from the outgoing one.
- The ring is laid out in real pixels from the measured width, so strokes and labels stay crisp at every size. Below a 360px ring column the labels drop their icons and shrink, and on the narrowest cards the two lower stations move further down the ring so their labels fit beside them, which holds down to 320px.
- The speed label hides below a 400px container and the controls wrap onto two lines on the narrowest phones.
- Under `dir="rtl"` the ring geometry, chevrons, trail sweep, lanes, pins, station labels, context stack, controls and speed arrow keys all mirror. Every spacing, alignment and position uses logical properties or is computed from the measured direction.
- Supports light, dark (`.dark` and `[data-theme="dark"]`) and all eight `data-accent` presets through foundation tokens. `--al-accent` defaults to `--series-1`; override it inline to recolor the head, trail, pins and active stations.

## Notes for AI agents

- Use it to explain how a tool-using agent works (gather context, act, verify, repeat), not to stream a real agent's output. Say in the surrounding copy that the run is illustrative.
- Write two to four iterations. Give each a short context label (one to three words), a detail under about 30 characters, a tool call action of two to four words and a result under about 30 characters, so nothing truncates in the context column or the chips. The context stack reserves a slot per iteration.
- Let the last iteration pass its check; earlier ones can fail with a retry note to show why the loop goes round again. Set `status: "error"` on a call to show a failed tool call followed by a retry in the same step.
- Copy brand marks from the package's exports or pass any ReactNode with `aria-hidden`. Mono marks follow the text color; set `style={{ color }}` or a tone text class for a brand color. Brand marks are sample content, never an implied endorsement.
- The default model is Claude Opus 5.5 with the Claude mark. Pass `model={{ name, mark }}` for another model, or `model={null}` to show only the loop counter.
- Passing `iterations={[]}` shows the ring at rest and turns the controls off. Do not add props beyond the declared API.
