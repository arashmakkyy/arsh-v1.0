# Undo Toast

Archive or delete rows with a second chance: the gap closes, a countdown toast merges repeat actions, and Undo or Cmd/Ctrl+Z puts every row back exactly where it was.

## When to use

- An inbox, notification list, task list or file list where archiving or deleting should be one click with a way back.
- Bulk triage, where people remove several items quickly and one toast should summarise them all.
- Anywhere a confirmation dialog would slow down a routine, reversible action.

## When not to use

- Irreversible destruction such as deleting a project or revoking keys; use confirm-popover so the consequence is stated first.
- General app notifications that are not tied to removing list items; use toast-stack.
- Lists of hundreds of visible rows animating at once; virtualise the list and remove through the ref handle instead.

## Installation

```bash
npx shadcn@latest add @arsh/undo-toast
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed automatically as a registry dependency), plus `motion` and `lucide-react`.

## Usage

```tsx
import { Archive, Trash2 } from "lucide-react";
import { UndoToast, UndoToastRow, UndoToastRowAction } from "@/components/arsh/components/undo-toast";

export function Inbox({ threads, setThreads }: { threads: Thread[]; setThreads: (t: Thread[]) => void }) {
  return (
    <UndoToast
      label="Conversations"
      items={threads}
      onItemsChange={setThreads}
      getKey={(thread) => thread.id}
      noun={["conversation", "conversations"]}
      onCommit={(entries) => api.apply(entries.map((e) => ({ id: e.key, action: e.kind })))}
      style={{ paddingBottom: 76 }}
      renderItem={(thread, { remove }) => (
        <UndoToastRow
          label={`${thread.from}, ${thread.subject}`}
          title={thread.from}
          description={thread.subject}
          meta={thread.time}
          shortcuts={{ e: () => remove("archive"), Backspace: () => remove("delete") }}
          actions={<>
            <UndoToastRowAction label="Archive" icon={<Archive size={16} />} onClick={() => remove("archive")} />
            <UndoToastRowAction label="Delete" icon={<Trash2 size={16} />} onClick={() => remove("delete")} />
          </>}
        />
      )}
    />
  );
}
```

## API reference

### UndoToast

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `getKey` (required) | `(item: T) => string` | – | Stable key per item; removed and restored rows keep identity. |
| `renderItem` (required) | `(item: T, ctx: UndoRowContext) => ReactNode` | – | Renders one row. `ctx.remove(kind)` removes it, `ctx.removed` is true while folded, `ctx.restoredAt` changes on restore. |
| `label` (required) | `string` | – | Accessible name of the list. |
| `items` | `readonly T[]` | – | Controlled items. Removed rows stay in the array, folded, until commit; then `onItemsChange` receives the list without them. |
| `defaultItems` | `readonly T[]` | – | Starting items when uncontrolled. |
| `onItemsChange` | `(items: T[]) => void` | – | Called with the new list on commit, never while undo is still possible. |
| `actions` | `Record<string, UndoAction>` | archive and delete | Removal kinds. Each has `label`, `done` past tense and optional `icon`. First key is the default kind. |
| `noun` | `readonly [string, string]` | `["item", "items"]` | Singular/plural nouns: "Conversation archived", "3 conversations archived". Mixed batches read "2 archived, 1 deleted". |
| `duration` | `number` | `6000` | Undo window in ms. Refills on each removal; pauses on hover, focus or hidden tab. |
| `onRemove` | `(entries: UndoEntry<T>[]) => void` | – | Called immediately on removal, for optimistic updates. |
| `onUndo` | `(entries) => void \| Promise<unknown>` | – | Called on undo. A promise shows Restoring; rejection keeps rows removed and restarts the countdown. |
| `onCommit` | `(entries) => void \| Promise<unknown>` | – | Called when the window closes. Rejection reopens rows and shows an error toast. |
| `undoShortcut` | `boolean` | `true` | Cmd+Z / Ctrl+Z undoes the batch, except inside text fields. |
| `pauseOnHover` | `boolean` | `true` | Hovering or focusing the toast pauses the countdown. |
| `empty` | `ReactNode` | – | Shown, fading up, once every row is gone. |
| `toastPlacement` | `"container" \| "viewport"` | `"container"` | Container floats over the component bottom; viewport fixes to the window bottom. |
| `labels` | `Partial<UndoToastLabels>` | English | Override Undo / Restoring / restored / error copy. |
| `ref` | `Ref<UndoToastHandle>` | – | `remove(key, kind)`, `undo()` and `commit()`. |
| `className` / `style` | `string` / `CSSProperties` | – | Root element class and inline styles. |

### UndoToastRow

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` (required) | `ReactNode` | – | First line, truncated. |
| `leading` | `ReactNode` | – | Media before the text, such as an avatar. |
| `description` | `ReactNode` | – | Second line, truncated. |
| `meta` | `ReactNode` | – | End-aligned metadata; fades out while actions show, without reflowing. |
| `actions` | `ReactNode` | – | Row buttons, usually `UndoToastRowAction`. Shown on hover/focus, always on touch. |
| `shortcuts` | `Record<string, () => void>` | – | Single-key shortcuts on the focused row. |
| `label` | `string` | – | Accessible name of the row. |
| `unread` | `boolean` | – | Medium-weight title. |
| `className` | `string` | – | Class on the row. |

