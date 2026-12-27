# Date Range Picker

> A range picker whose trigger grows into the panel it opens. The panel shows two months beside a preset rail, or one month with a scrolling preset row when space is tight.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Date Range Picker when you need a range picker whose trigger grows into the panel it opens. The panel shows two months beside a preset rail, or one month with a scrolling preset row when space is tight.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Date Range Picker when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/date-range-picker
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { DateRangePicker } from "@/components/arsh/components/date-range-picker";

export function Example() {
  return (
    <>
      <DateRangePicker
        label="Reporting period"
        defaultValue={{ start: new Date(2026, 8, 1), end: new Date(2026, 8, 14) }}
      />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `DateRange \| null` | optional | Controlled value. Pass `null` for no selection. |
| `defaultValue` | `DateRange \| null` | optional | Uncontrolled starting value. |
| `onChange` | `(range: DateRange) => void` | optional | Called with the applied range. |
| `label` | `string` | optional | Accessible name of the trigger and the dialog. Defaults to "Date range". |
| `placeholder` | `string` | optional | Optional configuration value. |
| `presets` | `DateRangePreset[]` | optional | Optional configuration value. |
| `minDate` | `Date` | optional | Optional configuration value. |
| `maxDate` | `Date` | optional | Optional configuration value. |
| `weekStartsOn` | `0 \| 1` | optional | 0 is Sunday, 1 is Monday. Defaults to 0. |
| `locale` | `string` | optional | Optional configuration value. |
| `months` | `"auto" \| 1 \| 2` | optional | Force one or two months. `auto` picks two when the boundary is wide enough. |
| `boundary` | `() => HTMLElement \| null` | optional | The element the panel should stay inside. Defaults to the viewport. |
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

- Import DateRangePicker from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
