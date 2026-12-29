# Sand text

A headline made of sand. Grains pour in and pack into the letters, the pointer digs through them and throws grains that tumble and pile, and at rest the letters heal while the extra sand drifts away. Changing the text collapses the old word into sand.

## When to use

- A hero headline or section title that should be fun to touch.
- Short words that change on a selection, like a product name or theme.

## When not to use

- Body copy or long headings; use a title or text-reveal component instead.
- Text that must stay readable while people interact near it, like form labels.

## Installation

```bash
npx shadcn@latest add @arsh/sand-text
```

Requires the Arsh foundation tokens (`foundation.css`) in the host app. The only npm dependency is `motion` (reduced-motion detection).

## Usage

```tsx
import { SandText } from "@/components/arsh/sand-text";

export function Hero() {
  return <SandText as="h1" text="Dunes" className="text-[17cqw] text-accent" />;
}
```

Size the letters with `font-size` on `className` (container-query units like `17cqw` scale with the card). The root is `1.55em` tall to leave room for piles below the baseline. Grain color defaults to the inherited text color, so `text-accent` gives accent sand in both themes.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` (required) | `string` | – | The text to form. Keep it to one short line. Changing it collapses the old word and pours the new one. |
| `grain` | `number` | `2` | Grain size in CSS px. |
| `radius` | `number` | `14` | Radius the pointer digs through, in CSS px. |
| `palette` | `string[]` | – | Grain colors. Each grain picks one and varies it slightly. Defaults to the text color. |
| `as` | `"h1" \| "h2" \| "h3" \| "p"` | `"h2"` | Element for the visually hidden text. |
| `className` | `string` | – | Extra class on the root. Set font-size here to size the letters. |
| `style` | `CSSProperties` | – | Inline styles on the root. |

## Keyboard interactions

None. Digging is a pointer-only decoration; the real text is always present for keyboard and assistive technology users.

## Accessibility

- The real text is rendered in a visually hidden heading (`as`), so screen readers and search read it as text.
- The canvas is `aria-hidden`. Digging never removes the text from the accessibility tree.
- `prefers-reduced-motion: reduce` shows the letters formed, turns digging off, and swaps words instantly.

## Motion

- Letters fill bottom first like jars. Dug grains fly with the pointer's velocity and settle with a falling-sand automaton.
- Grains that come to rest inside a letter stick again, missing grains pour back in once the pointer rests (~0.7s), and loose sand outside the letters drifts away.
- A new word turns the old letters loose, so the old text collapses while the new one pours in.
- The animation loop sleeps once every grain has settled and the pointer is gone.

## Responsive & RTL

- The grid is derived from the box size and the text is fitted to 94 percent of the width, so it works at 320px.
- Touch: dragging a finger digs (`touch-action: pan-y`); vertical scroll still works.
- The mask is rasterized in the inherited direction, so RTL text forms correctly; Latin words stay bidi-isolated in the hidden heading.

## Notes for AI agents

- Use for one short headline. Size it with font-size on `className`; the box is `1.55em` tall to leave room for piles.
- Pass `palette` for tinted sand, but the default text color matches Arsh surfaces in both themes (dark accent resolves through the foundation tokens).
- One grid cell per grain, drawn as a small `ImageData` scaled up without smoothing. A 700px wide headline is about 50,000 cells.
