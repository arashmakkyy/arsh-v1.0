# Agent Status

> A compact live status pill for a running AI agent: the agent's mark in a live ring, the current activity and an elapsed timer, opening into the steps so far.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- An app header, title bar or composer needs to show at a glance that an agent is running, what it is doing and for how long.
- Coding, research or browser agents pause for approval, so the person can approve or deny without opening a full run view.
- Background runs that people check occasionally: the pill stays small, and the panel shows recent steps and controls on demand.

## When not to use

- Use `agent-run` or `research-run` when the run itself is the page and every step, tool call and output needs room.
- Use `agent-approvals` to review a queue of pending approvals across several agents.
- Use `agent-orchestrator` or `agent-tasks` to compare many agents or runs at once.
- Use `text-shimmer` alone for a single inline working label without a timer, steps or controls.
- Use `agent-plan` when the person must edit and approve the whole plan before any step runs.

## Installation

```bash
npx shadcn@latest add @arsh/agent-status
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout. This component is a client component and depends on `arsh-motion-tokens`.

## Usage

```tsx
import {
  AgentStatus,
  ClaudeMark,
  useAgentRunSimulation,
  type AgentStep,
} from "@/components/arsh/components/agent-status";
import { FilePen, FileSearch, FlaskConical } from "lucide-react";

// With no props it plays the simulated coding run (Claude Sonnet 5.5).
export function Preview() {
  return <AgentStatus />;
}

// Swap between the two scripted previews and replay on demand.
export function ScenarioPreview() {
  const { replay, ...agentProps } = useAgentRunSimulation({ scenarioId: "research" });
  return (
    <div className="w-full max-w-[560px]">
      <AgentStatus {...agentProps} />
      <button type="button" onClick={replay}>
        Replay
      </button>
    </div>
  );
}

// Override any label or duration formatter through `labels`.
export function CustomCopy() {
  return (
    <AgentStatus
      labels={{
        ready: "Standing by",
        done: "Finished in {duration}",
        formatClock: ms => `${Math.floor(ms / 1000)}s`,
      }}
    />
  );
}

const steps: AgentStep[] = [
  { id: "read", label: "Read 12 files", icon: FileSearch, status: "done", durationMs: 1900 },
  { id: "edit", label: "Edited src/billing/invoice.ts", icon: FilePen, status: "done", durationMs: 2500 },
  { id: "tests", label: "Running tests", icon: FlaskConical, status: "active", startedAt: Date.now() },
  { id: "push", label: "Push the branch", status: "pending" },
];

