# Context Menu

> A right-click context menu with keyboard navigation, icons, checkable items, and a sliding highlight.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Context Menu when you need a right-click context menu with keyboard navigation, icons, checkable items, and a sliding highlight.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Context Menu when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/context-menu
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Copy, Download, Pencil, Share2, Trash2 } from "lucide-react";
import { ContextMenu } from "@/components/arsh/components/context-menu";

export function Example() {
  return (
    <>
      <ContextMenu
        label="File actions"
        items={[
          { id: "rename", label: "Rename", icon: <Pencil className="size-4" aria-hidden="true" /> },
          { id: "duplicate", label: "Duplicate", icon: <Copy className="size-4" aria-hidden="true" /> },
          { id: "share", label: "Share", icon: <Share2 className="size-4" aria-hidden="true" /> },
          { id: "download", label: "Download", icon: <Download className="size-4" aria-hidden="true" /> },
          { id: "delete", label: "Delete", icon: <Trash2 className="size-4" aria-hidden="true" />, destructive: true },
        ]}
      >
        <div className="grid h-56 place-items-center rounded-surface border border-dashed border-border-strong bg-surface text-sm text-secondary">
          Right-click anywhere in this area
        </div>
      </ContextMenu>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | required | Required value. |
| `items` | `ContextMenuItem[]` | required | Required value. |
| `label` | `string` | optional | Optional configuration value. |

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

- Import ContextMenu from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
