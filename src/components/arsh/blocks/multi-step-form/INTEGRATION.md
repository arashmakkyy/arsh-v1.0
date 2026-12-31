# Multi-step Form

A guided form wizard that presents one decision at a time: a progress list with numbered markers that draw a check when complete, a rolling step count, Back and Continue actions, sliding steps, and a success state after the last step.

## When to use

- Onboarding or intake flows split into a few short steps.
- Wizards that need Back and Continue, progress, and a success state out of the box.

## When not to use

- A standalone progress indicator with no form; use a stepper instead.
- Full page checkout flows; use a checkout flow block instead.
- Tasks done outside a form; use an onboarding checklist instead.

## Installation

```bash
npx shadcn@latest add @arsh/multi-step-form
```

## Usage

```tsx
import { MultiStepForm } from "@/components/arsh/blocks/multi-step-form";

export function Onboarding() {
  return (
    <MultiStepForm
      steps={[
        { id: "account", title: "Account", content: <AccountFields /> },
        { id: "team", title: "Team", description: "Who will you work with?", content: <TeamFields /> },
        { id: "plan", title: "Plan", content: <PlanFields /> },
      ]}
      onComplete={saveOnboarding}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `FormStep[]` | required | Steps in order. Renders nothing when empty. |
| `onComplete` | `() => void` | – | Called when the last step is submitted. |
| `nextLabel` | `string` | `"Continue"` | Submit label on every step except the last. |
| `completeLabel` | `string` | `"Finish"` | Submit label on the last step. |
| `initialStep` | `number` | `0` | Zero-based starting step, clamped to the range. |
| `labels` | `Partial<MultiStepFormLabels>` | – | Overrides for Back, progress, step count, and success copy. |
| `className` | `string` | – | Extra classes on the form root. |

`FormStep` is `{ id: string; title: string; description?: string; content: ReactNode }`. The title becomes the fieldset legend and the progress label.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter | Submits the step (native form submit), advancing or finishing. |
| Tab | Moves through step fields and the Back and Continue buttons. |

## Accessibility

- Each step is a fieldset with a legend, and focus moves to the new legend (or the success heading) after navigation.
- Progress is a labelled nav with `aria-current="step"`, plus a visually hidden aria-live line announcing the step count.
- The success state is `role="status"`. Native required and pattern constraints in step content block submit before the step advances.

## Motion

- Steps slide 20px in the direction of travel while the shell springs to the new step's height.
- Completed markers draw a check, the step count rolls, and the submit button's width springs when the label changes.
- Reduced motion swaps steps, heights, and labels instantly.

## Responsive & RTL

- The progress list scrolls horizontally when steps overflow.
- Below 420px the progress header stacks with the step count on top and padding tightens.
- Logical properties throughout, so the wizard mirrors cleanly in RTL; Latin step titles and counts stay bidi-isolated.

## Notes for AI agents

- Only the active step is rendered, so keep field values in parent state; validation beyond native constraints is up to you.
- Keep the number of steps small and provide a clear completion action via `completeLabel`.
