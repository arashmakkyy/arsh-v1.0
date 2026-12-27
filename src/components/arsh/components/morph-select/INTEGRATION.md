# Morph Select

> A select whose trigger morphs into the option list when opened.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Morph Select when you need a select whose trigger morphs into the option list when opened.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Morph Select when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/morph-select
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { MorphSelect } from "@/components/arsh/components/morph-select";

export function Example() {
  return (
    <>
      <MorphSelect
        label="Assignee"
        defaultValue="emma"
        items={[
          {
            label: "Design",
            options: [
              { value: "emma", label: "Emma Collins", meta: "2 open" },
              { value: "jasmine", label: "Jasmine Brooks", meta: "1 open" },
            ],
          },
          {
            label: "Engineering",
            options: [
              { value: "marcus", label: "Marcus Johnson", meta: "3 open" },
              { value: "olivia", label: "Olivia Bennett", meta: "0 open" },
            ],
          },
        ]}
      />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label, also the accessible name of the trigger and the list. |
| `hideLabel` | `boolean` | optional | Keeps the label for assistive technology only. |
| `items` | `MorphSelectItem[]` | required | Required value. |
| `value` | `string \| null` | optional | Optional configuration value. |
| `defaultValue` | `string \| null` | optional | Optional configuration value. |
| `onValueChange` | `(value: string, option: MorphSelectOption) => void` | optional | Optional configuration value. |
| `placeholder` | `string` | optional | Optional configuration value. |
| `searchable` | `boolean \| "auto"` | optional | Shows a search field in place of the trigger when open. "auto" turns it on above eight options. |
| `searchPlaceholder` | `string` | optional | Optional configuration value. |
| `panelWidth` | `number` | optional | Width of the open surface in px. It never gets narrower than the trigger. Defaults to 272. |
| `maxListHeight` | `number` | optional | Tallest the option list gets before it scrolls, in px. Defaults to 296. |
| `align` | `"start" \| "end"` | optional | Which edge of the trigger stays put while the surface grows. |
| `name` | `string` | optional | Adds a hidden input for native form submission. |
| `disabled` | `boolean` | optional | Optional configuration value. |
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

- Import MorphSelect from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
