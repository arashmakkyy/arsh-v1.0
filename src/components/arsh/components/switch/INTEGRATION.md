# Switch

> A toggle switch with a spring-animated thumb, label, and accessible checked state.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-switch`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Switch when you need a toggle switch with a spring-animated thumb, label, and accessible checked state.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Switch when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/switch
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Switch } from "@/components/arsh/components/switch";

export function Example() {
  return (
    <>
      <div className="grid gap-4 rounded-surface border border-border bg-surface p-6 shadow-resting">
        <Switch label="Public workspace" defaultChecked />
        <Switch label="Require two-factor authentication" />
        <Switch label="Allow guest comments" defaultChecked disabled />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | optional | Visible label rendered beside the switch. |
| `checked` | `boolean` | optional | Controlled checked state. |
| `defaultChecked` | `boolean` | optional | Initial checked state when uncontrolled. |
| `onCheckedChange` | `(checked: boolean) => void` | optional | Called when the checked state changes. |
| `disabled` | `boolean` | `false` | Disables interaction and dims the control. |
| `className` | `string` | optional | Additional Tailwind classes merged onto the root element. |

Also accepts all `@radix-ui/react-switch` Root props (`name`, `required`, `value`).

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

- Import Switch from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
