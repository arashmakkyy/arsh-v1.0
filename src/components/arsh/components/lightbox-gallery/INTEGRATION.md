# Lightbox gallery

A masonry grid where photos zoom from their slot into a viewer you can swipe, pinch, and drag away.

## When to use

- Photo collections people browse and inspect up close, such as trips, portfolios, or listings.
- Mixed portrait and landscape sets that should keep their aspect ratios in a masonry grid.

## When not to use

- Use photo-grid for a square grid with pinch zoom between densities.
- Use carousel for a single inline row without a viewer.
- Use dialog to show one arbitrary piece of content.

## Installation

```bash
npx shadcn@latest add @arsh/lightbox-gallery
```

Installs the component source plus the shared `arsh-motion-tokens` bootstrap item. The host app must load the Arsh foundation tokens (`foundation.css`) once.

## Usage

```tsx
import { LightboxGallery } from "@/components/arsh/components/lightbox-gallery";

const photos = [
  { src: "/trip/harbor.jpg", width: 1600, height: 1067, alt: "Boats in a harbor at dawn", title: "Harbor", caption: "May 2026" },
  { src: "/trip/alley.jpg", width: 1067, height: 1600, alt: "Narrow alley with lanterns", title: "Old town" },
  { src: "/trip/cliffs.jpg", width: 1600, height: 1200, alt: "Cliffs over the sea" },
];

export function TripPhotos() {
  return <LightboxGallery images={photos} label="Trip photos" minColumnWidth={180} />;
}
```

## API reference

### LightboxGallery

A masonry grid of photos that open in a fullscreen viewer. The tapped photo zooms out of its grid slot and flies back to the slot of whichever photo is showing when the viewer closes.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `images` (required) | `{ src: string; width: number; height: number; alt: string; title?: string; caption?: string }[]` | – | Photos in reading order. width and height are the intrinsic size, which sets the aspect ratio in the grid, zoom, and return flight. title and caption are the two caption lines. |
| `minColumnWidth` | `number` | `150` | Columns are added while each stays at least this wide, in px. There are always at least two. |
| `gap` | `number` | `8` | Gap between photos in px. |
| `label` | `string` | `"Photo gallery"` | Accessible name of the gallery and its viewer. |
| `labels` | `Partial<LightboxLabels>` | – | Overrides for viewer control names and the counter wording. |
| `className` | `string` | – | Class on the root region. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space | Open the focused photo in the viewer. |
| Arrow Left / Arrow Right | Previous or next photo in the viewer (mirrored in RTL). |
| + / - / 0 | Zoom in, zoom out, or reset zoom. |
| Escape | Close the viewer; focus returns to the matching grid photo. |
| Tab | Cycles within the viewer's controls while it is open. |

## Accessibility

- The grid is a labelled region of buttons named like "Open Harbor, photo 1 of 3"; the viewer is a portalled role="dialog" with aria-modal and a focus trap, and focus starts on Close.
- Only the current slide is exposed to assistive tech, and a polite live counter reads "2 of 12" as photos change.
- Zoom is an aria-pressed toggle, previous and next are disabled at the ends, and the thumbnail strip marks the current photo with aria-current.

## Motion

- Opening flies the photo from its grid slot to fit the stage on a spring with a constant corner radius; closing flies it back to the current photo's slot while the backdrop fades.
- Drag down to dismiss with resistance, swipe between photos with momentum, and pinch, Ctrl+scroll, or double click to zoom around the pointer.
- Reduced motion skips the flight and swiping springs, fades the viewer in and out, and jumps zoom and slides into place.

## Responsive & RTL

- Columns are computed from the gallery's own width and minColumnWidth, with at least two.
- Below 640px viewport width the side arrows hide and swipe navigates; pinch, drag to dismiss, and double tap zoom work on touch.
- Layout uses logical properties throughout; arrow keys, swipe direction, and the thumbnail strip mirror under `dir="rtl"`, and Latin captions are bidi-isolated.

## Notes for AI agents

- Use for a photo collection people browse and inspect up close, such as trips, portfolios, or listings. Use photo-grid for a grid without a fullscreen viewer, carousel for a single inline row with no zoom, and dialog to show one arbitrary piece of content.
- Always pass real width, height, and alt for every image so the masonry and flights keep aspect ratios.
- The grid is not virtualized, so paginate very large collections.
