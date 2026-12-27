# Floating Button Group

> A floating toolbar of compact action buttons with tooltips and shortcuts, styled as a quiet tray.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-tooltip`, `motion`, `tailwind-merge`
- Registry dependencies: `tooltip`, `arsh-motion-tokens`

## When to use

- Use Floating Button Group when you need a floating toolbar of compact action buttons with tooltips and shortcuts, styled as a quiet tray.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Floating Button Group when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/floating-button-group
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Bold, Italic, Link2, Underline } from "lucide-react";
import { FloatingButtonGroup } from "@/components/arsh/components/floating-button-group";

export function Example() {
  return (
    <>
      <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
        <FloatingButtonGroup
          label="Text formatting"
          variant="floating"
          iconOnly
          items={[
            { id: "bold", label: "Bold", icon: <Bold className="size-4" aria-hidden="true" />, shortcut: "mod+b" },
            { id: "italic", label: "Italic", icon: <Italic className="size-4" aria-hidden="true" />, shortcut: "mod+i" },
            { id: "underline", label: "Underline", icon: <Underline className="size-4" aria-hidden="true" />, shortcut: "mod+u" },
            { type: "separator" },
            { id: "link", label: "Link", icon: <Link2 className="size-4" aria-hidden="true" />, shortcut: "mod+k" },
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
| `items` | `readonly FloatingButtonGroupItem[]` | required | Required value. |
| `label` | `string` | required | Accessible name of the toolbar, such as "Board actions". |
| `variant` | `FloatingButtonGroupVariant` | optional | muted sits quietly on a page; floating raises the tray with the floating shadow for overlays such as a selection toolbar. |
| `size` | `FloatingButtonGroupSize` | optional | Optional configuration value. |
| `orientation` | `FloatingButtonGroupOrientation` | optional | Optional configuration value. |
| `iconOnly` | `boolean` | optional | Shows every item as an icon only, with its label in a tooltip. Items with their own iconOnly win. |
| `tooltipSide` | `"top" \| "bottom" \| "left" \| "right"` | optional | Side of the item tooltips. Defaults to top for a row and right for a column. |
| `onAction` | `(id: string) => void` | optional | Called with the item id after the item's own onSelect. |
| `className` | `string` | optional | Optional configuration value. |
| `style` | `CSSProperties` | optional | Optional configuration value. |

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

- Import FloatingButtonGroup from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
