# Tree View

> A hierarchical tree view with expandable rows, indent guides, selection, and keyboard navigation.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Tree View when you need a hierarchical tree view with expandable rows, indent guides, selection, and keyboard navigation.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Tree View when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/tree-view
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { FileCode, FileText, Folder } from "lucide-react";
import { TreeView } from "@/components/arsh/components/tree-view";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-4 shadow-resting">
        <TreeView
          aria-label="Project files"
          defaultExpandedIds={["src", "components"]}
          nodes={[
            {
              id: "src",
              label: "src",
              icon: <Folder className="size-4" aria-hidden="true" />,
              children: [
                {
                  id: "components",
                  label: "components",
                  icon: <Folder className="size-4" aria-hidden="true" />,
                  children: [
                    { id: "button", label: "button.tsx", icon: <FileCode className="size-4" aria-hidden="true" /> },
                    { id: "dialog", label: "dialog.tsx", icon: <FileCode className="size-4" aria-hidden="true" /> },
                  ],
                },
                { id: "foundation", label: "foundation.css", icon: <FileText className="size-4" aria-hidden="true" /> },
              ],
            },
            { id: "readme", label: "README.md", icon: <FileText className="size-4" aria-hidden="true" /> },
          ]}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `nodes` | `TreeNode[]` | required | Required value. |
| `defaultExpandedIds` | `string[]` | optional | Optional configuration value. |
| `expandedIds` | `string[]` | optional | Optional configuration value. |
| `onExpandedChange` | `(expandedIds: string[]) => void` | optional | Optional configuration value. |
| `onSelect` | `(node: TreeNode) => void` | optional | Optional configuration value. |
| `aria-label` | `string` | optional | Optional configuration value. |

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

- Import TreeView from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
