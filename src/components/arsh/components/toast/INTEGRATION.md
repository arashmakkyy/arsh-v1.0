# Toast

> A toast notification with swipe-to-dismiss, an optional action button, and semantic tones.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Toast when you need a toast notification with swipe-to-dismiss, an optional action button, and semantic tones.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Toast when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/toast
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Toast } from "@/components/arsh/components/toast";

export function Example() {
  return (
    <>
      <div className="grid gap-4">
        <Toast title="Changes saved" description="Your workspace settings are up to date." />
        <Toast title="Invitation sent" description="Emma will receive an email shortly." duration={Infinity} />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | required | Required value. |
| `description` | `string` | optional | Optional configuration value. |
| `open` | `boolean` | optional | Optional configuration value. |
| `onOpenChange` | `(open: boolean) => void` | optional | Optional configuration value. |
| `duration` | `number` | optional | Optional configuration value. |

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

- Import Toast from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
