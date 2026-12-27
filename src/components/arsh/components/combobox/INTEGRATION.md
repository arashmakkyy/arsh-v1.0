# Combobox

> A searchable combobox with filtering, keyboard navigation, and a spring-animated listbox.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Combobox when you need a searchable combobox with filtering, keyboard navigation, and a spring-animated listbox.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Combobox when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/combobox
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Combobox } from "@/components/arsh/components/combobox";

export function Example() {
  return (
    <>
      <Combobox
        label="Timezone"
        defaultValue="lisbon"
        description="Used for schedules and activity timestamps."
        options={[
          { value: "utc", label: "UTC", keywords: ["gmt"] },
          { value: "lisbon", label: "Europe/Lisbon", keywords: ["portugal", "west"] },
          { value: "london", label: "Europe/London", keywords: ["uk"] },
          { value: "new-york", label: "America/New_York", keywords: ["us", "east"] },
          { value: "tokyo", label: "Asia/Tokyo", keywords: ["japan"] },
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
| `options` | `ComboboxOption[]` | required | Required value. |
| `value` | `string` | optional | Optional configuration value. |
| `defaultValue` | `string` | optional | Optional configuration value. |
| `onValueChange` | `(value: string) => void` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `placeholder` | `string` | optional | Optional configuration value. |
| `emptyMessage` | `string` | optional | Optional configuration value. |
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

- Import Combobox from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
