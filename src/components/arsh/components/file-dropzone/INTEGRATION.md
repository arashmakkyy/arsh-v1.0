# File Dropzone

> A drag-and-drop file dropzone with a file queue, size and count limits, and progress feedback.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use File Dropzone when you need a drag-and-drop file dropzone with a file queue, size and count limits, and progress feedback.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid File Dropzone when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/file-dropzone
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { FileDropzone } from "@/components/arsh/components/file-dropzone";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <FileDropzone accept="image/*,.pdf" maxFiles={4} note="Up to 4 files, 10 MB each" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `accept` | `string` | optional | Comma-separated file types the picker and drop target accept, as for `<input accept>`. |
| `multiple` | `boolean` | `true` | Allow selecting more than one file. |
| `maxFiles` | `number` | `5` | Maximum number of files in the list. |
| `maxSize` | `number` | optional | Maximum file size in bytes; larger files fail with a size reason and never upload. |
| `onFilesChange` | `(files: File[]) => void` | optional | Called when the accepted file list changes. |
| `onUpload` | `(file: File, options: { onProgress: (percent: number) => void; signal: AbortSignal }) => Promise<void>` | optional | Uploads each added file. Report progress from 0 to 100, resolve when done, or reject to mark the file as failed. Removing a file aborts its signal. |
| `defaultItems` | `FileDropzoneItem[]` | optional | Rows present at mount, such as files uploaded earlier. |
| `label` | `string` | `"Add files"` | Prompt label inside the drop target. |
| `description` | `string` | `"Drop files here or choose from your device"` | Supporting line under the label. |
| `note` | `string` | optional | Replaces the small line under the description. |
| `dropLabel` | `string` | optional | Label while files hover over the target. |
| `listPlacement` | `"below" \| "inside"` | `"below"` | Render the file list under the drop target or inside its edge. |
| `compactAt` | `number` | optional | Once the list holds this many files, the prompt folds to a slim bar. |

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

- Import FileDropzone from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
