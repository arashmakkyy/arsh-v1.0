# Select

> A select dropdown with a rolling value display and spring-animated option list.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-select`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Select when you need a select dropdown with a rolling value display and spring-animated option list.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Select when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/select
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Select } from "@/components/arsh/components/select";

export function Example() {
  return (
    <>
      <Select
        label="Plan"
        defaultValue="team"
        placeholder="Choose a plan"
        description="You can upgrade or cancel at any time."
        options={[
          { value: "personal", label: "Personal" },
          { value: "team", label: "Team" },
          { value: "company", label: "Company" },
          { value: "enterprise", label: "Enterprise", disabled: true },
        ]}
      />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Required value. |
| `description` | `string` | optional | Optional configuration value. |
| `placeholder` | `string` | optional | Optional configuration value. |
| `id` | `string` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `options` | `{ value: string; label: string; disabled?: boolean }[]` | required | Required value. |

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

- Import Select from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