// Driven by your agent. Passing status makes the component fully controlled.
export function RunHeader({ run, agent }: { run: AgentRun; agent: AgentController }) {
  return (
    <AgentStatus
      status={run.status}
      startedAt={run.startedAt}
      endedAt={run.endedAt}
      agent={{ name: "Claude Sonnet 5.5", mark: <ClaudeMark /> }}
      activity={{
        label: "Running tests",
        icon: FlaskConical,
        progress: { value: 8, total: 12 },
      }}
      steps={steps}
      onPause={() => agent.pause(run.id)}
      onResume={() => agent.resume(run.id)}
      onStop={() => agent.cancel(run.id)}
      onApprove={() => agent.approve(run.id)}
      onDeny={() => agent.deny(run.id)}
      onRetry={() => agent.retry(run.id)}
      onOpenRun={() => router.push(`/runs/${run.id}`)}
    />
  );
}
```

## API reference

### `AgentStatus`

A compact live status pill for a running AI agent, made for an app header or the space above a composer. Collapsed it shows the agent's mark inside a thin live ring, the current activity with a matching icon, and an elapsed timer in tabular numerals. Each new activity rolls in from below while the pill's width follows on a spring. A click expands the pill in place into a small floating panel with the latest steps (icon, text, duration), a thin step progress bar and Pause, Stop and Open run controls; Escape or a press outside closes it. It covers idle (Ready), working, needs input (an accent dot with inline Approve and Deny), paused, done (the ring closes and the mark morphs into a check, then it settles back to Ready), failed (with Retry) and stopped. With no props it plays a simulated coding run.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `status` | `"idle" \| "working" \| "needs-input" \| "paused" \| "done" \| "failed" \| "stopped"` | – | The run's state. Leave it out to play the built-in simulated coding run (Claude Sonnet 5.5) with working controls. |
| `activity` | `AgentActivity` | – | What the agent is doing now, in the present tense ("Reading 12 files"). `{ label, icon?, progress?: { value, total } }`. Progress ticks in place as "8 of 12" without rolling the label. In needs input it is the request; in done the outcome appended to "Done in 1m 12s"; in failed the failure ("Tests failed · 2 errors"). |
| `steps` | `AgentStep[]` | `[]` | Every step of the run, pending ones included so the progress bar knows the total. Each step has `id`, `label`, optional `icon`, `status` (`"pending" \| "active" \| "waiting" \| "done" \| "failed" \| "skipped"`), `startedAt` for a live step and `durationMs` for a finished one. |
| `startedAt` | `number \| Date` | – | When the run started. The timer counts from here and leaves out time spent paused or failed, so it never jumps when the run resumes. |
| `endedAt` | `number \| Date` | – | When the run ended. Defaults to the moment the status turned done or stopped. |
| `agent` | `AgentIdentity` | `{ name: "Agent" }` | `{ name, mark?: ReactNode }`. The model or agent and its brand mark, drawn at 12px inside the live ring. Give a mono mark its brand color, for example `<ClaudeMark />`. |
| `onPause` | `() => void` | – | Shows Pause in the panel while working. |
| `onResume` | `() => void` | – | Shows Resume in the panel while paused. Pause and Resume share one button, so focus stays put. |
| `onStop` | `() => void` | – | Shows Stop in the panel while working or paused. |
| `onApprove` | `() => void` | – | Shows Approve in the accent color, inline in the pill and in the panel, while the status is needs-input. |
| `onDeny` | `() => void` | – | Shows Deny next to Approve while the status is needs-input. |
| `onRetry` | `() => void` | – | Shows Retry in the accent color, inline and in the panel, when the run failed. |
| `onOpenRun` | `() => void` | – | Shows an Open run button in the panel for a full log or trace view. It confirms with a check for a moment after it is pressed. |
| `settleAfter` | `number \| null` | `4000` | Milliseconds after done or stopped before the pill settles back to Ready. The panel keeps the last run's steps. `null` keeps the result on screen. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | Which edge the panel grows from. Use start or end when the pill sits against a header edge. |
| `expanded` | `boolean` | – | Controls the panel. Pair with `onExpandedChange`. |
| `defaultExpanded` | `boolean` | `false` | Opens the panel on first render when uncontrolled. |
| `onExpandedChange` | `(expanded: boolean) => void` | – | Called when the pill is pressed, Escape is pressed or a press lands outside the open panel. |
| `maxSteps` | `number` | `5` | How many of the latest steps the panel lists. Older steps slide out at the top as new ones arrive. |
| `notice` | `string` | – | A one-off message for screen readers, such as the result of an action. It joins the automatic status announcement. |
| `labels` | `Partial<AgentStatusLabels>` | `DEFAULT_LABELS` | Overrides any visible chrome string, accessible name template, spoken announcement, simulation notice or duration formatter. Missing keys fall back to `DEFAULT_LABELS`. |
| `className` | `string` | – | Class on the root element. |

Supporting types: `AgentStatusState`, `AgentStepStatus`, `AgentIcon` (a `LucideIcon`), `AgentActivity`, `AgentStep`, `AgentIdentity`, `AgentStatusLabels`, `AgentStatusProps`, `AgentRunScenarioId` (`"coding" \| "research"`), `AgentRunSimulationOptions`, `AgentRunSimulation`. `DEFAULT_LABELS` holds the complete English label set and `resolveLabels(labels?)` merges a partial override with it.

Brand marks exported for convenience: `AgentDefaultMark` (generic spark), `ClaudeMark` (uses `--arsh-agent-status-claude`, `#d97757`), `GeminiMark` (uses `--arsh-agent-status-gemini`, `#4e82ee`). Each accepts standard SVG props, so `style` or `className` can override the color.

### `labels` and formatters

Every string the component writes itself lives in `DEFAULT_LABELS` (`AgentStatusLabels`) and can be overridden through `labels`; scenario step strings ("Reading 12 files", "Searching the web") stay in your own data. Templates interpolate `{name}` tokens and leave unknown tokens untouched.

