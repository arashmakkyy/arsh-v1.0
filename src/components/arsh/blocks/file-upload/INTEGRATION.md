# File Upload

> A file-upload block with drag-and-drop, an upload queue, per-file progress, size validation, and cancel or retry handling.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use File Upload when you need a file-upload block with drag-and-drop, an upload queue, per-file progress, size validation, and cancel or retry handling.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid File Upload when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/file-upload
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { FileUpload } from "@/components/arsh/blocks/file-upload";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function Example() {
  return (
    <div className="flex h-full w-full items-start justify-center bg-background p-6">
      <div className="w-full max-w-xl">
        <FileUpload
          accept="image/*,.pdf,.zip"
          maxSize={10 * 1024 * 1024}
          label="Upload project files"
          description="Drop images, PDFs, or archives here, or browse from your device."
          onUpload={async (_file, { onProgress }) => {
            for (const percent of [20, 45, 70, 100]) {
              await wait(140);
              onProgress(percent);
            }
          }}
        />
      </div>
    </div>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `accept` | `string` | optional | Optional configuration value. |
| `disabled` | `boolean` | optional | Optional configuration value. |
| `label` | `string` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `multiple` | `boolean` | optional | Optional configuration value. |
| `maxSize` | `number` | optional | Optional configuration value. |
| `value` | `FileUploadItem[]` | optional | Optional configuration value. |
| `onChange` | `(files: FileUploadItem[]) => void` | optional | Optional configuration value. |
| `onUpload` | `(file: File, options: { onProgress: (percent: number) => void; signal: AbortSignal }) => Promise<void>` | optional | Uploads each accepted file. Report progress from 0 to 100, resolve when done, or reject to mark the file as failed. Removing a file aborts its signal. |
| `className` | `string` | optional | Optional configuration value. |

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

- Import FileUpload from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
