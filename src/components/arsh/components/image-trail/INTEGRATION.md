# Image trail

Moving the pointer leaves a curated trail of photos that pop in, lean, and
fade away.

## When to use

- A portfolio or agency hero that should feel alive on first move.
- Travel, food, or product stories told through a sequence of photos.
- Launch pages that want an instantly playful surface.

## When not to use

- Use a photo grid or lightbox gallery when people need to look at each photo.
- Use a hover image list to preview one image per row in a list.
- Avoid it behind long text that people need to read.

## Installation

```bash
npx shadcn@latest add @arsh/image-trail
```

The item is source-owned: `image-trail.tsx`, `engine.ts`, and `types.ts` land
in your components folder. It reads `--shadow-raised` from the Arsh foundation
tokens, so no extra CSS is required. Give the root a height via `className`
or `style`.

## Usage

```tsx
import { ImageTrail } from "@/components/arsh/image-trail";

const images = [
  { src: "/photos/tram.jpg", alt: "A yellow tram in Lisbon" },
  { src: "/photos/rooftops.jpg", alt: "Terracotta rooftops" },
  { src: "/photos/sea.jpg", alt: "The sea at dusk" },
];

export function Hero() {
  return (
    <ImageTrail images={images} intro style={{ height: 420 }}>
      <h1>Lisbon, in passing</h1>
    </ImageTrail>
  );
}
```

## API reference

### ImageTrail

An area that leaves a trail of photos behind the pointer. Photos pop in at
the pointer, lean toward the direction of travel, drift on with its momentum,
and fade.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `images` (required) | `{ src: string; alt?: string }[]` | – | Photos shown in order along the trail. Pass small renditions; a photo is never shown larger than `size`. |
| `children` | `ReactNode` | – | Content laid over the trail, such as a headline. Links and buttons inside stay clickable. |
| `spacing` | `number` | `90` | Pointer travel between photos, in px. |
| `lifetime` | `number` | `700` | How long a photo stays before it fades, in ms. |
| `size` | `number` | `168` | Photo width in px. |
| `aspectRatio` | `number` | `4 / 5` | Photo width divided by height. |
| `maxTilt` | `number` | `10` | Largest lean in degrees at full pointer speed. |
| `poolSize` | `number` | `14` | How many photos can be on screen at once. |
| `intro` | `boolean` | `false` | Plays one short S-curve sweep of photos the first time the area scrolls into view, hinting at the effect. Skipped with reduced motion or once the pointer has moved in. |
| `disabled` | `boolean` | `false` | Stops new photos and gives touch scrolling back to the page. |
| `className` | `string` | – | Extra class on the root. Give the root a height. |
| `style` | `CSSProperties` | – | Inline styles on the root. |

## Keyboard interactions

None. The effect is pointer only and adds nothing a keyboard user misses;
interactive children keep their normal keyboard behavior.

## Accessibility

- Trail photos are decorative and aria-hidden; put anything people need in
  `children`.
- Children stay in normal reading order and remain interactive.
- The effect is pointer only and adds nothing a keyboard or screen reader
  user misses.

## Motion

- A new photo appears only after the pointer has travelled `spacing` px, and
  never faster than every 40ms, so the trail stays curated.
- Each photo enters on a spring curve from 60% scale, leans with horizontal
  speed plus a small fixed variation, then drifts along the pointer's path
  as it shrinks and fades.
- Photos are pooled DOM nodes animated with the Web Animations API on
  transform and opacity only.
- Reduced motion keeps the trail as a calm crossfade in place, with no
  scale, tilt, or drift, and wider spacing. The intro sweep is skipped.

## Responsive & RTL

- Works at any size; drop the root height and photo `size` on phones if the
  stage gets crowded.
- Touch drags draw the trail with the finger; taps do nothing. The area sets
  `touch-action: none` while enabled, so keep it to a hero-sized block or set
  `disabled` on small screens if scrolling matters more.
- The trail layer is a physical canvas and behaves identically in RTL;
  children mirror with logical layout as usual. Bidi-isolate Latin hint text
  inside `children` when the page is RTL.

## Notes for AI agents

- Choose it for portfolio, travel, or studio heroes where photos are the
  story.
- Pass 8 to 14 small images (about 384px wide) in a deliberate order; the
  trail shows them in sequence and preloads them on mount.
- Give the root a height. A white headline with `mix-blend-mode: difference`
  reads over the photos in both themes.
- A fixed pool of image nodes is reused, so a long trail never grows the DOM.
