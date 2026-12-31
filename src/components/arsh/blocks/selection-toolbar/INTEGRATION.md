# Selection Toolbar

A floating bulk-action bar that appears while items are selected, showing a rolling count, bulk actions, and a clear button.

## When to use

- Bulk actions for checkbox-selectable tables or grids.
- Floating bars that appear only while items are selected.

## When not to use

- Per-row actions; use a dropdown menu instead.
- Always-visible toolbars; this bar unmounts at a count of 0.

## Installation

```bash
npx shadcn@latest add @arsh/selection-toolbar
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed as a registry dependency).

## Usage

```tsx
import { SelectionToolbar } from "@/components/arsh/blocks/selection-toolbar";

export function ProjectsBar({ selected, clear }: { selected: string[]; clear: () => void }) {
  return (
    <SelectionToolbar
      count={selected.length}
      noun="project"
      onClear={clear}
      actions={[
        { label: "Archive", onClick: () => archive(selected) },
        { label: "Delete", onClick: () => remove(selected), destructive: true },
      ]}
    />
  );
}
```

Position it yourself, for example fixed at the bottom center of the selectable list. Confirm destructive actions before applying them.

## API reference

### SelectionToolbar

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `count` (required) | `number` | – | Number of selected items. The bar mounts above 0 and leaves at 0. |
| `actions` (required) | `SelectionAction[]` | – | Bulk actions rendered as buttons after the count. |
| `onClear` (required) | `() => void` | – | Called by the clear button. Reset your selection here. |
| `noun` | `string` | `"item"` | Singular noun; an s is added when count is not 1. |
| `labels` | `Partial<SelectionToolbarLabels>` | – | Override `toolbarLabel`, `selected`, and `clearSelection` strings. |
| `className` | `string` | – | Extra classes on the outer container. |

### SelectionAction

`{ label: string; icon?: ReactNode; onClick: () => void; destructive?: boolean }`. `label` is also the React key, so keep labels unique.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the actions and the clear button. |
| Enter / Space | Activates the focused button. |

## Accessibility

- The bar is `role="toolbar"` labelled "Selection actions" (overridable via `labels.toolbarLabel`).
- A visually hidden `aria-live="polite"` line announces the count, such as "3 projects selected"; the animated count is `aria-hidden`.
- The clear button has `aria-label="Clear selection"`.
- The bar unmounts at count 0, so move focus back to the list yourself if it was inside the bar.

## Motion

- The bar rises and scales in on a spring and sinks back faster when the selection clears.
- Digits roll in the direction of the change, the plural s fades in place, and the plural width is reserved so actions do not jump.
- Reduced motion uses plain fades.

## Responsive & RTL

- Below a 520px viewport width the bar goes full width: count and clear share the first row, actions wrap onto a second row under a divider and stretch evenly.
- Logical properties throughout, so the bar mirrors cleanly under `dir="rtl"`; the rolling digits stay LTR.
- Works in light and dark themes (`.dark` or `[data-theme="dark"]`) and with every `data-accent` preset.

## Notes for AI agents

- Use with checkbox-selectable tables and grids for bulk actions; keep the count accurate and confirm destructive actions first.
- Position it yourself (for example fixed at the bottom center); import it by name: `import { SelectionToolbar } from "@/components/arsh/blocks/selection-toolbar"`.
- Pass icons as React nodes (for example Lucide icons at 16px); they are sized to 16px inside the action buttons.
