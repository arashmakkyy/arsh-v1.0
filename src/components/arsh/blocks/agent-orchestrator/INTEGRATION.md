# Agent orchestrator

A lead agent splits a goal into a plan, fans the subtasks out to parallel worker lanes and merges what comes back, with each lane's model, progress and result in view.

## When to use

- Showing a multi-agent run where a lead model splits a task across subagents, such as research, audits, migrations or comparisons.
- Debug or observability panels that need per-worker progress, tool calls, errors, retries, tokens and cost in one view.
- Explaining the cost and speed tradeoff of parallel agents, with a live concurrency control.

## When not to use

- Use an agent-run block for a single agent working through steps in one thread.
- Use an agent-plan component when the job is to review and edit a plan before anything runs.
- Use a model-router component when one request is routed to one model rather than split across several.

## Installation

```bash
npx shadcn@latest add @arsh/agent-orchestrator
```

Dependencies: `lucide-react`, `motion`, plus the `arsh-brand-icons` and `arsh-motion-tokens` registry items.

## Usage

```tsx
import {
  AgentOrchestrator,
  type OrchestratorRun,
} from "@/components/arsh/blocks/agent-orchestrator";

// Yield events from your orchestrator. The block handles timing, queues and totals.
const run: OrchestratorRun = async function* ({ goal, workers, concurrency, signal }) {
  const plan = await planWithLead(goal, workers);
  for (const subtask of plan) yield { type: "plan", subtask };
  for await (const update of runWorkers(plan, { concurrency, signal })) {
    if (update.kind === "dispatch") yield { type: "dispatch", subtaskId: update.id };
    if (update.kind === "tool")
      yield { type: "tool", subtaskId: update.id, tool: update.tool, target: update.target };
    if (update.kind === "result")
      yield { type: "result", subtaskId: update.id, text: update.text };
  }
  for await (const delta of streamSummary(signal)) yield { type: "summary", delta };
  yield { type: "done" };
};

export function PricingReview() {
  return (
    <AgentOrchestrator
      goal="Compare our pricing page with four competitors and suggest changes"
      run={run}
      defaultConcurrency={3}
      onComplete={(result) => saveReport(result.summary, result.cost)}
    />
  );
}
```

With no props it plays a sample run and says so in its status region.

## API reference

### AgentOrchestrator

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `goal` | `string` | `"Compare pricing across four competitors"` | Card heading, passed to the run hook. |
| `plan` | `OrchestratorSubtask[]` | sample plan | `{ id, title, instruction?, workerId? }` subtasks passed to the hook. |
| `workers` | `OrchestratorWorker[]` | Claude Sonnet 5.5, Claude Haiku 5.5, Gemini 3.8 Flash, GPT-6 Luna | Worker lanes `{ id, name, mark? }`, in order. |
| `lead` | `{ name: string; mark?: ReactNode }` | `Claude Opus 5.5` | Lead agent at the top of the flow and on the summary. |
| `run` | `(context) => AsyncIterable<OrchestratorEvent>` | `simulateOrchestration` | Receives `{ goal, plan, workers, concurrency(), signal }`; yields plan, dispatch, tool, toolResult, output, usage, error, retry, result, fail, summary and done events. |
| `concurrency` | `number` | – | Controlled limit from 1 to 4. |
| `defaultConcurrency` | `number` | workers, at most 4 | Starting limit when uncontrolled. |
| `onConcurrencyChange` | `(value: number) => void` | – | Called when a new limit is picked; the hook reads the live value. |
| `autoStart` | `boolean` | `true` | Starts on scroll into view; never with reduced motion. |
| `onComplete` | `(result: OrchestratorResult) => void` | – | Once per finished run, with summary, tokens, cost, wall and sequential time, speedup and per-lane results. |
| `labels` | `AgentOrchestratorLabels` | English | Overrides for every visible string. |
| `className` | `string` | – | Class on the root element. |

### simulateOrchestration

The default run hook, exported so you can wrap it. It plans four subtasks, dispatches up to the live concurrency limit, fails one fetch with a 503 and retries it after two seconds, then streams the summary.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Concurrency control, Run/Stop, each lane, copy summary once done. |
| Arrow keys, Home, End | On the concurrency control, pick a lower or higher limit. |
| Enter, Space | On a lane, open or close its transcript; on Run, start, stop or run again. |

## Accessibility

- The goal is the card heading; lead, plan and summary are labelled sections in work order.
- Each lane is a button with `aria-expanded`/`aria-controls`, named by subtask, model and status.
- Status pairs a glyph with a word; a polite status region announces planning, dispatch, errors, returns and totals, and notes the sample simulation.
- Connectors and pulses are decorative and hidden from assistive technology.

## Motion

Plan items grow in on a spring, a colored packet runs each connector on dispatch and return, queued branches stay dashed with a hollow port, output streams on one line, and transcripts and totals open without bounce. Reduced motion removes pulses, spinners and height travel and never auto-starts.

## Responsive & RTL

Above 720px of card width up to four lanes sit side by side under a bus; below, they stack under a trunk with a branch into each lane. Below 440px the concurrency label and lead time hide and totals fall into two columns. Layout uses logical properties throughout, so RTL mirrors cleanly with Latin model names and numbers bidi-isolated.

## Notes for AI agents

- Write the run hook as an async generator: plan events first, dispatch before a lane's first tool, result or fail for every dispatched subtask, then summary deltas and done.
- Respect `context.concurrency()` before each dispatch; queued lanes only show while every slot is taken.
- `usage` events are increments; omit `subtaskId` for the lead's own tokens.
- `output` deltas append to the lane line; set `newLine` on the first delta of a step.
