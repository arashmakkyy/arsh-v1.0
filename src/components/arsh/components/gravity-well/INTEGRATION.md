# Gravity well

A grid of tiles that bends toward the cursor like spacetime, with a click that sends a shockwave through it.

## When to use

- A team, customer, or moodboard wall where playfulness is the point.
- Landing page sections that show breadth: many logos, avatars, or photos at once.

## When not to use

- Grids people must scan or click precisely, like file pickers; use a plain grid.
- Large collections; use a moodboard or photo-grid component instead.

## Installation

```bash
npx shadcn@latest add @arsh/gravity-well
```

Installs the component plus the shared `arsh-motion-tokens` registry item. Requires the Arsh foundation tokens (`foundation.css`) in the host app and the `motion` package.

## Usage

```tsx
import { GravityWell } from "@/components/arsh/components/gravity-well";

export function Team({ people }: { people: { name: string; src: string }[] }) {
  return (
    <GravityWell label="Team">
      {people.map((person) => (
        <img key={person.src} src={person.src} alt={person.name} />
      ))}
    </GravityWell>
  );
}
```

## API reference

### GravityWell

A grid of tiles that bends toward the pointer like spacetime around a mass. Tiles near the well lean in, shrink, and dim on their own springs; a click sends a shockwave rolling outward through the grid.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` (required) | `ReactNode` | – | One tile per child. Photos, avatars, icons, or any small content. |
| `columns` | `number` | – | Fixed column count. Leave it out to fit as many columns as minTileSize allows. |
| `minTileSize` | `number` | `56` | Smallest tile width in px when columns is not set. |
| `gap` | `number` | `8` | Gap between tiles in px. |
| `radius` | `number` | `150` | Reach of the well in px. |
| `strength` | `number` | `1` | Pull strength from 0 to about 1.5. |
| `onPulse` | `(origin: { x: number; y: number }) => void` | – | Called when a click or key sends a shockwave, with its origin in px from the top start of the grid. |
| `label` | `string` | `"Gravity well"` | Accessible name for the grid. |
| `className` | `string` | – | Extra class on the root. |
| `style` | `CSSProperties` | – | Inline styles on the root. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Focuses the grid and places the well on the current tile. |
| Arrow keys | Moves the well from tile to tile. |
| Home / End | Moves the well to the first or last tile. |
| Space or Enter | Sends a shockwave from the current tile. |

## Accessibility

- The root is a named group with `aria-roledescription="gravity well"`. Tile content keeps its own semantics and alt text.
- Motion is decorative: tiles keep their grid slot and only move with transform, so reading order never changes.
- Pointer focus draws no ring; keyboard focus shows the shared Arsh focus ring. The well itself shows where keyboard focus is.

## Motion

- The well follows the pointer on a critically damped spring, and each tile follows the field on an underdamped spring, so fast moves leave a jelly wake.
- Tiles deeper in the well shrink, dim, and slide under their neighbours.
- A click drops a shockwave that travels at 900 px/s and rings each tile once as it passes.
- Reduced motion leaves the grid static.

## Responsive & RTL

- Columns fit the width with `minTileSize`, or stay fixed with `columns`.
- Touch: a tap sends a shockwave and dragging pulls the well; vertical scroll keeps working (`touch-action: pan-y`).
- Under `dir="rtl"` the grid, pointer field, and arrow keys mirror logically; `onPulse` origins are measured from the inline-start edge.

## Notes for AI agents

- Use a uniform set of square tiles, around 30 to 60. Content is wrapped in square cells; set `object-fit: cover` on images.
- Tie `onPulse` to something meaningful, like shuffling or selecting, or leave it as pure delight.
- Do not put interactive controls inside tiles; the whole grid is one focusable group.
