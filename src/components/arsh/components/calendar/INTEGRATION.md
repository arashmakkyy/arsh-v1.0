# Calendar

> A month calendar with a horizontally sliding month strip, single or range selection, and keyboard navigation.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Calendar when you need a month calendar with a horizontally sliding month strip, single or range selection, and keyboard navigation.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Calendar when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/calendar
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { Calendar } from "@/components/arsh/components/calendar";

export function Example() {
  const [date, setDate] = useState<Date | undefined>(() => new Date(2026, 8, 18));

  return (
    <>
      <div className="flex justify-center">
        <Calendar value={date} onChange={setDate} showToday />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `Date` | optional | Optional configuration value. |
| `onChange` | `(date: Date) => void` | optional | Optional configuration value. |
| `month` | `Date` | optional | Optional configuration value. |
| `onMonthChange` | `(month: Date) => void` | optional | Optional configuration value. |
| `minDate` | `Date` | optional | Optional configuration value. |
| `maxDate` | `Date` | optional | Optional configuration value. |
| `disabledDates` | `CalendarDateMatcher` | optional | Optional configuration value. |
| `locale` | `string` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `showToday` | `boolean` | optional | Adds a Today button that slides back to the current month and selects today when it is available. |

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

- Import Calendar from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
