# Phone Input

> A phone number input with a country picker and description or error states.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Phone Input when you need a phone number input with a country picker and description or error states.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Phone Input when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/phone-input
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { PhoneInput } from "@/components/arsh/components/phone-input";

export function Example() {
  return (
    <>
      <PhoneInput label="Phone number" defaultCountry="US" description="We will only text you about security alerts." />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Required value. |
| `hideLabel` | `boolean` | optional | Optional configuration value. |
| `value` | `string` | optional | The number in E.164, such as "+14155550132". An empty string clears the field. |
| `defaultValue` | `string` | optional | Optional configuration value. |
| `onValueChange` | `(value: string, details: PhoneInputDetails) => void` | optional | Fires on every edit with the E.164 number (empty when there are no digits) and its parsed details. |
| `country` | `string` | optional | ISO code of the selected country. |
| `defaultCountry` | `string` | optional | ISO code used until someone picks a country or enters an international number. |
| `onCountryChange` | `(iso: string) => void` | optional | Optional configuration value. |
| `countries` | `string[]` | optional | Limit the picker to these ISO codes. |
| `preferredCountries` | `string[]` | optional | Pinned at the top of the picker under "Suggested". |
| `description` | `string` | optional | Optional configuration value. |
| `error` | `string` | optional | Replaces the built-in validation message. |
| `validate` | `boolean` | optional | Show a message after blur when the number is incomplete. On by default. |
| `disabled` | `boolean` | optional | Optional configuration value. |
| `required` | `boolean` | optional | Optional configuration value. |
| `name` | `string` | optional | Adds a hidden input carrying the E.164 value for native form submission. |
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

- Import PhoneInput from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
