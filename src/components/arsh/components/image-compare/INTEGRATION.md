# Image Compare

> A before and after image comparison slider with a draggable handle and keyboard control.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Image Compare when you need a before and after image comparison slider with a draggable handle and keyboard control.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Image Compare when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/image-compare
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ImageCompare } from "@/components/arsh/components/image-compare";

export function Example() {
  return (
    <>
      <div className="overflow-hidden rounded-surface border border-border shadow-resting">
        <ImageCompare
          label="Compare revisions"
          defaultPosition={45}
          aspectRatio="16 / 9"
          labels={["Before", "After"]}
          before={<div className="grid h-full w-full place-items-center bg-surface-muted text-sm font-medium text-secondary">Before</div>}
          after={<div className="grid h-full w-full place-items-center bg-accent/15 text-sm font-medium text-accent">After</div>}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `before` | `ReactNode` | required | The original, shown on the left (or top). Pass an image with its own alt text; it is sized to cover the frame. |
| `after` | `ReactNode` | required | The result, shown on the right (or bottom). |
| `position` | `number` | optional | Where the divider sits, in percent from the left (or top). |
| `defaultPosition` | `number` | optional | Optional configuration value. |
| `onPositionChange` | `(position: number) => void` | optional | Optional configuration value. |
| `orientation` | `"horizontal" \| "vertical"` | optional | Vertical stacks the images top and bottom. Changing it swings the divider a quarter turn instead of swapping layouts. |
| `labels` | `[string, string] \| false` | optional | Captions over each side. They fade as the divider reaches them. Pass false to hide them. |
| `label` | `string` | optional | Accessible name of the divider. |
| `aspectRatio` | `string` | optional | Frame proportions, as a CSS aspect-ratio. |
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

- Import ImageCompare from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
