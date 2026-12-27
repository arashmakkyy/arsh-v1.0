# Button Group

> A segmented group of related buttons with optional per-item confirmation and a chevron overflow menu.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-dropdown-menu`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Button Group when you need a segmented group of related buttons with optional per-item confirmation and a chevron overflow menu.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Button Group when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/button-group
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ButtonGroup } from "@/components/arsh/components/button-group";

export function Example() {
  return (
    <>
      <div className="flex justify-center">
        <ButtonGroup
          label="Document actions"
          items={[
            { id: "share", label: "Share", reserve: ["Copied"] },
            { id: "copy", label: "Copy" },
            { id: "export", label: "Export" },
          ]}
          menu={{
            label: "More actions",
            items: [
              { id: "rename", label: "Rename" },
              { id: "duplicate", label: "Duplicate" },
              { id: "delete", label: "Delete", destructive: true },
            ],
          }}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `ButtonGroupItem[]` | required | Required value. |
| `menu` | `ButtonGroupMenu` | optional | Adds a trailing chevron segment that opens these actions in a menu aligned to the group's edge. |
| `label` | `string` | required | Accessible name of the group, such as "Document actions". |
| `variant` | `ButtonGroupVariant` | optional | Optional configuration value. |
| `size` | `ButtonGroupSize` | optional | Optional configuration value. |
| `orientation` | `ButtonGroupOrientation` | optional | Optional configuration value. |
| `collapseLabels` | `boolean` | optional | When the row does not fit its container, segments with an icon drop their label and keep the icon. Horizontal only. |
| `disabled` | `boolean` | optional | Disables every segment and the menu. |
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

- Import ButtonGroup from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
