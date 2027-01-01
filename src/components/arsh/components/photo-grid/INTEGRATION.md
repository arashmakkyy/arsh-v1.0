# Photo grid

A photo library grid with pinch or button zoom between column counts, favorites, and a full-screen viewer that grows from the tapped cell.

## When to use

- A browsable photo library or album where people zoom between column counts.
- Galleries that need favorites and a full-screen viewer with a filmstrip.
- Touch and trackpad users who expect pinch to change density.

## When not to use

- Use lightbox-gallery for a masonry layout that keeps each photo's aspect ratio.
- Use carousel for a short inline slideshow.
- Use image-compare for before and after pairs.

## Installation

```bash
npx shadcn@latest add @arsh/photo-grid
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed as a registry dependency).

## Usage

```tsx
import { PhotoGrid, type GridPhoto } from "@/components/arsh/components/photo-grid";

export function Album({ photos }: { photos: GridPhoto[] }) {
  return (
    <div className="h-[560px]">
      <PhotoGrid
        title="September"
        photos={photos}
        defaultColumns={4}
        onFavoriteChange={(id, favorite) => saveFavorite(id, favorite)}
      />
    </div>
  );
}
```

## API reference

### PhotoGrid

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `photos` (required) | `GridPhoto[]` | – | Photos in order: `{ id, src, srcSet?, alt, width, height, title, detail? }`. Width and height are the intrinsic size; detail is a short line in the viewer, such as the date. |
| `title` (required) | `string` | – | Names the library, such as a month or album. |
| `zoomLevels` | `number[]` | `[5, 3, 2]` | Column counts the zoom steps between. |
| `defaultColumns` | `number` | `3` | Initial column count. |
| `onColumnsChange` | `(columns: number) => void` | – | Called when the zoom level changes. |
| `defaultFavorites` | `string[]` | – | Ids favorited at mount. |
| `onFavoriteChange` | `(id: string, favorite: boolean) => void` | – | Called when a photo is favorited or unfavorited. |
| `onViewerChange` | `(id: string \| null) => void` | – | Called with the photo id when the viewer opens and null as it starts to close. |
| `labels` | `Partial<PhotoGridLabels>` | English defaults | Overrides for UI strings (photos, favorite, perRow with `{count}`, back, previous, next, viewer, strip, of). |
| `className` | `string` | – | Extra class on the root. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | Move focus between photos in the grid. |
| PageUp / PageDown / Home / End | Jump by three rows or to the first or last photo. |
| + / - | Zoom in or out a level around the focused photo. |
| Enter / Space | Opens the focused photo in the viewer. |
| ArrowLeft / ArrowRight / Home / End | In the viewer, change photo. |
| Escape | Closes the viewer. |

## Accessibility

- The grid is a labelled list of buttons named by each photo's alt text, with ", favorite" appended when favorited.
- Zoom buttons use aria-pressed; the viewer is a labelled dialog and its filmstrip is a slider with the photo title in aria-valuetext.
- Viewer changes are announced in a polite status region.

## Motion

- Pinch zoom scales live and reflows around the photo under the fingers; the viewer grows from the tapped cell and can be dragged down to dismiss.
- Counters and favorite icons roll or pop in with a short blur.
- Reduced motion removes layout travel and keeps fades.

## Responsive & RTL

- Columns come from zoomLevels, not breakpoints; the root is a container and needs a height, with a 320px minimum.
- Below 480px the card frame drops away, the header and filmstrip shrink, previous and next buttons hide, and swipe or the filmstrip pages instead.
- Previous and next arrows are hidden on hover-less devices, where swipe is the main gesture.
- Layout mirrors with logical properties in RTL; arrow keys, swipe direction, and the filmstrip follow reading direction, and Latin titles and dates are bidi-isolated.

## Notes for AI agents

- Choose it for a browsable photo library or album. Use carousel for a short slideshow and image-compare for before/after.
- Always pass width and height so the viewer and filmstrip can fit each photo without layout shift; pass srcSet for sharp thumbnails.
- Give the root an explicit height (it fills its parent); paginate very large libraries because the grid is not virtualized.
