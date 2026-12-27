# Resizable Panels

> A resizable panel group with draggable dividers, collapsible panes, and persisted sizes.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Resizable Panels when you need a resizable panel group with draggable dividers, collapsible panes, and persisted sizes.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Resizable Panels when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/resizable-panels
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ResizablePanels, ResizablePanel } from "@/components/arsh/components/resizable-panels";

export function Example() {
  return (
    <>
      <div className="h-[360px] overflow-hidden rounded-surface border border-border shadow-resting">
        <ResizablePanels label="Workspace layout">
          <ResizablePanel id="sidebar" label="Sidebar" defaultSize={24} minSize={160} collapsible>
            <div className="h-full border-e border-border bg-surface-muted p-4 text-sm text-secondary">
              <p className="font-medium text-foreground">Workspace</p>
              <ul className="mt-3 grid gap-1.5">
                <li>Overview</li>
                <li>Components</li>
                <li>Blocks</li>
              </ul>
            </div>
          </ResizablePanel>
          <ResizablePanel id="canvas" label="Canvas" defaultSize={52} minSize={240}>
            <div className="grid h-full place-items-center bg-surface p-6 text-center text-sm text-secondary">
              Drag the dividers to resize the panes.
            </div>
          </ResizablePanel>
          <ResizablePanel id="inspector" label="Inspector" defaultSize={24} minSize={160}>
            <div className="h-full border-s border-border bg-surface-muted p-4 text-sm text-secondary">
              <p className="font-medium text-foreground">Inspector</p>
              <p className="mt-2">Spacing, radius, and motion tokens.</p>
            </div>
          </ResizablePanel>
        </ResizablePanels>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | required | Stable id, also used by the dividers' `aria-controls`. |
| `label` | `string` | required | Names the pane for its divider, for example "Folders". |
| `defaultSize` | `number` | required | Starting share of the group. Shares are relative, so they need not add up to 100. |
| `minSize` | `number` | optional | Width in px where the pane starts to resist. Its content never reflows below it; it clips and fades instead. |
| `maxSize` | `number` | optional | Optional configuration value. |
| `collapsible` | `boolean` | optional | Dragging well past the minimum, or flicking toward the edge, snaps the pane closed. Its divider then shows a restore tab. |
| `defaultCollapsed` | `boolean` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `children` | `ReactNode` | optional | Optional configuration value. |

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

- Import ResizablePanels from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
