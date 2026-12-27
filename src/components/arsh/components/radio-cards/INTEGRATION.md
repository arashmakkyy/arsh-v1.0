# Radio Cards

> Selectable option cards for choices that need more than a label: plans, shipping speeds, regions. One selection ring glides from card to card on a spring, so the eye follows the change.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Radio Cards when you need selectable option cards for choices that need more than a label: plans, shipping speeds, regions. One selection ring glides from card to card on a spring, so the eye follows the change.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Radio Cards when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/radio-cards
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Building2, Rocket, Users } from "lucide-react";
import { RadioCards } from "@/components/arsh/components/radio-cards";

export function Example() {
  return (
    <>
      <RadioCards
        defaultValue="team"
        layout="grid"
        options={[
          { value: "personal", label: "Personal", description: "For side projects and experiments.", icon: <Rocket className="size-4" aria-hidden="true" />, meta: "Free" },
          { value: "team", label: "Team", description: "Shared workspaces and roles.", icon: <Users className="size-4" aria-hidden="true" />, meta: "$24 / seat" },
          { value: "company", label: "Company", description: "SSO, audit logs, and support.", icon: <Building2 className="size-4" aria-hidden="true" />, meta: "Contact us" },
        ]}
      />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `RadioCardOption[]` | required | Required value. |
| `value` | `string \| null` | optional | Optional configuration value. |
| `defaultValue` | `string \| null` | optional | Optional configuration value. |
| `onValueChange` | `(value: string) => void` | optional | Optional configuration value. |
| `layout` | `"grid" \| "list"` | optional | "grid" places cards in responsive columns; "list" stacks full width rows. |
| `minColumnWidth` | `number` | optional | Narrowest a grid column may get before the grid drops a column, in px. |
| `name` | `string` | optional | Form field name. Renders a hidden input with the selected value. |
| `required` | `boolean` | optional | Optional configuration value. |
| `disabled` | `boolean` | optional | Optional configuration value. |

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

- Import RadioCards from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
