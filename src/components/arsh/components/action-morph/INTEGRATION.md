# Action Morph

> A floating action button that springs into a quick-action menu, slides into an inline composer, and folds back with a check on success.

- Type: Component (actions, forms)
- Access: Pro
- Dependencies: `motion`, `lucide-react`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Quick capture of tasks, notes, reminders, or comments without leaving the page.
- Apps with two or three frequent create actions that deserve a persistent corner button.
- Mobile layouts where a corner button expands into a small inline form instead of a full dialog.

## When not to use

- Longer forms with several fields, validation rules, or file uploads; use a dialog or drawer.
- Menus whose actions run immediately with no input; use a dropdown menu.
- A single async commit on a button already placed in context; use an action button.

## Installation

```bash
npx shadcn@latest add @arsh/action-morph
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout, and that `arsh-motion-tokens` is installed (the CLI resolves it from `registryDependencies`).

## Usage

```tsx
import { CheckSquare, StickyNote } from "lucide-react";
import { ActionMorph } from "@/components/arsh/components/action-morph";

export function QuickCreate() {
  return (
    <div className="fixed end-6 bottom-6">
      <ActionMorph
        label="Create"
        actions={[
          {
            id: "task",
            label: "New task",
            description: "Add to your list",
            icon: <CheckSquare strokeWidth={1.75} />,
            shortcut: "t",
            composer: {
              title: "New task",
              placeholder: "What needs doing?",
              choices: { label: "Due", options: ["Today", "Tomorrow", "Next week"] },
              submitLabel: "Add",
              successLabel: "Task added",
            },
          },
          {
            id: "note",
            label: "New note",
            icon: <StickyNote strokeWidth={1.75} />,
            shortcut: "n",
            composer: {
              title: "New note",
              placeholder: "Write a note",
              multiline: true,
              submitLabel: "Save",
              successLabel: "Note saved",
            },
          },
        ]}
        onSubmit={({ action, text, choice }) => save(action, text, choice)}
      />
    </div>
  );
}
```

`ActionMorph` is a 56px square root and does not position itself. Place it in a `fixed` or `absolute` wrapper at the matching corner (for example `fixed end-6 bottom-6`), or pass positioning utilities such as `fixed end-6 bottom-6` through `className`.

## API reference

### `ActionMorph`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `actions` (required) | `ActionMorphAction[]` | – | Actions: `{ id, label, description?, icon, shortcut?, composer }`. `composer` is `{ title, placeholder, multiline?, choices?, submitLabel, successLabel, emptyHint? }`. |
| `label` | `string` | `"Create"` | Accessible name of the button and the title of the menu. |
| `onSubmit` | `(submission: ActionMorphSubmission) => void \| Promise<unknown>` | – | Receives `{ action, text, choice? }`. Return a promise to hold the sending state; a rejection keeps the composer open with the draft and an error. |
| `corner` | `"end" \| "start"` | `"end"` | Which inline corner the surface grows from. The button stays anchored there and the surface grows away from it. |
| `resetAfter` | `number` | `1600` | Milliseconds the success check stays before the button returns to its plus. |
| `className` | `string` | – | Extra classes on the root, for example to position it fixed. |
| `labels` | `Partial<ActionMorphLabels>` | `DEFAULT_LABELS` | Overrides for built-in UI strings. |

### `ActionMorphSubmission`

`{ action: ActionMorphAction; text: string; choice?: string }` — `text` is trimmed before it reaches `onSubmit`.

### `ActionMorphLabels`

`{ close, back, saving, saveError, emptySingle(label), emptyMultiline(label) }`. Merge partial overrides over `DEFAULT_LABELS`; `emptySingle` and `emptyMultiline` receive `composer.title`.

### CSS variable

Set `--action-morph-max-width` on the component or an ancestor to cap the menu and composer width. It defaults to `calc(100vw - 2rem)`; the menu is `min(16rem, max)` and the composer is `min(20rem, max)`. In a container-query stage, set `--action-morph-max-width: calc(100cqi - 2rem)` on the positioned wrapper.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space | Opens the menu from the button and focuses the first action. |
| ArrowDown / ArrowUp | Moves between menu actions, wrapping at the ends; Home and End jump to the first or last. |
| Letter shortcut | Opens that action's composer while the menu is open. |
| Enter | Submits a one line composer. |
| Mod + Enter | Submits a multiline composer. |
| Arrow keys | Move between choices in the composer's radio group; horizontal arrows follow writing direction. |
| Escape | Goes back from a composer to the menu, or closes the menu and returns focus to the button. |

## Accessibility

- The button has `aria-haspopup="menu"` and `aria-expanded`; after success its accessible label appends the action's `successLabel`.
- The menu is `role="menu"` labelled by its visible title, with `role="menuitem"` buttons, roving `tabIndex`, and `aria-keyshortcuts` for letter shortcuts.
- Composer fields are labelled by the composer title and set `aria-invalid` and `aria-describedby` on an empty or failed submit; the form sets `aria-busy` while sending.
- A polite status region announces the success label, focus moves into each new face, and closing returns focus to the button.
- Leaving faces are marked `inert` so pointer and keyboard users cannot interact with a face that is animating away.
- The choice group uses `role="radiogroup"` with `role="radio"` options and roving focus.

## Motion

- One surface animates width, height, and corner radius on physical springs: growing carries a little bounce, folding settles without overshoot.
- Going deeper slides the new face in from inline-end and pushes the old face toward inline-start; going back reverses; menu rows stagger in and the active highlight glides between actions.
- Submitting folds the composer into the button, which tints to the success token while a check draws itself, then the plus rotates back in.
- Reduced motion jumps the surface size, swaps faces with fades, drops the press scale and error shake, and slows the pending spinner.

## Responsive & RTL

- Menu width is `min(16rem, var(--action-morph-max-width, calc(100vw - 2rem)))`; composer width is `min(20rem, ...)`, so both fit narrow phones.
- Layout uses logical properties throughout (`end-0` / `start-0`, `ps-`, `pe-`, `ms-`, `me-`, `text-start`).
- With `dir="rtl"`, the surface anchors at the inline-start corner for `corner="start"`, the back arrow flips, face slide directions mirror, and choice arrow keys follow writing direction.
- Hover styles are gated behind `@media (hover: hover) and (pointer: fine)`; the button uses `touch-action: manipulation`.

## Notes for AI agents

- Use for the two or three things people create most often on a page, such as a task, note, or reminder.
- Return the real promise from `onSubmit`; on rejection the draft stays and `labels.saveError` shows with a retry-ready field.
- Drafts are kept per action while the component is mounted, so going back and forth does not lose text. A successful submit clears that action's draft.
- Pass semantic icons and optional `shortcut` letters; do not add demo-only props or hardcode positioning into the root beyond `className`.
- Override built-in strings with `labels` rather than editing `labels.ts`, and keep `icon` nodes decorative (the component wraps them with `aria-hidden`).
- For a single async commit use an action button; for longer forms use a dialog or drawer.
