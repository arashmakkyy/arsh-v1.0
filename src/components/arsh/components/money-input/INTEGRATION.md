# Money Input

> A currency amount input with a currency picker, locale-aware formatting, and quick-add buttons.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Money Input when you need a currency amount input with a currency picker, locale-aware formatting, and quick-add buttons.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Money Input when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/money-input
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { MoneyInput } from "@/components/arsh/components/money-input";

export function Example() {
  return (
    <>
      <MoneyInput
        label="Monthly budget"
        defaultValue={240000}
        currencies={["USD", "EUR", "GBP"]}
        quickAdd={[100, 500, 1000]}
        description="Charged on the first day of each month."
      />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Required value. |
| `hideLabel` | `boolean` | optional | Optional configuration value. |
| `value` | `number \| null` | optional | Amount in minor units (cents for USD, yen for JPY). `null` is empty. |
| `defaultValue` | `number \| null` | optional | Optional configuration value. |
| `onValueChange` | `(value: number \| null, details: MoneyInputDetails) => void` | optional | Optional configuration value. |
| `currency` | `string` | optional | ISO 4217 code, such as "USD". |
| `defaultCurrency` | `string` | optional | Optional configuration value. |
| `onCurrencyChange` | `(currency: string) => void` | optional | Optional configuration value. |
| `currencies` | `string[]` | optional | Codes offered by the currency menu. Pass one code to hide the menu. |
| `min` | `number` | optional | Lowest amount in minor units. Checked when the field loses focus. |
| `max` | `number` | optional | Highest amount in minor units. Typing past it is refused with a nudge. |
| `quickAdd` | `number[]` | optional | Quick add chips in major units. Pass an empty array to hide them. |
| `step` | `number` | optional | Arrow keys move by this many minor units. Defaults to one major unit; Shift moves ten times as far. |
| `locale` | `string` | optional | Formatting locale. Fixed by default so server and client render the same digits. |
| `description` | `string` | optional | Optional configuration value. |
| `error` | `string` | optional | Replaces the built-in range message. |
| `disabled` | `boolean` | optional | Optional configuration value. |
| `name` | `string` | optional | Adds a hidden input carrying the amount in minor units. |
| `id` | `string` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `onBlur` | `(event: ReactFocusEvent<HTMLInputElement>) => void` | optional | Optional configuration value. |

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

- Import MoneyInput from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
