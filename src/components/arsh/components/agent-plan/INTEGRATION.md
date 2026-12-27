# Agent Plan

> The plan an agent writes before it acts: edit, reorder or add steps while it is a draft, then watch it work through them as a live checklist.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`, `text-shimmer`

## When to use

- An agent should show and get approval for its plan before it edits code, runs commands or touches production.
- A person needs to adjust the agent's plan (rename, reorder, remove or add steps) and then watch the same plan execute.
- A side panel or chat message that tracks a multi-step task with a live current step, failures that need a decision, and a final summary.

## When not to use

- Use `agent-run` for a streaming transcript of everything the agent did, with tool calls and output, rather than a checklist of steps.
- Use `agent-approvals` when the person approves individual risky actions one at a time instead of a whole plan up front.
- Use `agent-tasks` for a queue of independent tasks across agents rather than one ordered plan.
- Use `research-run` for search and reading progress that ends in a cited answer.

## Installation

```bash
npx shadcn@latest add @arsh/agent-plan
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout. This component is a client component and depends on `arsh-motion-tokens` and `text-shimmer`.

## Usage

```tsx
import { AgentPlan, type AgentPlanStep } from "@/components/arsh/components/agent-plan";

// With no props it shows the default plan and simulates the run.
export function PlanPreview() {
  return <AgentPlan />;
}

// Driven by your agent. Passing `status` makes the component fully controlled.
export function AgentPlanPanel({ run }: { run: AgentRun }) {
  return (
    <AgentPlan
      goal={run.goal}
      steps={run.steps}
      status={run.status}
      summary={run.summary}
      model={{ name: "Claude Sonnet 5.5", mark: <ClaudeMark /> }}
      onChange={steps => run.updateDraft(steps)}
      onKeepPlanning={() => run.suggestStep()}
      onApprove={steps => run.start(steps)}
      onPauseChange={paused => (paused ? run.pause() : run.resume())}
      onStepAction={({ type, step }) =>
        type === "retry" ? run.retry(step.id) : run.skip(step.id)
      }
    />
  );
}

const steps: AgentPlanStep[] = [
  {
    id: "store",
    title: "Keep request counters in Redis with a 60 second TTL",
    state: "active",
    substeps: ["Read lib/redis.ts", "Ran 6 tests"],
  },
  {
    id: "fallback",
    title: "Fall back to in-memory counters when Redis is down",
    note: "Added by agent",
  },
];
```

## API reference

### `AgentPlan`

The plan an agent writes before it acts, then works through as a live checklist. A header shows the model mark, "Plan · 6 steps" and the goal. While the plan is a draft every step can be renamed in place, dragged or moved with Alt and the arrow keys, removed, or added to, and Keep planning streams one more suggested step in before the last one. Approve plan locks it: the grips become status rings, the header counts progress over a thin line, the current step shimmers beside a spinner with its activity lines underneath, and finished steps draw a check, settle to secondary text, and show their time on the right. A failed step offers Retry and Skip, the run can be paused and resumed, and the footer ends with a summary and total time. Without `status` it runs a built-in preview simulation.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `AgentPlanStep[]` | Default plan | The plan. Each step has `id` and `title`, plus optional `state`, `substeps`, `note`, `error`, and `duration` in seconds. A new array replaces the plan in uncontrolled mode. |
| `status` | `"draft" \| "running" \| "paused" \| "done"` | – | Pass to drive the plan from your agent. The component never changes status or steps on its own and reports every action through callbacks. Omit to run the built-in simulation. |
| `goal` | `string` | `"Add rate limiting to the public API"` | What the plan is for, shown under the header and used in the section's accessible name. |
| `model` | `{ name: string; mark?: ReactNode }` | Claude Opus 5.5 | The model that wrote the plan. The 16px mark sits in the header and before agent notes; the name shows while the plan is a draft. |
| `summary` | `string` | Built-in summary in simulation | One line shown after "Done in 4m 35s." when the plan finishes. The total time is the sum of done steps' durations. |
| `labels` | `Partial<AgentPlanLabels>` | English defaults | Optional copy overrides for localization or product tone. |
| `onApprove` | `(steps: AgentPlanStep[]) => void` | – | Called by Approve plan with the final order, titles trimmed and empty steps removed. |
| `onChange` | `(steps: AgentPlanStep[]) => void` | – | Called after each draft edit: rename, reorder, removal, add, or a suggested step that finished streaming. |
| `onStepAction` | `(action: { type: "retry" \| "skip"; step: AgentPlanStep }) => void` | – | Called when someone retries or skips a failed step. Update the step's state in `steps` when controlled. |
| `onKeepPlanning` | `() => void` | – | Called by Keep planning. Ask the agent for one more step and add it to `steps` when controlled. |
| `onPauseChange` | `(paused: boolean) => void` | – | Called by Pause (`true`) and Resume (`false`). |
| `className` | `string` | – | Class on the root section. |

