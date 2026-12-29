# Glass Menu

A glass action menu whose trigger morphs into the panel, with a highlight pill that glides between rows, one in-place submenu, and full keyboard support.

## When to use

- Actions for a photo, file, or card shown over an image or a colorful canvas.
- A title menu in an editor or viewer, where the title itself opens the actions.

## When not to use

- Plain settings pages with no imagery behind the menu. Use dropdown-menu on a neutral surface.
- Navigation between pages. Use morph-nav or tabs.
- Deep hierarchies. Use a command palette or a dedicated screen.

## Installation

```bash
npx shadcn@latest add @arsh/glass-menu
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed automatically as a registry dependency), plus `motion` and `lucide-react`.

## Usage

```tsx
import { Copy, FolderInput, Trash2 } from "lucide-react";
import { GlassMenu } from "@/components/arsh/components/glass-menu";

export function PhotoActions() {
  return (
    <GlassMenu
      label="Photo actions"
      onSelect={(id) => console.log(id)}
      groups={[
        {
          id: "edit",
          items: [
            { id: "duplicate", label: "Duplicate", icon: <Copy size={16} />, shortcut: "⌘D" },
            {
              id: "move",
              label: "Move to",
              icon: <FolderInput size={16} />,
              items: [
                { id: "lisbon", label: "Lisbon trip" },
                { id: "archive", label: "Archive" },
              ],
            },
          ],
        },
        {
          id: "danger",
          items: [{ id: "delete", label: "Delete", icon: <Trash2 size={16} />, danger: true }],
        },
      ]}
    >
      Pool house
    </GlassMenu>
  );
}
```

## API reference

### GlassMenu

A glass action menu. The trigger morphs into the panel on a spring, a glass pill slides between rows, one submenu slides in place, and the panel morphs back into the trigger on close.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `groups` (required) | `GlassMenuGroup[]` | – | Rows in groups: `{ id, label?, items }`. Groups are separated by a hairline; `label` adds a quiet heading. |
| `children` (required) | `ReactNode` | – | Trigger content, usually a short label and a chevron or an icon. |
| `label` | `string` | `"Actions"` | Accessible name of the menu. |
| `triggerLabel` | `string` | – | Accessible name of the trigger when it only shows an icon. |
| `open` | `boolean` | – | Controlled open state. |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the menu opens or closes. |
| `onSelect` | `(id: string, item: GlassMenuItem) => void` | – | Called with the chosen row. Rows with `items` open their submenu instead. |
| `align` | `"start" \| "end"` | `"start"` | Which edge of the trigger the panel grows from. |
| `width` | `number` | `256` | Panel width in px, capped to the viewport. |
| `className` | `string` | – | Extra class on the root. |
| `style` | `CSSProperties` | – | Inline styles on the root. |

### GlassMenuItem

One row.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` (required) | `string` | – | Stable id passed to `onSelect`. |
| `label` (required) | `string` | – | Row text. Also used for typeahead. |
| `icon` | `ReactNode` | – | A 16px icon. It takes the accent color while the row is highlighted. |
| `shortcut` | `string` | – | Shortcut hint at the inline end, such as "⌘D". Display only. |
| `checked` | `boolean` | – | Makes the row a checkbox item with an accent check. Leave undefined for plain actions. |
| `danger` | `boolean` | – | Uses the danger color for destructive actions. |
| `disabled` | `boolean` | – | Skipped by the keyboard and ignores clicks. |
| `items` | `GlassMenuItem[]` | – | Nested rows. The submenu slides in place with a back row, one level deep. |
| `keepOpen` | `boolean` | – | Keeps the menu open after the row is chosen. Handy for checkable rows. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space / ArrowDown | On the trigger, open the menu with the first row highlighted. |
| ArrowUp | On the trigger, open the menu with the last row highlighted. |
| ArrowDown / ArrowUp | Move the highlight, skipping disabled rows and wrapping at the ends. |
| Home / End | Jump to the first or last row. |
| Enter / Space | Choose the highlighted row, or open its submenu. |
| ArrowRight | Open the submenu of the highlighted row (mirrored in RTL). |
| ArrowLeft | In a submenu, go back to the parent row (mirrored in RTL). |
| Escape | Leave the submenu, or close the menu and return focus to the trigger. |
| Tab | Close the menu and return focus to the trigger. |
| Letters | Typeahead: jump to the next row whose label starts with what you type. |

## Accessibility

- The trigger has `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls` pointing at the open menu.
- Rows are `menuitem`, or `menuitemcheckbox` with `aria-checked` when `checked` is set; rows with a submenu carry `aria-haspopup`.
- Focus moves to the highlighted row, so screen readers announce it; with no row highlighted the menu itself holds focus.
- Pressing outside closes the menu without stealing focus from what was pressed.
- Pointer focus draws no ring; keyboard focus shows the shared Arsh focus ring. The highlight pill marks the active row for keyboard and pointer alike.

## Motion

- The trigger's glass and the panel's glass share a layout id, so opening is one spring morph from the trigger's box to the panel's, and closing morphs back.
- Rows fade and sharpen in a beat after the glass starts to grow, so text never shows outside the glass.
- The highlight pill glides between rows on the shared morph spring.
- The submenu slides in the direction of travel while the panel height follows on a spring.
- With reduced motion the panel and submenu appear in place and the pill jumps.

## Responsive behavior

- The panel width is capped to the viewport, and the submenu slides in place instead of flying out to the side.
- Touch opens on tap; rows are 36px tall with a full width hit area.

## Performance

- The open and close morph is a transform on one element; the backdrop blur is the main paint cost, on a single layer.
- The menu mounts only while open.

## Notes for AI agents

- Use for a compact action menu on media, cards, or toolbars that sit over imagery, where the glass reads against the content behind it.
- Put the most common actions first, keep shortcuts accurate, and put destructive rows in their own last group with `danger`.
- Only one submenu level is supported, by design; it slides in place so it works at 320px.
- For checkable rows, pass `checked` from your state and `keepOpen` so people can toggle without reopening.

## Theming

The glass surface, hairlines, highlight pill, and danger rows are derived from the Arsh foundation tokens (`--surface`, `--foreground`, `--accent`, `--danger`), so the menu follows light/dark themes and accent presets; the accent is lifted in dark mode so highlighted icons and checks stay legible over imagery. Layout uses logical properties throughout, so the panel, pill, shortcuts, and submenu chevrons mirror in RTL.
