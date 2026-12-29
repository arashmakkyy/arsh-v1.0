# Sheet stack

Nested sheets that stack with depth, drag to dismiss, and become stacked dialogs on wide screens.

## When to use

- Mobile settings where each row opens a deeper page and back should feel spatial.
- Nested pickers, such as choosing a workspace and then a project inside it.
- Flows that should be a bottom sheet on phones and a centered dialog on desktop from one declaration.

## When not to use

- Use dialog for a single confirmation or form with no nested steps.
- Use bottom-sheet for one sheet with snap points.
- Use multi-step-form when steps are sequential rather than drill-down.

## Installation

```bash
npx shadcn@latest add @arsh/sheet-stack
```

Installs the item files plus the shared `arsh-motion-tokens` registry dependency. The Arsh foundation tokens (`foundation.css`) must already be present in the host app.

## Usage

```tsx
import { Sheet, SheetStack, SheetTrigger, useSheetStack } from "@/components/arsh/components/sheet-stack";

function SaveButton() {
  const { pop } = useSheetStack();
  return (
    <button type="button" onClick={pop}>
      Save
    </button>
  );
}

export function Settings() {
  return (
    <SheetStack>
      <SheetTrigger sheet="settings">Settings</SheetTrigger>

      <Sheet id="settings" title="Settings">
        <SheetTrigger sheet="notifications">Notifications</SheetTrigger>
      </Sheet>

      <Sheet id="notifications" title="Notifications" footer={<SaveButton />}>
        <label>
          <input type="checkbox" defaultChecked /> Email me about mentions
        </label>
      </Sheet>
    </SheetStack>
  );
}
```

Declare every `Sheet` once inside one `SheetStack`. Open levels with `SheetTrigger` or `useSheetStack().push(id)`; pushing an id that is already open pops back to it. Add `data-sheet-no-drag` to content that handles its own vertical drags, such as sliders or maps.

For a preview card or embedded surface, wrap the stack in a positioned ancestor and pass `contained` so the layer fills that ancestor instead of the viewport:

```tsx
<div className="relative h-[480px] overflow-hidden rounded-[24px]">
  <SheetStack contained mode="auto">
    {/* page content, triggers, and Sheet declarations */}
  </SheetStack>
</div>
```

## API reference

### SheetStack

Holds the stack of open sheets and renders the layer they appear in.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` (required) | `ReactNode` | – | Page content, triggers, and Sheet declarations. |
| `stack` | `string[]` | – | Controlled ids of open sheets, bottom first. Leave undefined for uncontrolled use. |
| `defaultStack` | `string[]` | `[]` | Sheets open at first when uncontrolled. |
| `onStackChange` | `(stack: string[]) => void` | – | Called when sheets are pushed or popped. |
| `mode` | `"auto" \| "sheet" \| "dialog"` | `"auto"` | `auto` picks bottom sheets below `breakpoint` and centered dialogs above it. |
| `breakpoint` | `number` | `640` | Width in px of the viewport, or the container when contained, where `auto` switches to dialogs. |
| `contained` | `boolean` | `false` | Fill the nearest positioned ancestor instead of the viewport. |
| `labels` | `Partial<{ close: string; closeAll: string }>` | – | Accessible names for the close button (single sheet vs. stacked). |

### Sheet

One level of the stack. Renders nothing until its id is pushed.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` (required) | `string` | – | Id used by `push`, `popTo`, `SheetTrigger`, and the stack array. |
| `title` (required) | `string` | – | Heading and accessible name. |
| `description` | `string` | – | A line under the title, wired as the dialog description. |
| `children` (required) | `ReactNode` | – | Scrolling body content. |
| `footer` | `ReactNode` | – | A row pinned under the scrolling body, such as the primary action. |
| `backLabel` | `string` | – | Label for the back button of a sheet opened from this one. Defaults to `title`. |
| `dismissible` | `boolean` | `true` | Allow drag and fling to dismiss. |
| `className` | `string` | – | Class on the panel. |
| `ref` | `Ref<HTMLDivElement>` | – | The panel element. |

### SheetTrigger

A button that opens a sheet on top of the stack. Takes every button attribute; call `preventDefault` in `onClick` to skip the push.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sheet` (required) | `string` | – | Id of the sheet to push. |
| `ref` | `Ref<HTMLButtonElement>` | – | The button element. |
| `...props` | `ButtonHTMLAttributes<HTMLButtonElement>` | – | Forwarded to the button. |

### useSheetStack

Returns `{ stack, push, pop, popTo, close }` for buttons inside or beside the sheets. Throws outside `SheetStack`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Escape | Closes the top sheet only. |
| Tab / Shift+Tab | Cycles focus inside the top sheet. |
| Enter / Space | Runs back, close, and trigger buttons. |

## Accessibility

- Each panel is a dialog labelled by its title and described by `description`; only the top one is `aria-modal`, lower ones are inert.
- Opening moves focus into the new sheet; popping returns focus to the element that opened it.
- The back button names the sheet it returns to; the close button reads "Close all" when more than one sheet is open.
- Page scroll is locked while any sheet is open, unless `contained`.

## Motion

- A new sheet rises from the bottom edge (or eases in as a dialog) while the one below scales back 5%, dims, and peeks above it.
- The top sheet follows a vertical drag with rubber banding upward; the sheets below ease back up as it goes, and a fling past 35% of the panel height or 450px/s pops it.
- Height changes spring as content changes, and springs keep velocity when interrupted.
- Reduced motion removes the depth scale, lift, and drag physics; sheets fade in and out.

## Responsive & RTL

- `mode="auto"` measures the layer with a `ResizeObserver`: under `breakpoint` (640px) sheets rise from the bottom at up to 560px wide; at or above it they are centered 440px dialogs.
- Each level loses room for the peek (10px per level for sheets, 14px for dialogs), and bodies scroll inside past that height.
- Drag to dismiss works with any pointer; a drag starting in a scrolled body scrolls instead of dragging.
- Layout uses logical properties throughout, so `dir="rtl"` mirrors the back button, header, and footer; Latin titles and labels are bidi-isolated.

## Notes for AI agents

- Use for short drill-down flows (settings, filters, account steps) where each level should keep its parent in view.
- Declare every `Sheet` once inside the `SheetStack`; never render panel content conditionally on the stack yourself.
- The stack is meant for a handful of levels, not dozens; each open sheet carries a `ResizeObserver`.
- For a single sheet with no nesting, use bottom-sheet or drawer instead.
