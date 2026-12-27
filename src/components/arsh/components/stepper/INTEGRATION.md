# Stepper

> A steps indicator for onboarding, checkout, and setup flows. Place it above (horizontal) or beside (vertical) the step content and drive it with `current`; set `current` to `steps.length` once every step is done.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Stepper when you need a steps indicator for onboarding, checkout, and setup flows. Place it above (horizontal) or beside (vertical) the step content and drive it with `current`; set `current` to `steps.length` once every step is done.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Stepper when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/stepper
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { Stepper } from "@/components/arsh/components/stepper";

export function Example() {
  const [current, setCurrent] = useState(1);

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
        <Stepper
          label="Checkout"
          current={current}
          onStepSelect={setCurrent}
          steps={[
            { id: "account", label: "Account", description: "Your details" },
            { id: "billing", label: "Billing", description: "Payment method" },
            { id: "review", label: "Review", description: "Confirm order" },
            { id: "done", label: "Done", description: "Receipt sent" },
          ]}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `StepperStep[]` | required | Required value. |
| `current` | `number` | required | Index of the step in progress. `steps.length` marks the whole flow complete. |
| `orientation` | `StepperOrientation` | optional | Optional configuration value. |
| `onStepSelect` | `(index: number) => void` | optional | Called with the index of a completed step when it is chosen. Without it the stepper is a read-only indicator. |
| `details` | `"all" \| "current"` | optional | `current` shows only the active step's description, for tight spaces. Errors always show. |
| `compact` | `boolean` | optional | Markers only; labels stay available to assistive tech. Horizontal steppers switch to this below 30rem on their own and show the current step's label underneath. |
| `label` | `string` | optional | Accessible name for the stepper. |
| `completeLabel` | `string` | optional | Announced, and shown in the compact caption, once every step is complete. |
| `className` | `string` | optional | Optional configuration value. |

## Keyboard interactions

- Follows native HTML and ARIA keyboard behavior for its interactive elements; focus states use the shared focus token.
- Tab moves focus through interactive controls in document order and Enter or Space activates the focused control where applicable.

## Accessibility

- Uses semantic HTML and ARIA attributes where the interaction requires them.
- Respects the shared focus ring tokens and remains legible across light, dark, and all eight accent presets.

## Motion

- Uses Motion with shared `motionTokens` presets and honors `useReducedMotion()` so spatial movement is replaced with instant or faded state changes.

## Responsive & RTL

- Built with logical utilities and logical CSS properties, so spacing, alignment, and directional motion mirror automatically under `dir="rtl"`.
- Uses fluid widths and container-aware layout so the item composes cleanly inside desktop, tablet, and mobile containers.

## Notes for AI agents

- Import Stepper from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
