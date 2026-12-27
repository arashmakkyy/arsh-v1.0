# Empty State

> An empty-state panel with an illustration slot, title, description, and optional action.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Empty State when you need an empty-state panel with an illustration slot, title, description, and optional action.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Empty State when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/empty-state
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { FolderOpen } from "lucide-react";
import { EmptyState } from "@/components/arsh/components/empty-state";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
        <EmptyState
          icon={<FolderOpen className="size-6" aria-hidden="true" />}
          title="No projects yet"
          description="Create your first project to start organizing components and blocks."
          action={
            <button type="button" className="rounded-control bg-accent px-3 py-1.5 text-sm font-medium text-on-accent">
              New project
            </button>
          }
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | required | Required value. |
| `description` | `string` | required | Required value. |
| `action` | `ReactNode` | optional | Optional configuration value. |
| `icon` | `ReactNode` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `label` | `string` | optional | Optional accessible label for the state region. |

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

- Import EmptyState from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
