# AI workflow

## When to use

- An automation or integrations page where people assemble a short trigger, AI step and action flow and want to test it in place.
- Onboarding or marketing surfaces that show how an AI step slots between real apps, with a working test run.
- Reviewing what an existing workflow does and seeing a sample run's outputs step by step.

## When not to use

- Large free-form graphs with many branches, loops or merges: use a canvas editor instead.
- Showing a single tool call or a live agent's steps: use tool-call or agent-run.
- Scheduling recurring agent jobs: use agent-routines.

## Installation

```bash
npx shadcn@latest add @arsh/ai-workflow
```

Requires the Arsh foundation tokens, `arsh-motion-tokens`, and `arsh-brand-icons` (real app logos) in the host app.

## Usage

```tsx
import { useState } from "react";
import { AiWorkflow, workflowSampleSteps } from "@/components/arsh/ai-workflow";
import type { WorkflowStep } from "@/components/arsh/ai-workflow";

export function SupportAutomation() {
  const [steps, setSteps] = useState<WorkflowStep[]>(workflowSampleSteps);
  return (
    <AiWorkflow
      title="Escalate urgent support email"
      steps={steps}
      onStepsChange={setSteps}
      autoPlay={false}
      onRunStep={async (step, { signal, previous }) => {
        const res = await fetch(`/api/workflows/test/${step.id}`, {
          method: "POST",
          body: JSON.stringify({ previous }),
          signal,
        });
        if (!res.ok) throw new Error((await res.json()).message);
        return res.json();
      }}
    />
  );
}
```

With no props it plays the sample flow, simulated, and says so in the footer.

## API reference

### AiWorkflow

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Escalate urgent support email"` | Workflow name in the header. |
| `description` | `string` | `"Runs on every new email to support@northwind.dev"` | One line of context under the name. |
| `steps` | `WorkflowStep[]` | – | Controlled steps; pair with `onStepsChange`. A branch carries `paths` and must be the last top-level step. |
| `defaultSteps` | `WorkflowStep[]` | `workflowSampleSteps` | Initial steps when uncontrolled. Pass `[]` for the empty state. |
| `onStepsChange` | `(steps: WorkflowStep[]) => void` | – | Called after a step is added or removed. |
| `catalog` | `WorkflowCatalogItem[]` | `workflowSampleCatalog` | Add-step menu entries; triggers are offered in the empty state. Pass `[]` to hide the menu. |
| `onRunStep` | `(step, { signal, previous, attempt }) => Promise<WorkflowOutput \| void>` | – | Runs one step for real. Throw to fail it. Without it, runs are simulated. |
| `onRunComplete` | `(result: WorkflowRunResult) => void` | – | Called when a run passes or stops on a failed step. |
| `loading` | `boolean` | `false` | Three skeleton steps; test run and add menu unavailable. |
| `autoPlay` | `boolean` | `true` | Plays a test run in view and repeats until first interaction inside the card. |
| `editable` | `boolean` | `true` | Shows the add menu and remove buttons. Triggers cannot be removed. |
| `labels` | `Partial<AiWorkflowLabels>` | – | Override any UI string. |
| `className` | `string` | – | Class on the root section. |

### WorkflowOutput

`email` (from, address, subject, preview), `label` (label, confidence, streamed reason),
`route` (pathId, note), `message` (channel, author, text), `record` (id, title, meta),
and `text` (streamed free text). Built-in app ids: gmail, slack, linear, claude, notion,
sheets, hubspot, zendesk, github, stripe, branch; pass `{ name, mark }` for anything else.

## Keyboard interactions

- Tab moves through Test run (or Stop), remove buttons, branch path tabs, Retry, and Add step.
- Enter / Space starts or stops a run, removes a step, retries, or opens the add menu.
- Arrow keys move between branch paths (Home/End jump); in the menu, Up/Down move the highlight.
- Typing filters the add menu; Enter adds the highlighted step; 1–9 adds by shortcut with an empty search.
- Escape closes the add menu and returns focus to its trigger.

## Accessibility

- Labelled section with `aria-busy` during runs and loading; steps are ordered lists, each branch path its own labelled list.
- Step titles carry app and status for screen readers; status is icon plus label, never color alone.
- A polite live region announces run start, step results, failures, and the outcome, including the simulated note.
- The add menu is a combobox with `aria-activedescendant`; branch paths are a radio group with roving focus.
- Remove buttons are named per step and always visible on touch screens.

## Motion

- A 5px accent dot glides down each connector in 240ms while the line behind it fills; steps crossfade to Running with a shimmering activity line.
- Outputs and added/removed steps open on measured height with a critically damped spring (visualDuration 0.22, bounce 0); path switching crossfades 100ms out, 160ms in.
- Status labels crossfade in a fixed 72px slot; reasons and drafts stream five words every 34ms with layout reserved.
- Reduced motion drops the traveling dot, line growth and height animation; states and outputs stay the same.

## Responsive & RTL

- Fills its container up to 640px. Below 480px viewport width it goes full-bleed (no card border or radius, header/footer dividers kept), rows stack the detail under the title, the status slot narrows to 64px, outputs align to the status edge and clamp cleanly, and the footer drops the simulated suffix.
- 100% logical properties: layout, rail, menu alignment and arrow-key roving mirror in `dir="rtl"`.
- Dual dark mode (`.dark` and `[data-theme="dark"]`) and all 8 `data-accent` presets apply through foundation tokens.

## Notes for AI agents

- Wire `onRunStep` to a test endpoint and return the `WorkflowOutput` union; throw to show the failure state with Retry. Keep `autoPlay` off in real products.
- One branch per flow, as the last top-level step. New steps land at the end of the visible path when the flow ends in a branch.
- Use current model names in AI step titles (for example Claude Sonnet 5.5, GPT-6.1 Sol, Gemini 4 Argon).
