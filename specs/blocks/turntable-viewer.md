# Turntable viewer

> A product card for a glass speaker on a machined aluminium base. Drag, swipe or use the arrow keys to turn a 48-frame Blender turntable that blends between views, with a live side and angle readout; switching between frosted, clear and smoked glass swaps the whole sequence at the same angle with one crossfade.

- Type: Block
- Page: https://uiarc.dev/components/blocks/turntable-viewer
- Markdown: https://uiarc.dev/components/blocks/turntable-viewer/markdown

- Access: Arc Pro
- Registry id: `turntable-viewer`
- Source file: `registry/blocks/turntable-viewer/turntable-viewer.tsx`
- Built from: Button, Motion, Blender renders
- Keywords: turntable, 360 viewer, product viewer, spin viewer, image sequence, product card, 3d product, material picker, rotate product, glass

Pass `product` ({ name, price, description, specs? }, with up to three { label, value } specs) and `materials` ({ id, name, alt, frames: { light, dark }, swatch: { light, dark } }). Use `turntableFrames(id, base)` to build the 48 URLs per theme, named {theme}-{id}-00.webp to -47.webp, rendered 4:5 at about 640×800 and flattened onto the card surface colour. Every finish needs the same frame count, start angle and direction. Swatches are small round samples of the finish, ideally their own tiny render rather than a crop of the product. The other props are `material`, `defaultMaterial` and `onMaterialChange` (controlled or uncontrolled finish), `intro` (one slow turn after loading), `onAddToBag(id)` and `className`. The default renders live in public/media/blender/turntable-viewer and don't ship with registry installs.

## When to use

- A product page or launch card where turning the object sells it better than a gallery of stills.
- Comparing finishes or colourways of one physical product at the same angle.

## When not to use

- A real time 3D model with zoom and free orbit: use a WebGL viewer.
- Several products side by side: use a product grid with one still each.

## Installation

Turntable viewer is part of Arc Pro. The live preview is public; the source and install command need Pro.

### CLI with a Pro token

1. Create a token in your account and set it in the environment (or `.env.local`). Never commit it.

```bash
export ARC_PRO_TOKEN=arc_pro_...
```

2. Add the Pro registry to `components.json`:

```json
{
  "registries": {
    "@uiarc": "https://uiarc.dev/r/{name}.json",
    "@uiarc-pro": {
      "url": "https://uiarc.dev/r/pro/{name}.json",
      "headers": {
        "Authorization": "Bearer ${ARC_PRO_TOKEN}"
      }
    }
  }
}
```

3. Install:

```bash
npx shadcn@latest add @uiarc-pro/turntable-viewer
```

### Manual

Signed-in Pro members can copy the source from the Manual tab on the docs page.

- Plans: https://uiarc.dev/pricing
- Create a Pro token: https://uiarc.dev/account#pro-access
- Setup guide: https://uiarc.dev/docs/ai#pro-access

## Usage

```tsx
import { TurntableViewer, turntableFrames } from "@/components/arc/blocks/turntable-viewer/turntable-viewer";

// Copy public/media/blender/turntable-viewer into your app, or point at your own renders:
// one webp per frame named {theme}-{id}-00.webp to -47.webp (4:5 portrait, 640x800 by default).
const materials = [
  { id: "frosted", name: "Frosted", alt: "Halden One in frosted glass", frames: turntableFrames("frosted", "/media/turntable"), swatch: { light: "/media/turntable/swatch-light-frosted.webp", dark: "/media/turntable/swatch-dark-frosted.webp" } },
  { id: "clear", name: "Clear", alt: "Halden One in clear glass", frames: turntableFrames("clear", "/media/turntable"), swatch: { light: "/media/turntable/swatch-light-clear.webp", dark: "/media/turntable/swatch-dark-clear.webp" } },
];

export function ProductHero() {
  return (
    <TurntableViewer
      product={{
        name: "Halden One",
        price: "$690",
        description: "Two way speaker sealed in hand blown glass.",
        specs: [{ label: "Output", value: "120 W" }, { label: "Height", value: "32 cm" }, { label: "Weight", value: "4.2 kg" }],
      }}
      materials={materials}
      onAddToBag={id => addToCart({ sku: `halden-one-${id}` })}
    />
  );
}
```

## API reference

### TurntableViewer

