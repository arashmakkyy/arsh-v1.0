# Inline Edit

> Click-to-edit text for names and short fields that are read far more often than they change, such as a project name or its description.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Inline Edit when you need click-to-edit text for names and short fields that are read far more often than they change, such as a project name or its description.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Inline Edit when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/inline-edit
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { InlineEdit } from "@/components/arsh/components/inline-edit";

export function Example() {
  const [value, setValue] = useState("Arsh UI");

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
        <InlineEdit
          label="Project name"
          value={value}
          variant="title"
          onSave={async (next) => {
            await new Promise((resolve) => window.setTimeout(resolve, 400));
            setValue(next);
          }}
          validate={(next) => (next.trim().length < 2 ? "Use at least two characters." : null)}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | required | The saved value. A new value from outside replaces the text while it is not being edited. |
| `onSave` | `(next: string) => void \| Promise<unknown>` | required | Persists the new value. Return a promise to show the saving state, and reject it to roll back. |
| `label` | `string` | required | Accessible name, for example “Project name”. |
| `validate` | `(next: string) => string \| null \| undefined` | optional | Returns a message when the draft cannot be saved. |
| `placeholder` | `string` | optional | Shown when the value is empty. |
| `multiline` | `boolean` | optional | Wraps onto several lines and grows in height. Enter still saves; Shift+Enter adds a line break. |
| `variant` | `"title" \| "body"` | optional | `title` for names and headings, `body` for descriptions. |
| `as` | `"span" \| "p" \| "h1" \| "h2" \| "h3"` | optional | The element that holds the text, so a title can stay a heading. |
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

- Import InlineEdit from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
