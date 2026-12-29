# Glass card

A photo card with a glass info panel. The panel's rim catches a specular highlight under the pointer, the card tilts a few degrees toward it, and a tap morphs the panel up into a detail sheet.

## When to use

- Profile, host, or creator cards on a landing page or in a discovery grid.
- A featured product or stay where the photo sells and the details can wait for a tap.

## When not to use

- Dense grids of many cards; tilt and glass on every tile gets busy. Use a plain card.
- Cards that should open a full page; use a story-card pattern instead.

## Installation

```bash
npx shadcn@latest add @arsh/glass-card
```

## Usage

```tsx
import { GlassCard } from "@/components/arsh/components/glass-card";

export function Host() {
  return (
    <GlassCard
      image="/people/jasmine.jpg"
      imageAlt="Portrait of Jasmine Brooks"
      title="Jasmine Brooks"
      subtitle="Design lead, Lisbon"
      aside="4.9"
      className="w-[328px]"
    >
      <p>Leads design systems at Meridian.</p>
      <button type="button">Follow</button>
    </GlassCard>
  );
}
```

For a profile treatment — a circular portrait centered over an ambient accent backdrop instead of a full-bleed photo — pass `variant="profile"`.

## API reference

### GlassCard

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `image` (required) | `string` | – | Photo behind the glass. |
| `imageAlt` (required) | `string` | – | Alt text for the photo. Pass an empty string when it is decorative. |
| `title` (required) | `string` | – | Main line in the glass panel, such as a name or a product. |
| `subtitle` | `ReactNode` | – | Second line under the title. |
| `aside` | `ReactNode` | chevron | Small element at the end of the header, such as a price, a rating, or a status. |
| `children` | `ReactNode` | – | Detail content revealed when the card expands. Buttons inside stay interactive and do not toggle the card. |
| `open` | `boolean` | – | Controlled expanded state. |
| `defaultOpen` | `boolean` | `false` | Initial expanded state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the card expands or collapses. |
| `tilt` | `number` | `6` | Maximum tilt in degrees. 0 turns tilt off. |
| `variant` | `"photo" \| "profile"` | `"photo"` | Full-bleed photo, or circular portrait over an ambient accent backdrop. |
| `className` | `string` | – | Extra class on the card. Set its width here; the card keeps a 4 by 5 ratio. |
| `style` | `CSSProperties` | – | Inline style on the card. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves to the header button, then into the detail content when open. |
| Enter / Space | On the header, expands or collapses the card. |
| Escape | Collapses the card and returns focus to the header. |

## Accessibility

- The glass header is a real button with `aria-expanded` and `aria-controls` pointing at the detail region.
- Clicking anywhere on the photo is a pointer shortcut for the same toggle; keyboard users use the header.
- Detail content is inert and hidden from assistive technology while collapsed, so hidden buttons are never focusable.
- Under `prefers-reduced-transparency` the glass turns solid.

## Motion

- Tilt and highlight follow the pointer through springs, so the card eases into position and settles back when the pointer leaves. Touch input skips the tilt.
- Expanding is one shared-layout spring on the panel; the header keeps its position and the details fade up with a short blur.
- The photo scales up slightly and the floor shade deepens while open; in the profile variant the portrait shrinks and rises instead.
- Reduced motion removes tilt and the morph; the panel switches size and the details fade.

## Responsive & RTL

- Fills its container width and keeps a 4 by 5 ratio, so it works from 280px up.
- Touch devices get the tap to expand and skip the pointer tilt.
- The panel insets, header, and aside use logical properties, so the layout mirrors under `dir="rtl"`; title and subtitle are bidi-isolated.

## Notes for AI agents

- Use it for one featured entity over a strong photo: a person, a stay, a product. Put the essentials in `title`, `subtitle`, and `aside`, and the rest in `children`.
- Keep detail content short: a line of text, three stats, and one or two actions. Longer content belongs on a page.
- Give the card a width through `className`; it sets its own height from the 4 by 5 ratio.
- The accent belongs in the detail actions or a rating icon, not on the glass itself.
