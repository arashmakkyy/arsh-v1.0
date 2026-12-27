# Rich Text Editor

> A light rich text editor on contentEditable. Markdown shortcuts as you type, a floating selection toolbar that morphs into a link field, a slash menu for blocks, its own undo history, and HTML plus Markdown output.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Rich Text Editor when you need a light rich text editor on contentEditable. Markdown shortcuts as you type, a floating selection toolbar that morphs into a link field, a slash menu for blocks, its own undo history, and HTML plus Markdown output.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Rich Text Editor when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/rich-text-editor
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { RichTextEditor } from "@/components/arsh/components/rich-text-editor";

export function Example() {
  return (
    <>
      <div className="overflow-hidden rounded-surface border border-border bg-surface shadow-resting">
        <RichTextEditor
          aria-label="Release notes"
          placeholder="Start writing release notes…"
          defaultMarkdown={"# Release notes\n\n- Added 124 components\n- Migrated 22 blocks\n\nWrite **bold**, _italic_, and links with the toolbar."}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | optional | Controlled HTML. The editor only rewrites its content when this differs from what it last emitted. |
| `defaultValue` | `string` | optional | Optional configuration value. |
| `defaultMarkdown` | `string` | optional | Initial content as Markdown, used when no HTML value is given. |
| `onChange` | `(value: RichTextValue) => void` | optional | Optional configuration value. |
| `onHistoryChange` | `(state: { canUndo: boolean; canRedo: boolean }) => void` | optional | Reports whether undo and redo are available, for your own toolbar. |
| `placeholder` | `string` | optional | Optional configuration value. |
| `blockHint` | `string` | optional | The hint on an empty line while typing. |
| `readOnly` | `boolean` | optional | Optional configuration value. |
| `autoFocus` | `boolean` | optional | Optional configuration value. |
| `aria-label` | `string` | optional | Optional configuration value. |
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

- Import RichTextEditor from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
