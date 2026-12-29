# Dot matrix loader

Five dot grid loaders that play a pattern while waiting, fill in their own order as progress arrives and resolve into a check or cross drawn in dots.

## When to use

- An upload, export or sync tile that starts without a size and later reports progress.
- A small status mark on a device, job or pipeline card where a spinner would feel generic.
- A loading state that should end in a clear, in-place success or failure.

## When not to use

- Inside a button or next to text at 16 to 24 px: use a morph loader drawn for that size.
- When the step name and elapsed time matter more than the animation: use a status loader.
- For page-level progress across the width of a layout: use a progress bar.

## Installation

```bash
npx shadcn@latest add @arsh/dot-matrix-loader
```

Requires the Arsh foundation tokens (`--accent`, `--success`, `--danger`) and the `motion` package.

## Usage

```tsx
import { DotMatrixLoader } from "@/components/arsh/components/dot-matrix-loader";

export function UploadStatus({ upload }: { upload: Upload }) {
  return (
    <DotMatrixLoader
      variant="bars"
      state={upload.error ? "error" : upload.done ? "success" : "loading"}
      progress={upload.total ? upload.sent / upload.total : undefined}
      label={`Uploading ${upload.name}`}
      successLabel="Upload complete"
      errorLabel="Upload failed"
    />
  );
}
```

## API reference

### DotMatrixLoader

A 5 by 5 grid of dots that plays a pattern while the amount of work is unknown, fills in the pattern's own order as soon as progress arrives and resolves into a check or a cross drawn in dots. Five variants: wave sends a diagonal swell across the grid and fills column by column; ripple sends rings out from the center and fills as a growing disc; orbit runs a comet around the ring and fills clockwise around the perimeter; bars bounce equalizer columns up from the bottom and fill column by column from the bottom; spin rotates a plus sign through the grid and fills the plus first. The earlier names `scan`, `snake`, `rain` and `spiral` are accepted as aliases of wave, orbit, bars and spin. Every change continues from where each dot is: the pattern hands off into the fill, the fill hands off into the glyph and back.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"wave" \| "ripple" \| "orbit" \| "bars" \| "spin"` | `"wave"` | Pattern the dots play while loading, and the order they fill in once progress arrives. Changing it while loading continues from the current dots. |
| `state` | `"loading" \| "success" \| "error"` | `"loading"` | "success" draws a check in dots along its stroke, "error" draws a cross and gives the grid a short damped shake. Setting "loading" again releases the glyph back into the pattern. |
| `progress` | `number` | – | Progress from 0 to 1. Leave undefined while the amount of work is unknown. Filled dots rest a step below full and the leading dot is brightest; unfilled dots keep a faint trace of the pattern so the grid never looks stalled. |
| `size` | `number` | `48` | Rendered width and height in px. Dots scale with it; 32 to 96 reads best. |
| `accent` | `string` | – | Any CSS color for the dots while loading. Defaults to the accent. Success and error use `--success` and `--danger`; override `--dot-matrix-success` and `--dot-matrix-error` to change them. |
| `label` | `string` | `"Loading"` | Accessible name of the progress bar while loading. |
| `successLabel` | `string` | `"Done"` | Announced politely, and the accessible name, when the state becomes success. |
| `errorLabel` | `string` | `"Failed"` | Announced politely, and the accessible name, when the state becomes error. |
| `decorative` | `boolean` | `false` | Hides the loader from assistive technology, for loaders inside a button or a region that already announces its state. |
| `className` | `string` | – | Class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Keyboard interactions

The loader is not focusable and takes no keyboard input; it only reports state. Keep focus and keyboard handling on the surrounding control (for example the upload tile or its cancel button).

## Accessibility

- While loading the drawing is a `role="progressbar"` named by `label`. With `progress` it carries `aria-valuemin`, `aria-valuemax` and a rounded `aria-valuenow`; without it, it is an indeterminate progress bar.
- Once resolved it becomes `role="img"` named by `successLabel` or `errorLabel`, and a polite live region announces the same text once. Nothing is announced while loading, so a page of loaders stays quiet.
- The result never relies on color alone: success and failure are a check and a cross, not just green and red dots.
- `decorative` hides the whole loader and its live region, for use inside a control that has its own label and status. In grids of many loaders set `decorative` on all but one.

## Motion

- One `requestAnimationFrame` loop per loader writes each dot's fill-opacity straight to the SVG. React renders only when props change. Writes are skipped when a value has not changed, and a settled check or cross stops the loop completely.
- Handing off from pattern to progress blends the two on a spring, and displayed progress follows the prop on its own spring, so a jump from 20 to 80 percent sweeps through the fill order instead of snapping.
- The check is drawn along its stroke 45 ms a dot while the other dots fade to rest; changing state mid-transition continues from the current dots.
- The cross lands with a short damped horizontal shake. The dot color crossfades to `--success` or `--danger`.
- The loop pauses offscreen and in background tabs, and resumes where it left off.
- With reduced motion the pattern is frozen in one representative pose and the whole grid breathes its opacity slowly to show work is ongoing. Progress fills and glyphs appear quickly without stagger or shake.

## Responsive & RTL

- The loader is a fixed-size square; it never changes size between states, so surrounding layout never shifts.
- Dots are drawn in a 50-unit viewBox and scale crisply to any size; below 32 px the grid gets dense, so prefer a morph loader there.
- The grid is symmetric and direction-neutral: it renders identically in `dir="rtl"`, and the error shake is a physical nudge that reads the same in both directions.

## Notes for AI agents

- Pick it for a compact, characterful loader in a card, an upload tile, a device or IoT screen, or a retro or technical product surface. For a plain button spinner use a morph loader; for ring-shaped progress use a halo loader.
- Pass `progress` as soon as you know it and keep passing `undefined` until then; the loader hands off without a jump. Set `state` to success or error when the job ends, even if progress never reached 1.
- Match the variant to the job: bars for uploads and audio, ripple and orbit for network activity, spin for processing, wave as a neutral default.
- Do not wrap it in a live region of your own; it already announces its result once.