| Key | Default | Used for |
| --- | --- | --- |
| `defaultAgentName` | `"Agent"` | Fallback agent name when `agent.name` is omitted. |
| `ready` | `"Ready"` | Idle pill label. |
| `working` | `"Working"` | Working fallback when `activity.label` is empty. |
| `needsInput` | `"Needs your input"` | Needs-input fallback when `activity.label` is empty. |
| `paused` | `"Paused"` | Paused pill label. |
| `runFailed` | `"Run failed"` | Failed fallback when `activity.label` is empty. |
| `done` | `"Done in {duration}"` | Done pill label; `activity.label` is appended with `" · "`. |
| `stopped` | `"Stopped after {duration}"` | Stopped pill label. |
| `panelRegion` | `"{agent} run details"` | Accessible name of the panel region. |
| `stepProgress` | `"Step {current} of {total}"` | Panel meta while a step is active, waiting or failed. |
| `stepsProgress` | `"{finished} of {total} steps"` | Panel meta when no step is active. |
| `progressAriaLabel` | `"Run progress"` | Accessible name of the panel progress bar. |
| `progressAriaValue` | `"{finished} of {total} steps finished"` | Progress bar value text. |
| `progressCount` | `"{value} of {total}"` | Count beside an activity with `progress`. |
| `emptyIdle` | `"No run yet. Steps show here while {agent} works."` | Panel empty state before any run. |
| `emptyLive` | `"Steps show here as {agent} works."` | Panel empty state once a run is live. |
| `elapsed` | `"{duration} elapsed"` | Spoken timer in the pill's name. |
| `liveDone` | `"done in {duration}"` | Spoken outcome when the run finishes. |
| `liveStopped` | `"stopped after {duration}"` | Spoken outcome when the run is stopped. |
| `pause`, `resume`, `stop`, `deny`, `approve`, `retry` | `"Pause"`, `"Resume"`, `"Stop"`, `"Deny"`, `"Approve"`, `"Retry"` | Button labels and icon-only accessible names. |
| `openRun`, `opened` | `"Open run"`, `"Opened"` | Open run button label before and after its short confirmation. |
| `pausedNotice`, `resumedNotice`, `stoppedNotice`, `approvedNotice`, `deniedNotice`, `retryNotice`, `openRunNotice` | `"Paused. …"` etc. | Announcements emitted by the built-in simulation. |
| `stoppedStep` | `"Stopped by you"` | Label written to the active step when the run is stopped. |
| `formatClock` | `(ms) => "m:ss" \| "h:mm:ss"` | Elapsed timer in the pill and in its spoken name. |
| `formatDuration` | `(ms) => "14s" \| "1m 12s" \| "1h 2m"` | `done` and `stopped` pill labels. |
| `formatSpokenDuration` | `(ms) => "14 seconds" \| "1 minute 12 seconds"` | Spoken announcements for done and stopped. |
| `formatStepTime` | `(ms, live) => string` | Step duration in the panel: live `"3s"`, finished under 10s one decimal `"1.9s"`, longer via `formatDuration`. |

### `useAgentRunSimulation`

The scripted runs behind the preview, exported for prototypes and tests. Returns every `AgentStatusProps` for a run plus `replay()`. Nothing runs for real: approvals, pushes, searches and Open run only update local state and say so through `notice`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `scenarioId` | `"coding" \| "research"` | `"coding"` | Coding is Claude Sonnet 5.5 fixing a proration bug, ending on an approval to run git push. Research is Gemini 4 Argon comparing vendor pricing; one fetch times out on the first try so Retry can be seen. |
| `startDelay` | `number` | `900` | Milliseconds of Ready before the run starts. |
| `labels` | `Partial<AgentStatusLabels>` | `DEFAULT_LABELS` | Copy, notices and formatters for the simulated run. |

Returned fields: `status`, `activity`, `steps`, `startedAt`, `endedAt`, `notice`, `agent`, `labels`, `onPause`, `onResume`, `onStop`, `onApprove`, `onDeny`, `onRetry`, `onOpenRun` and `replay()`. `labels` is the resolved `AgentStatusLabels`, so spreading the returned props keeps the component's copy and simulation notices consistent. Destructure `replay` out before spreading the rest onto `AgentStatus`. Changing `scenarioId`, `startDelay` or calling `replay()` clears timers and restarts the run from Ready.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves to the pill, then to the inline Deny and Approve or Retry buttons when they show. With the panel open, Tab moves through Pause or Resume, Stop or Deny, and Open run. |
| Enter, Space | On the pill, opens or closes the panel. On a button, activates it. |
| Escape | Closes the panel from anywhere inside it and returns focus to the pill. |

## Accessibility

