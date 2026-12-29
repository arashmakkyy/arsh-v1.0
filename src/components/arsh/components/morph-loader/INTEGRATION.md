# Morph loader

Tiny loaders that morph between shapes and fold into a check or a cross when done.

## When to use

- Inline progress inside a button, row, or field where the result should appear in the same spot.
- Short operations that end in a clear success or failure, such as save, publish, or upload.
- Any spinner where a tiny, crisp, brand-consistent mark matters.

## When not to use

- Use progress when the percentage is known.
- Use skeleton when content is loading into a layout.
- Use action-button when the whole button should morph its label too.

## Installation

```bash
npx shadcn@latest add @arsh/morph-loader
```

Requires the Arsh foundation tokens (`--success`, `--danger`) and the `motion` package.

## Usage

```tsx
import { MorphLoader } from "@/components/arsh/components/morph-loader";

export function PublishStatus({
  state,
}: {
  state: "loading" | "success" | "error";
}) {
  return (
    <MorphLoader
      variant="ring"
      status={state}
      size={20}
      successLabel="Published"
      errorLabel="Publish failed"
    />
  );
}
```

## API reference

### MorphLoader

A tiny loader drawn from four strokes that morph between dots, bars, ring, and square shapes, then into a check or a cross when status changes.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"dots" \| "bars" \| "ring" \| "square"` | `"dots"` | Loading shape. Changing it while loading morphs the strokes into the new shape. |
| `status` | `"loading" \| "success" \| "error"` | `"loading"` | success folds the strokes into a check, error into a cross, loading gathers them back. |
| `size` | `number` | `24` | Rendered size in px. The drawing uses a 24 unit grid. |
| `strokeWidth` | `number` | `2.5` | Stroke thickness in grid units for ring, square, check, and cross. |
| `tone` | `boolean` | `true` | Colors the check with --success and the cross with --danger. Off keeps currentColor. |
| `label` | `string` | `"Loading"` | Announced while loading. |
| `successLabel` | `string` | `"Done"` | Announced on success. |
| `errorLabel` | `string` | `"Failed"` | Announced on error. |
| `decorative` | `boolean` | `false` | Drops the status role and text, for loaders inside a control that announces its own state. |
| `className` | `string` | – | Extra class on the root. |
| `style` | `CSSProperties` | – | Inline styles on the root. |

## Keyboard interactions

The loader itself is not focusable and takes no keyboard input. When it sits inside a button, the button keeps its normal keyboard behavior; set `decorative` there so the state is announced once by the control.

## Accessibility

- The root is role="status" with visually hidden text that changes to label, successLabel, or errorLabel.
- The drawing is aria-hidden; completion is never shown by color alone because the shape becomes a check or a cross.
- Set decorative inside buttons that already announce progress, so the state is not read twice.

## Motion

- Each stroke is a pair of endpoints, a bend, a width, and an opacity, each on its own spring, so any shape can morph into any other and interruptions keep velocity.
- Dots bounce in a wave, bars grow in sequence, the ring turns while its arcs breathe, and the square tumbles a quarter turn at a time while its corners open.
- On success or error the loop fades, the drawing turns back to upright, the strokes fold into the mark, and the mark pops once.
- Reduced motion shows a static shape per state and swaps instantly.

## Responsive & RTL

- Vector drawing at any size; 16 to 32px suit inline use and 48px or more suit empty states.
- The footprint is fixed to size, so state changes never shift layout.
- The drawing is direction-neutral and does not mirror in RTL; surrounding layout uses logical properties as usual.

## Notes for AI agents

- Drive it with one prop: set status from your request state. Keep variant fixed per product for consistency.
- It inherits currentColor, so place it inside buttons and text without extra styling.
- At 16px use strokeWidth 3 for weight that matches 1.75px icon strokes.
- Return status to loading to reuse the same loader for the next request; the strokes gather back into the variant.