`AgentPlanStep` fields: `id`, `title`, `state?: "pending" | "active" | "done" | "failed" | "skipped"`, `substeps?: string[]`, `note?: string`, `error?: string`, `duration?: number`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | In a draft, moves through each step's grip, title and remove button, then Add step, Keep planning and Approve plan. While running, reaches Retry and Skip on a failed step and Pause or Resume. |
| Alt + Arrow up / Arrow down | In a step title, moves that step up or down and keeps the caret in place. |
| Arrow up / Arrow down | On a step's grip, moves that step up or down. |
| Enter | In a step title, saves the rename without leaving the field. |
| Escape | In a step title, undoes the rename since the field was focused. |
| Backspace | In an empty step title, removes the step and moves focus to the step above. |

## Accessibility

- The plan is a `<section>` named from the model and goal; steps are ordered lists, so screen readers announce the count and each position.
- Every step announces its state in words before its title. Each state also has a distinct shape: a ring, spinner, pause bars, disc with a check, disc with an exclamation mark, or dashed ring.
- A failed step shows the word Failed with its reason and two labelled buttons. Skipped steps say Skipped beside the title.
- Titles are labelled text areas described by a hidden hint explaining Alt plus arrow keys, Enter and Escape. Grips and remove buttons are named after their step and position.
- Edits, approval, each finished step, an inserted step, a failure, pause and the final summary are announced through one polite status region, including that the preview is a simulation.
- Focus follows the action: a moved step keeps focus, a removed step hands focus to its neighbour, Approve plan hands focus to Pause, and Retry or Skip hand focus back to Pause.
- The progress line is a progressbar with a text value, hidden while the plan is a draft. Keyboard focus uses the shared inset focus ring.

## Motion

- Reorders, inserts, removals and activity lines move on a critically damped spring (about 260ms, no bounce).
- Completing a step draws its check over about 220ms while the disc fades up; the title settles from primary to secondary.
- The current step's title shimmers with `text-shimmer` beside a spinner; pausing stops both and swaps the spinner for a pause glyph.
- A suggested step streams in chunks of a few words every 34ms. A step inserted by the simulation arrives with a faint accent wash that fades over about 1.8s.
- Counts roll with tabular digits in a reserved width. Header labels, footer actions and status icons crossfade.
- Reduced motion keeps every state, label, focus move and announcement but drops travel, the spinner, the stroke draw, the wash and chunk fades.

## Responsive & RTL

- A container query tightens padding below 420px; the step grid keeps fixed lead and trail columns so titles wrap the same way in draft and while running and never shift on approve.
- Draft footer buttons share the row equally on narrow containers, and the done summary wraps above Start over.
- With a mouse the remove button appears on hover or focus; on touch it stays visible. Grips accept touch drags without scrolling the page.
- All spacing, alignment, text starts, focus rings and drag directions use logical properties. The component is fully RTL-ready under `dir="rtl"` and supports light, dark (`.dark` and `[data-theme="dark"]`) and all eight `data-accent` presets through foundation tokens.
- The demo caps the component at 560px wide; it reads well from 320px to about 760px.

## Notes for AI agents

- Use it for the plan step of a coding or operations agent: the agent proposes steps, a person edits and approves, then the same card tracks execution. It is not an onboarding checklist or a run log.
- Write step titles as instructions. Keep substeps to short past-tense activity lines starting with Read, Edited, Created, Searched, Found, Ran or Measured; the first word picks the icon.
- Pass `status` when wiring a real agent. Then keep `steps` controlled: set one step to `"active"` at a time, append substeps as the agent reports them, set `"done"` with a duration in seconds, and set `"failed"` with an error to show Retry and Skip.
- Insert steps the agent adds mid-run with `note: "Added by agent"`; they slide in where you place them in the array.
- Keep planning calls `onKeepPlanning`; in controlled mode add the agent's suggestion to `steps` yourself. In the simulation it streams one of three suggestions before the last step.
- The default model is Claude Opus 5.5 with its mark. Pass `model` with your own name and a 16px mark for another model.
- Memoize `steps` in uncontrolled mode unless you intend a new array to reset the preview to a fresh draft.
