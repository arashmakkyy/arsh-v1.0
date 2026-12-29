# Gradient mesh

A mesh gradient editor. You drag colour points around a live WebGL canvas and they blend smoothly. Add points with a double click, recolour a point or the base from a floating glass inspector, add grain, switch on a seamless drift, and export CSS or a 2400px PNG.

## When to use

- A settings or brand page where people pick a background for a workspace, profile, hero or card.
- A creative tool that makes wallpapers, covers or social images and needs a soft, controllable gradient.
- A product page that lets visitors play with the look your tool generates.

## When not to use

- Use color-picker to choose one exact color.
- Use a static CSS gradient when nobody needs to edit it.

## Installation

Install the `gradient-mesh` item from the `@arsh` registry; it depends on `lucide-react` and `motion`.

## Usage

```tsx
import { GradientMesh } from "@/components/arsh/components/gradient-mesh";

export function HeroBackgroundEditor() {
  return (
    <GradientMesh
      label="Hero background"
      base="#f8efe4"
      points={[
        { color: "#1b2150", x: 0.1, y: 0.92, spread: 0.78 },
        { color: "#5b6cff", x: 0.86, y: 0.16, spread: 0.72 },
        { color: "#ff5f3a", x: 0.2, y: 0.2, spread: 0.62 },
        { color: "#ffb259", x: 0.6, y: 0.64, spread: 0.5 },
      ]}
      onChange={(value) => saveTheme({ heroMesh: value })}
    />
  );
}
```

For a decorative backdrop, use `mode="background"` inside a positioned container; it fills the container, ignores the pointer, is hidden from assistive technology, and follows `points`, `base`, `grain` and `animate` live.

## API reference

### GradientMesh

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `points` | `MeshPoint[]` | Ink, Iris, Vermillion, Apricot, Rose | Starting points from bottom to top: hex `color`, `x`/`y` fractions of the canvas, optional `spread` (0.15–1.2) and `id`. Owned after mount in editor mode. |
| `base` | `string` | `"#f8efe4"` | Starting hex color behind every point. |
| `palette` | `MeshSwatch[]` | Nine swatches, Vermillion to Cream | Inspector swatches (`name` + hex `color`); names are read by screen readers. A custom color picker is always available. |
| `grain` | `number` | `0.3` | Starting grain, 0 to 1. |
| `animate` | `boolean` | `true` | Starts with the drift on; switchable in the editor. |
| `speed` | `number` | `1` | Drift speed multiplier; one loop is 20s at 1. Also sets the exported CSS animation duration. |
| `paused` | `boolean` | `false` | Holds the drift on its current frame; editing keeps working. |
| `maxPoints` | `number` | `8` | Most points allowed, 2 to 8. A mesh keeps at least two. |
| `accent` | `string` | – | CSS color for the selection ring on handles and swatches. Defaults to the Arsh accent. |
| `hint` | `string` | `"Drag a point to move it. Double click to add one."` | Help on the canvas until the first edit. Empty string hides it. |
| `label` | `string` | `"Gradient mesh"` | Accessible name of the editor. |
| `onChange` | `(value: GradientMeshValue) => void` | – | Saved design (base, grain, animate, points) after each change. |
| `onExport` | `(format: "css" \| "png", result: string \| Blob) => void` | – | After Copy CSS / Save PNG; the component still copies and downloads itself. |
| `mode` | `"editor" \| "background"` | `"editor"` | Background renders only the mesh, edge to edge. |
| `className` | `string` | – | Class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Keyboard interactions

- On a point: arrows move 1% (Shift 10%, Alt 0.25%), `+`/`-` or `[`/`]` change size, Delete removes and focuses a neighbour, Escape selects the base.
- Swatches are a radiogroup with roving focus: arrows, Home and End pick a color at once.
- The grain slider takes arrows, Home and End.

## Accessibility

- The root is a labelled group; the canvas is `role="img"` describing every color, the base and the grain.
- Each point is a real button with `aria-roledescription="draggable point"`, a label with number, color, position and size, and `aria-pressed` for the selected point.
- Adding, removing, moving, resizing, copying and saving are announced in a polite live region; copy/save also confirm in place, including failures.

## Motion

- One requestAnimationFrame loop springs points, colors and the reach ellipse and writes WebGL uniforms directly; React renders only when the saved design changes.
- Drift is a per-point Lissajous loop with integer frequencies, so it repeats without a seam; size breathes slightly. The loop pauses offscreen and in background tabs.
- With reduced motion the drift switch is off and disabled and every edit lands at once.

## Responsive & RTL

- The canvas is 16:9 on wide containers and square below 640px container width; positions are fractions, so the design survives.
- The inspector floats as a glass pill over the canvas and docks under it on narrow containers, swatches on their own row; footer actions become a 2×2 grid.
- Layout uses logical properties throughout; Latin labels are bidi-isolated. Handles are 44px targets clamped inside the canvas.

## Notes for AI agents

- Exported CSS is the same model the canvas draws: a base plus one elliptical radial gradient per point; grain is an SVG noise overlay and reads slightly softer.
- Colors are hex. Points paint in order, later points on top. Positions are fractions of the canvas.
- Save PNG needs WebGL; without it the canvas falls back to live CSS gradients and the button is disabled.
- No brand logos are used in this item.
