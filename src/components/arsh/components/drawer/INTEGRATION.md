# Drawer

> A slide-over drawer built on Radix with animated open and close transitions and configurable side placement.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-dialog`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Drawer when you need a slide-over drawer built on Radix with animated open and close transitions and configurable side placement.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Drawer when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/drawer
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Drawer, DrawerTrigger, DrawerContent } from "@/components/arsh/components/drawer";

export function Example() {
  return (
    <>
      <div className="flex justify-center">
        <Drawer>
          <DrawerTrigger asChild>
            <button type="button" className="rounded-control border border-border bg-surface-raised px-4 py-2 text-sm font-medium text-foreground shadow-resting">
              Open drawer
            </button>
          </DrawerTrigger>
          <DrawerContent title="Filters" description="Narrow results by status and owner." side="right">
            <div className="grid gap-4 text-sm text-secondary">
              <p>Choose filters for the current view. Changes apply immediately.</p>
              <div className="grid gap-2">
                {["Active", "Paused", "Draft"].map((label) => (
                  <label key={label} className="flex items-center gap-2 rounded-control border border-border bg-surface px-3 py-2 text-foreground">
                    <input type="checkbox" defaultChecked={label === "Active"} className="size-4 accent-accent" />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </DrawerContent>
        </Drawer>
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
| `children` | `ReactNode` | required | Required value. |
| `side` | `"left" \| "right" \| "top" \| "bottom"` | optional | Optional configuration value. |
| `container` | `HTMLElement \| null` | optional | Renders the drawer inside this element instead of the page body, anchored to its edges. The element needs position: relative and overflow: hidden. |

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

- Import Drawer from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
