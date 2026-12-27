# Checkbox

> A checkbox with a check mark that morphs into an indeterminate dash.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-checkbox`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Checkbox when you need a checkbox with a check mark that morphs into an indeterminate dash.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Checkbox when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/checkbox
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Checkbox } from "@/components/arsh/components/checkbox";

export function Example() {
  return (
    <>
      <div className="grid gap-4 rounded-surface border border-border bg-surface p-6 shadow-resting">
        <Checkbox label="Email notifications" description="Receive a weekly summary of workspace activity." defaultChecked />
        <Checkbox label="Product updates" description="Occasional notes about new components and blocks." />
        <Checkbox label="Security alerts" defaultChecked />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | optional | Visible label rendered beside the checkbox. |
| `description` | `string` | optional | Supporting line under the label. |
| `checked` | `boolean \| "indeterminate"` | optional | Controlled checked state. |
| `defaultChecked` | `boolean \| "indeterminate"` | optional | Initial checked state when uncontrolled. |
| `onCheckedChange` | `(checked: boolean \| "indeterminate") => void` | optional | Called when the state changes. |
| `disabled` | `boolean` | `false` | Disables interaction and dims the control. |
| `className` | `string` | optional | Additional Tailwind classes merged onto the root element. |

Also accepts all `@radix-ui/react-checkbox` Root props (`name`, `required`, `value`).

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

- Import Checkbox from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