A product card with a turntable stage. Drag, swipe or use the arrow keys to turn a rendered object through a full revolution; a released drag coasts and slows down. Switching the finish swaps the whole image sequence at the same angle with one crossfade. Between views the next frame is blended in at its fractional weight, so the turn reads as continuous. A live readout under the object names the side and angle once you start turning. Ships with a 48 frame Blender turntable (Cycles, 4:5 portrait) of a glass speaker on a machined aluminium base with a micro perforated grille, in three finishes, rendered for the light and dark themes.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `product` | `{ name: string; price: string; description: string; specs?: { label: string; value: string }[] }` | `Halden One` | Name, price, one line of copy and up to three short specs shown in a row under the stage. |
| `materials` | `{ id: string; name: string; alt: string; frames: { light: string[]; dark: string[] }; swatch: { light: string; dark: string } }[]` | `Frosted, Clear and Smoked` | Finishes and their frame sequences. Every finish needs the same frame count, starting from the same angle and turning the same way, so a swap keeps the view. Use turntableFrames(id, base) to build the URL lists. |
| `material` | `string` | – | Controlled finish id. |
| `defaultMaterial` | `string` | `materials[0].id` | Starting finish when uncontrolled. |
| `onMaterialChange` | `(id: string) => void` | – | Called when a finish is picked. |
| `intro` | `boolean` | `true` | Plays one slow turn after the frames load and the card first scrolls into view. Skipped with reduced motion or once someone has touched the stage. |
| `onAddToBag` | `(id: string) => void` | – | Called with the finish id. The preview only marks that finish as added. |
| `className` | `string` | – | Extra class on the outer wrapper, which centers the 420px card. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves to the stage, the finishes, then the add to bag button. |
| Arrow right / Arrow up | On the stage: turn one view forward, at once. |
| Arrow left / Arrow down | On the stage: turn one view back. |
| Page up / Page down | On the stage: a quarter turn. |
| Home / End | On the stage: the front or the back. |
| Arrow keys | In the finishes: pick the next or previous finish. |

## Accessibility

- The stage is a slider named after the product, with a value text such as "90 degrees, right side" and a description that says it turns by drag. The on screen side and angle readout is hidden from assistive tech, since the slider already announces it.
- The first frame is a real img with the finish's alt text, so the product is described before and after the sequence loads; the canvas is hidden from assistive tech.
- Finishes are a radio group with roving focus. Material samples are decorative.
- Touch drags only claim horizontal movement (touch-action: pan-y), so the page still scrolls vertically over the stage.
- Focus rings come from foundation.css; the stage pulls its ring inside the clipped corners.

## Motion

- Frames draw on a canvas from decoded images, so turning never flickers. Drag maps one stage width to half a turn. Between two views the next frame is laid over the previous one at its fractional weight; at rest the stage always shows one whole view.
- On release the turn coasts with exponential friction (about 340ms), then settles on the nearest view. This is image sequence physics, commented in the source.
- The hint crossfades once into the side and angle readout on first touch (duration.standard, one cell, no shift); the readout then updates in place. Keyboard turns land on the next view instantly. The finish highlight glides on motionTokens.spring.morph for pointer picks and lands instantly from the keyboard.
- A finish swap is one crossfade (duration.standard): the old frame freezes on a ghost layer and fades over the new sequence at the same angle.
- The optional intro turn plays once over 2.4s, a calm image sequence pace rather than interface timing.
- Reduced motion: no intro, no coasting, no crossfade, no press scale. Dragging and keys still turn the object.

## Responsive behavior

- The card is 420px wide at most and shrinks to its container down to 320px; the stage stays 4:5 and the specs keep three columns.
- Pointer, pen and touch drag all turn the stage; vertical swipes scroll the page.

## Performance

- Default media: 3 finishes x 48 frames x 2 themes at 640x800 webp, about 10 KB a frame (about 3 MB in all, 0.5 MB for the turn on screen), plus six 40px finish samples. Only the active theme loads, current finish first, starting at the frame on screen and working outward.
- Decoded frames are cached per URL across instances. Drawing is one drawImage per frame change, only while turning.

## Notes for AI

- Use for a single hero product where the shape matters from every side: hardware, furniture, lighting, bottles.
- Render the sequence as a camera-fixed turntable: rotate the object, keep lights and camera still, same frame count and start angle for every finish. 48 frames at 7.5 degrees each, blended between views, reads as a smooth turn.
- Ship per-theme renders, or render on a neutral backdrop and pass the same list for light and dark.
- Keep frames 4:5 at about 1.5x the stage (640x800 for the 420px card), webp flattened onto the card surface colour per theme with a clean alpha cut and a soft contact shadow; the active finish loads first and the rest load in the background.
- Finish samples read best as their own tiny render (a pane of the glass over a half card, so frosted blurs the edge, clear keeps it crisp and smoked tints it) rather than a crop of the product.

## Guidance for AI tools

Blocks are complete, self-contained screens with sample data. Replace the sample data and connect the callbacks described above. Follow the declared prop types and do not invent props. Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.

Full library index: https://uiarc.dev/llms.txt
