# Dock

A floating tool dock with a gliding label, a springy selection, and trays that grow out of it.

## When to use

- A floating tool or mode switcher, such as the tools of a canvas or whiteboard editor.
- Toolbars where related tools share one slot and open a tray, like shape variants.
- Tool sets people may reorder by drag or Alt with the arrow keys.

## When not to use

- Use segmented-control for two to four inline options.
- Use action-button for one-off actions that do not stay selected.
- Use liquid-tab-bar for switching between app sections rather than tools.

## Installation

```bash
npx shadcn@latest add @arsh/dock
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed as a registry dependency), plus the `motion` package.

## Usage

```tsx
import { Dock, type DockItem } from "@/components/arsh/components/dock";
import { Hand, MousePointer2, Pencil, Square, Circle } from "lucide-react";

export function CanvasTools() {
  const [tool, setTool] = useState("select");
  const [items, setItems] = useState<DockItem[]>([
    { id: "select", label: "Select", icon: <MousePointer2 size={20} />, shortcut: "V" },
    { id: "hand", label: "Hand", icon: <Hand size={20} />, shortcut: "H" },
    { id: "shapes", label: "Shapes", icon: <Square size={20} />, items: [
      { id: "rect", label: "Rectangle", icon: <Square size={20} />, shortcut: "R" },
      { id: "ellipse", label: "Ellipse", icon: <Circle size={20} />, shortcut: "O" },
    ] },
    { id: "pen", label: "Pen", icon: <Pencil size={20} />, shortcut: "P" },
  ]);
  return <Dock items={items} value={tool} onValueChange={setTool} onItemsChange={setItems} />;
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` (required) | `DockItem[]` | – | Items in order. `shortcut` is a display-only key hint, `badge` a rolling count that leaves at 0, and `items` turns the entry into a group with a tray. |
| `value` | `string \| null` | `null` | Id of the selected item or group member. |
| `onValueChange` | `(id: string) => void` | – | Called when an item or group member is chosen. |
| `onItemsChange` | `(items: DockItem[], change: { type: "move"; id: string; index: number }) => void` | – | Enables drag to reorder and Alt with the arrow keys. Receives the next list and what moved. |
| `label` | `string` | `"Tools"` | Accessible name of the toolbar. |
| `className` | `string` | – | Extra class on the root. |

`DockItem` is `{ id: string; label: string; icon: ReactNode; shortcut?: string; badge?: number; items?: DockItem[] }`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| ArrowLeft / ArrowRight | Moves focus along the dock, wrapping; in an open tray, moves between members. |
| Home / End | Focuses the first or last item. |
| Enter / Space | Chooses an item. On a group, selects the member it shows and opens or closes its tray. In a tray, chooses the member, closes the tray, and returns focus to the group. |
| ArrowUp | On a group, opens its tray and focuses the chosen member. |
| ArrowDown | In a tray, closes it and returns focus to the group. |
| Tab | In a tray, closes it and moves on. |
| Alt + ArrowLeft / ArrowRight | Moves the focused item when `onItemsChange` is set. |
| Escape | Closes the open tray and returns focus to its group. |

## Accessibility

- Items sit in a horizontal toolbar with a roving tabindex; plain items use `aria-pressed` for selection.
- Groups use `aria-haspopup`, `aria-expanded`, and `aria-controls` pointing at the tray, which is a labelled group that stays inert while closed.
- Accessible names include the shortcut hint and badge count, such as "Pen, P". A group reads as its label and shown member, such as "Shapes: Ellipse, O", plus "selected" when it holds the value.
- The floating label is `aria-hidden`. It shows on mouse hover and on keyboard focus, not on touch.
- A pointer down outside the dock closes an open tray.

## Motion

- The label glides between items after a short first hover delay and stays warm so the next one follows at once; the accent tint springs between items with a shared layoutId whose corner radius is corrected, so it never distorts.
- A group's glyph crossfades with a short blur when its member changes; a press dips the item on a quick spring and releases with a little overshoot.
- Opening a group grows a tab of the same material out of the dock surface with members staggering in; dragged items lift and neighbours reflow on a layout spring.
- Reduced motion makes the label, tray, and selection jump and keeps short fades.

## Responsive & RTL

- The dock sizes to its items at a fixed 40px slot and caps at max-width 100%; it does not shrink items, so keep the count small on phones.
- The tray and label rise above the dock on purpose, so leave room over it in the layout.
- Labels only appear for mouse hover and keyboard focus; touch shows no label, so pick icons that read on their own.
- Item slots use `touch-action: pan-y`, so a vertical swipe over the dock still scrolls the page while sideways drags reorder when `onItemsChange` is set.
- In RTL the dock mirrors: slot order, tray, label glide, badge, caret, and arrow-key roving all follow the inline direction.

## Notes for AI agents

- Choose it for a floating tool or mode switcher, such as the tools of a canvas editor. Use segmented-control for two to four inline options and action-button for one-off toolbar actions.
- Control `value` and handle shortcut keys on the page; the dock only displays them. Use `items` on an entry to group related tools under one slot.
- Pass `onItemsChange` only if people may reorder the dock.
- Icons render at 20px; pass `size={20}` to Lucide icons so slots stay optically even.
