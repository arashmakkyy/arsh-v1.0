# Radio Group

> A radio group whose selection highlight glides between options on a spring.

- Type: Component
- Access: Pro
- Dependencies: `motion`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Radio Group when you need a radio group whose selection highlight glides between options on a spring.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Radio Group when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/radio-group
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { RadioGroup } from "@/components/arsh/components/radio-group";

export function Example() {
  const [value, setValue] = useState("email");

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
        <RadioGroup
          label="Notification channel"
          value={value}
          onValueChange={setValue}
          options={[
            { value: "email", label: "Email", description: "A daily summary of activity." },
            { value: "push", label: "Push", description: "Real-time alerts on your devices." },
            { value: "none", label: "None", description: "Only critical security alerts." },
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
| `label` | `string` | required | Required value. |
| `options` | `{ value: string; label: string; description?: string }[]` | required | Required value. |
| `value` | `string` | required | Required value. |
| `onValueChange` | `(value: string) => void` | required | Required value. |
| `name` | `string` | optional | Optional configuration value. |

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

- Import RadioGroup from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
