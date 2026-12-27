# Billing Toggle

> A monthly and annual billing toggle whose thumb glides between periods.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `animated-counter`, `arsh-motion-tokens`

## When to use

- Use Billing Toggle when you need a monthly and annual billing toggle whose thumb glides between periods.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Billing Toggle when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/billing-toggle
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { BillingToggle } from "@/components/arsh/components/billing-toggle";

export function Example() {
  const [value, setValue] = useState("monthly");

  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <BillingToggle
          value={value}
          onValueChange={setValue}
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly", badge: "Save 20%", activeBadge: "You save $48" },
          ]}
        />
        <p className="text-sm text-secondary">Selected plan: <span className="font-medium text-foreground">{value}</span></p>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | required | Required value. |
| `onValueChange` | `(value: string) => void` | required | Required value. |
| `options` | `BillingToggleOption[]` | optional | Optional configuration value. |
| `label` | `string` | optional | Accessible name of the group. |
| `size` | `"md" \| "lg"` | optional | Optional configuration value. |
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

- Import BillingToggle from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
