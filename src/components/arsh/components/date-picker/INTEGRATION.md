# Date Picker

> A date picker with a popover calendar and rolling date digits.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `calendar`, `arsh-motion-tokens`

## When to use

- Use Date Picker when you need a date picker with a popover calendar and rolling date digits.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Date Picker when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/date-picker
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { DatePicker } from "@/components/arsh/components/date-picker";

export function Example() {
  const [date, setDate] = useState<Date | undefined>(() => new Date(2026, 8, 18));

  return (
    <>
      <DatePicker label="Start date" value={date} onChange={setDate} description="When the project kicks off." showToday />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Required value. |
| `value` | `Date` | optional | Optional configuration value. |
| `onChange` | `(date: Date \| undefined) => void` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `placeholder` | `string` | optional | Optional configuration value. |
| `minDate` | `Date` | optional | Optional configuration value. |
| `maxDate` | `Date` | optional | Optional configuration value. |
| `disabledDates` | `CalendarDateMatcher` | optional | Optional configuration value. |
| `locale` | `string` | optional | Optional configuration value. |
| `format` | `Intl.DateTimeFormatOptions` | optional | Optional configuration value. |
| `showToday` | `boolean` | optional | Adds a Today button to the calendar header. |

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

- Import DatePicker from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