- The pill is a `<button>` with `aria-expanded` and `aria-controls` pointing at the panel, and an accessible name that reads the agent, the activity, the progress count and the spoken elapsed time.
- A polite status region announces each new activity and the outcome ("Claude Sonnet 5.5: done in 14 seconds, 6 files changed"), not every tick of a count or the timer. Pass `notice` to add the result of an action.
- Status never relies on color: every state pairs the ring and glyph with words (Ready, Paused, Needs your approval, Done in, Failed, Stopped after), and steps use present tense while running and past tense once finished.
- The step progress bar is a `progressbar` with a value text such as "4 of 6 steps finished". Step rows pair each label with a state icon and duration; the panel meta line names the current step, and a live step's label and duration are announced when its state changes.
- Pause and Resume, and Approve and the Pause that follows it, share one button, so keyboard focus stays in place. If a focused control disappears with a state change, focus moves to the pill instead of the page; an outside press closes the panel without stealing focus.
- In narrow containers the inline Approve, Deny and Retry and the Open run button become icon buttons with accessible names. A truncated activity stays readable in full through the pill's name and the panel's step list.
- Pointer focus draws no ring; keyboard focus shows the shared Arsh focus ring, inset on the pill and controls.

## Motion

- A new activity rolls in vertically in about 180ms while the old one leaves upward; the pill's width follows on the morph spring, and the label fades at its inline-end edge only while it is wider than its room, so nothing snaps or wraps.
- Opening the panel springs width and height together on the smooth spring from the pill's own footprint; the header row stays where it is and the panel content fades in after a beat. Closing reverses it with a faster fade.
- The live ring spins a short arc while working, freezes in place when paused, gives way to an accent dot with one soft ping when input is needed, and closes around the glyph as the mark morphs into a drawn check (done) or cross (failed).
- The working label carries a calm shimmer that stops in every other state. Counts and the timer change in place with tabular numerals.
- New steps fade in at the bottom of the panel while older ones slide up; segments of the progress bar fill from the inline-start edge.
- Reduced motion (`prefers-reduced-motion` or `data-reduced="true"`) swaps every spring for an instant change, drops the roll, the spin, the ping and the shimmer, and keeps all states, text, focus and announcements.

## Responsive & RTL

- The pill sizes to its content and never exceeds its parent's width; a long activity fades out at its inline-end edge instead of wrapping.
- Below 400px of available width (measured from the root's parent) the inline actions become icon buttons, the timer steps aside while they show, and Open run in the panel becomes an icon button.
- The panel opens at 384px or the pill's width, whichever is wider, capped by the parent, and floats over the page with a shadow so nothing below moves. The root reserves the collapsed pill's height, so content below never jumps.
- Step labels in the panel wrap rather than truncate, so long file paths stay readable on a phone.
- All spacing, alignment, text starts, focus rings and animations use logical properties and classes. The component is fully RTL-ready under `dir="rtl"` (including the centered panel anchor and label fade mask) and supports light, dark (`.dark` and `[data-theme="dark"]`) and all eight `data-accent` presets through foundation tokens.
- Intentional RTL divergence from the v2 reference: a handful of its inner rules are physical, so under `dir="rtl"` it leaves the head paddings and inline action text alignment unflipped, keeps the timer's auto margin on the physical left, and lets the expanded footer cluster Open run beside Deny/Approve instead of at the far inline-end. This component uses logical properties everywhere, so RTL is a true mirror: head paddings swap sides (`7px` start / `10px` or `14px` end), inline actions sit at the inline-end with start-aligned text, the timer is pushed to the inline-end with its auto margin and padding flipped, Open run lands at the far inline-end of the expanded footer, the panel anchor translates the other way, the label fade mask reverses direction, and progress segments fill from the inline-start (right) edge. Treat the true mirror as the intended bidirectional layout.
- Place it in a container that sets its width, such as a header slot or a flex row: the pill measures its parent to truncate cleanly and to size the panel.

## Notes for AI agents

- Drive it from your agent's event stream: set `status`, keep `activity` to the latest tool call or phase in the present tense, and append `steps` as they finish. Keep the pill's label short; the panel carries the history.
- Keep `startedAt` fixed for the whole run; the component freezes paused and failed time itself. Pass `endedAt` from your backend when you have it.
- Use `needs-input` for any approval gate (shell commands, pushes, payments, emails) and phrase `activity.label` as the request: "Needs your approval to run git push".
- For `done`, put only the outcome in `activity.label` ("6 files changed"); the component writes "Done in 1m 12s · 6 files changed".
- Pass only the handlers your backend supports; each control appears only when its handler exists. Omit `status` only for prototypes, where the built-in simulation takes over.
- Override any built-in English string or number format through `labels`; read `DEFAULT_LABELS` for the full key list and template tokens. Use `resolveLabels` when you need the merged set, and pass the same object to `useAgentRunSimulation({ labels })` so its notices and formatters match.
- `registryDependencies` is `["arsh-motion-tokens"]`; do not add `arsh-foundation`, and keep `tokens.css` imported once through the item entry.