### UndoToastRowAction

| Prop | Type | Description |
| --- | --- | --- |
| `label` (required) | `string` | Accessible name and tooltip. |
| `icon` (required) | `ReactNode` | A 16px lucide icon. |
| `onClick` (required) | `() => void` | Usually `ctx.remove(kind)`; does not bubble. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through rows, their actions and the Undo button. |
| E / Backspace / Delete | With row shortcuts, archive or delete the focused row; focus moves to the same control on the next row. |
| Cmd+Z / Ctrl+Z | Undoes the pending batch from anywhere except a text field. |
| Enter / Space | On Undo, restores the batch. |
| Escape | With focus in the toast, commits the batch now. |

## Accessibility

- The list is a labelled `ul`. Folded rows are `aria-hidden` and inert, leaving tab order and the accessibility tree until restored.
- Removing a focused row hands focus to the same control on the next row, or Undo when empty. Undoing moves focus to the first restored row.
- A polite live region announces each change: "Conversation archived. Press Command Z or the Undo button to undo", "3 conversations restored", "Couldn't archive conversation".
- The toast is a labelled group; Undo carries `aria-keyshortcuts`. Ring and seconds are decorative and pause on hover/focus.
- State never relies on color: countdown, check or alert icon pairs with a sentence.

## Motion

- Remove: content fades and slips 28px aside with scale and blur in 180ms while height closes on the smooth spring.
- Toast rises 18px from a smaller, blurred state on the morph spring; leaves dropping and fading.
- Merge: message crossfades vertically, ring refills, toast nudges. Seconds roll each whole second.
- Undo: rows reopen top to bottom with a 35ms stagger and a faint accent glow; ring becomes a check.
- Reduced motion: rows open/close at once, toast only fades, digits swap; countdown still drains.

## Responsive & RTL

- Title and description truncate at any width; time and actions share one cell so hover never reflows.
- Touch screens always show row actions and hide the shortcut hint.
- Toast is at most 372px wide with 12px edge clearance, fitting a 320px phone; message truncates before Undo shrinks.
- Logical properties throughout, so `dir="rtl"` mirrors rows, actions and toast.

## Notes for AI agents

- Use instead of a confirmation dialog for reversible removals: archive, delete to trash, mark done.
- Pick one server pattern: deferred (send the batch in `onCommit`) or optimistic (send in `onRemove`, reverse in `onUndo`). Deferred is simpler.
- Keep items controlled when the list lives in your store; removed rows staying in the array is what lets undo restore the exact index.
- Reserve about 76px under the list for container placement, or use `toastPlacement="viewport"`.
- Name the noun naturally: `noun={["file", "files"]}`. Give custom kinds a label and past tense.
- Custom row markup is fine; call `ctx.remove` from buttons, swipe actions or shortcuts.
