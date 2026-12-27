# Password Strength

> A password input with a reveal toggle, rule checklist, and animated strength meter.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Password Strength when you need a password input with a reveal toggle, rule checklist, and animated strength meter.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Password Strength when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/password-strength
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { PasswordStrength } from "@/components/arsh/components/password-strength";

export function Example() {
  return (
    <>
      <PasswordStrength label="Password" defaultValue="Arsh-2.0-Release!" />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Required value. |
| `value` | `string` | optional | Optional configuration value. |
| `defaultValue` | `string` | optional | Optional configuration value. |
| `onValueChange` | `(value: string, strength: PasswordStrengthResult) => void` | optional | Optional configuration value. |
| `rules` | `PasswordRule[]` | optional | Rules to check. Strength is the share of rules met, spread over four steps. |
| `error` | `string` | optional | Error copy tied to the field. The field shakes once each time a new error appears. |
| `revealed` | `boolean` | optional | Optional configuration value. |
| `onRevealedChange` | `(revealed: boolean) => void` | optional | Optional configuration value. |
| `messages` | `PasswordStrengthMessagesInput` | optional | Translated or reworded copy. Every string has an English default; see PasswordStrengthMessages. |
| `shortLength` | `number` | optional | Below this many characters the meter holds at its first step and reads "Too short". Defaults to 8. |
| `countCharacters` | `(password: string) => number` | optional | How characters are counted for shortLength. Defaults to code points, so an emoji counts once; pass `password => password.length` to count UTF-16 units like a server might. |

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

- Import PasswordStrength from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
