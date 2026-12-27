# Form Field

> A form field wrapper that connects a label, hint, error message, and ARIA props to any control.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Form Field when you need a form field wrapper that connects a label, hint, error message, and ARIA props to any control.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Form Field when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/form-field
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { FormField } from "@/components/arsh/components/form-field";

export function Example() {
  return (
    <>
      <div className="grid gap-5 rounded-surface border border-border bg-surface p-6 shadow-resting">
        <FormField label="Workspace name" hint="Shown in the sidebar and invitations." required>
          {(control) => (
            <input {...control} type="text" defaultValue="Arsh Studio" placeholder="Acme Studio" className="w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-accent" />
          )}
        </FormField>
        <FormField label="Workspace slug" error="This slug is already taken.">
          {(control) => (
            <input {...control} type="text" defaultValue="arsh" className="w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-accent" />
          )}
        </FormField>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | required | Required value. |
| `aria-describedby` | `string` | optional | Optional configuration value. |
| `aria-invalid` | `true` | optional | Optional configuration value. |
| `aria-required` | `true` | optional | Optional configuration value. |
| `disabled` | `boolean` | optional | Optional configuration value. |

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

- Import FormField from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
