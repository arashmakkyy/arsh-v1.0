# Infinite moodboard

An endless board of photos you can throw around with momentum, where a click
grows any photo to fill the frame. Drag with momentum or pan with a trackpad
or wheel; each photo trails the motion by its own depth. Clicking a photo
grows it out of its spot to fill the frame, and it flies back home on close.

## When to use

- Inspiration boards, portfolios, and brand galleries meant to be explored.
- Showing a large visual collection in a small frame without pagination.

## When not to use

- Galleries that need an order or a count, like product images; use a carousel or product gallery.
- Pages where the wheel must always scroll the page; use a photo grid.

## Installation

```bash
npx shadcn@latest add @arsh/infinite-moodboard
```

The item is source-owned: `infinite-moodboard.tsx`, `use-board.ts`,
`parts.tsx`, `engine.ts`, and `types.ts` land in your components folder. It
reads Arsh foundation tokens (`--background`, `--surface-muted`,
`--focus-outline`, `--focus-ring`), so no extra CSS is required. Give the
root a height via `className`/`style`, or let `aspectRatio` size it.

## Usage

```tsx
import { InfiniteMoodboard } from "@/components/arsh/infinite-moodboard";

const photos = [
  { src: "/photos/loungers.jpg", alt: "Striped loungers under a tangerine parasol", width: 800, height: 800 },
  { src: "/photos/sailboat.jpg", alt: "White sailboat crossing the Atlantic", width: 900, height: 800 },
  // …20 or more photos scatter best
];

export function Inspiration() {
  return <InfiniteMoodboard photos={photos} label="Portugal by the sea" />;
}
```

## API reference

### InfiniteMoodboard

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `photos` (required) | `{ src: string; alt: string; width: number; height: number }[]` | – | Photos to scatter. They repeat in a pattern that never places a photo beside a copy of itself (with 20 or more photos). |
| `cellSize` | `number` | – | Grid cell size in px. Each cell holds one photo. Defaults to about a quarter of the frame width, between 130 and 240. |
| `onFocusChange` | `(photo: MoodboardPhoto \| null) => void` | – | Called when a photo opens or closes. |
| `label` | `string` | `"Moodboard"` | Accessible name for the board. |
| `aspectRatio` | `string` | `"16 / 11"` | CSS aspect ratio of the frame. |
| `className` | `string` | – | Extra class on the root. |
| `style` | `CSSProperties` | – | Inline styles on the root. |

### Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the visible photos. A photo that takes focus off screen glides into view. |
| Arrow keys | Glides the board one cell in that direction (mirrored in RTL). |
| Enter or Space | Opens the focused photo. |
| Escape | Closes the open photo and returns focus to its tile. |

### Accessibility

- The board is a named region with `aria-roledescription="pannable board"`. Every tile is a button named with the photo's alt text.
- The open photo is a focused button with the alt text, labelled to close. Focus returns to the tile when it closes.
- Pointer focus draws no ring; keyboard focus shows the shared Arsh focus ring.

### Motion

- Dragging tracks 1:1; release hands the last 90 ms of velocity to an exponential deceleration, like native scrolling.
- Each photo trails the camera by its own depth, so the board stretches slightly in motion and settles at rest.
- Opening grows the photo from its exact on-screen rect on a spring while the board blurs and recedes; closing flies it back to wherever its tile is now.
- Reduced motion removes momentum and the depth trail, and the open photo crossfades instead of flying.

### Responsive behavior

- The cell size follows the frame width, so phones show two to three photos per row.
- Touch: the frame owns drag gestures (`touch-action: none`). Tap opens a photo.
- RTL: the board pans physically; arrow keys mirror with direction.

### Performance

- Only about 20 to 35 tiles are mounted at once. React re-renders only when the visible cell range changes; every frame writes transforms directly.
- Images fade in once decoded, and the loop stops when the board comes to rest.

## Notes for AI agents

- Pass intrinsic `width` and `height` for every photo so tiles keep the real aspect ratio and the open transition is a pure scale.
- The board captures the wheel inside it; give it a clear frame so people know where panning applies.
- Only cells near the viewport are mounted, so large photo sets are fine; the pattern repeats with a period tied to the photo count.
- Do not invent props beyond the API above. Keep keyboard access, reduced motion, RTL, and both themes intact when adapting it.
