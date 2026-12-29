# Cursor trail draw

A whiteboard where ink is smoothed and shaped by pressure, a laser pointer
leaves a fading trail, and rough circles, boxes, triangles and lines snap to
clean shapes on a small spring when the pen lifts.

## When to use

- A design review, planning or teaching tool where people sketch boxes, flows
  and circles quickly and want them tidy.
- A live walkthrough or demo where a presenter points with a laser that cleans
  up after itself.
- A landing page that lets visitors try a sketching feature directly.

## When not to use

- Use signature-pad to capture a signature to sign a document.
- Use annotation-board to pin comments on a screenshot or design.
- Use a full canvas editor when people need selection, text, layers or
  infinite zoom.

## Installation

```bash
npx shadcn@latest add @arsh/cursor-trail-draw
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` in the host app.

## Usage

```tsx
import { CursorTrailDraw } from "@/components/arsh/components/cursor-trail-draw";

export function ReviewBoard() {
  return (
    <CursorTrailDraw
      label="Checkout review"
      intro={false}
      colors={[
        { id: "ink", label: "Ink", value: "var(--foreground)" },
        { id: "accent", label: "Accent", value: "var(--accent)" },
      ]}
      onChange={(items) => saveSketch(items)}
    />
  );
}
```

## API reference

### CursorTrailDraw

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"Whiteboard"` | Heading and accessible name of the board. |
| `colors` | `WhiteboardColor[]` | `Black, Accent, Red` | Ink colors in the toolbar, each with an id, a label and any CSS color. The first one is selected first. |
| `defaultTool` | `"pen" \| "laser"` | `"pen"` | Tool selected first. People switch in the toolbar or with P and L. |
| `defaultSnap` | `boolean` | `true` | Whether rough shapes snap clean. People switch it in the toolbar or with S. |
| `size` | `number` | `4` | Pen size in CSS pixels at half pressure. Strokes thin with speed and taper at both ends. |
| `smoothing` | `number` | `0.5` | How much the ink trails the pointer, from 0 (raw) to 1 (very smooth). |
| `laserFade` | `number` | `700` | How long the laser trail takes to fade, in milliseconds. |
| `intro` | `boolean` | `true` | Plays a short sketch once, the first time the board is in view: a rough circle and box snap clean and get connected, then the laser points at them. Any pointer or key takes over at once. |
| `speed` | `number` | `1` | Multiplies the speed of the snap spring, the laser fade and the intro. |
| `paused` | `boolean` | `false` | Stops all animation. Shapes land at once, the laser shows only its dot, and drawing still works. |
| `accent` | `string` | – | Any CSS color for the accent ink, the laser and the selected tool. Defaults to the theme accent. |
| `hint` | `string` | `"Draw a rough circle, box or line. It snaps clean."` | Line shown on the empty board. Pass an empty string to hide it. |
| `onChange` | `(items: WhiteboardItem[]) => void` | – | Called after a stroke lands, snaps, is kept as drawn, undone or cleared. Each item has an id, a shape, a color id, a width and its centerline points in board units (the board is 1000 units wide). |
| `className` | `string` | – | Class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Keyboard interactions

- Arrow keys move the cursor (diagonals by holding two, Shift for slow);
  Space or Enter puts the pen down and lifts it; Escape cancels a stroke.
- P picks the pen, L the laser pointer, S toggles shape snapping, and
  Control or Command Z undoes.
- In the toolbar, arrow keys, Home and End move between buttons.

## Accessibility

- The root is a labelled section. The drawing surface is a focusable
  application region with a whiteboard role description, linked to its key
  help and to a written summary of what is on the board.
- The toolbar is a labelled toolbar. Tools, colors and snapping are toggle
  buttons with aria-pressed and specific names.
- Snaps, kept strokes, undo, clear, tool changes and pen down or up are
  announced in a polite live region. The snap confirmation has a real
  Keep as drawn button.
- The drawing itself is hidden from assistive technology; the summary lists
  every item by shape.

## Motion

- One requestAnimationFrame loop eases the pen tip toward the pointer and
  writes each stroke outline straight to its path; React renders only when a
  stroke lands, is undone or the tool changes.
- Width follows speed for a mouse and finger, and every stroke tapers in and
  lifts off with a taper.
- On release, the stroke is resampled and each point travels to the matching
  point of the clean shape on a lightly underdamped spring, so it lands with
  a small physical settle, then swaps to an exact vector path. Keep as drawn
  runs the same spring back.
- The laser trail thins from head to tail and fades out on its own; lifting
  leaves it to shrink away.
- The loop runs only while something moves.
- With reduced motion or paused, the finished sketch is shown at once, snaps
  land immediately and the laser shows only its dot.

## Responsive & RTL

- The board is one SVG that is always 1000 units wide; its viewBox height
  follows the measured stage, so ink scales with the board and never distorts.
- Container queries switch the stage from 16:10 to 4:5 below 560px, drop the
  card chrome, and lay the intro sketch out vertically.
- Touch drawing uses touch-action none on the surface only, so the page still
  scrolls around it. Toolbar buttons stay 30 to 40px on a 36 to 48px pill.
- Chrome mirrors with logical properties in RTL; the drawing surface itself
  is a physical canvas.

## Notes for AI agents

- Recognition covers lines (snapped to 0, 45 and 90 degrees when close),
  circles, ellipses, rectangles and squares (level when close), triangles
  and four sided shapes. Anything else stays freehand.
- Coordinates in onChange are in board units: x runs from 0 to 1000 at any
  width, so saved sketches scale with the board.
- Turn intro off where the board holds real work, such as a saved review.
- Everything is local; wire onChange to persist or share strokes.
