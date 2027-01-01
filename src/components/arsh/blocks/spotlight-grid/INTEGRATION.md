# Spotlight Grid

A marketing feature grid of four cards (latency, deploys, flags, review). A soft light follows the mouse along the card borders, hovering a card plays a small live preview, and opening a card morphs it into a working detail view in place. Copy, charts, and people are sample data inside the item.

## When to use

- A product landing page section that shows four features with live, hands-on previews.
- Developer tool marketing where a small working demo explains a feature better than copy.
- Pages that want a bento grid with one wide card per row and a detail view that opens in place.

## When not to use

- A browsable set of customer or use case stories.
- A single card that expands, not a whole feature grid.
- One static feature explained with an illustration.

## Installation

```bash
npx shadcn@latest add @arsh/spotlight-grid
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (declared in `registryDependencies`). Runtime dependencies: `lucide-react`, `motion`, `tailwind-merge`.

## Usage

```tsx
import { SpotlightGrid } from "@/components/arsh/blocks/spotlight-grid";

export function FeaturesSection() {
  return (
    <section style={{ padding: "96px 24px" }}>
      <SpotlightGrid />
    </section>
  );
}
```

## API reference

### SpotlightGrid

No required props. Optional `className` is merged onto the root section. All content lives in constants in `data.ts` (`CARDS`, `RANGES`, `INITIAL_DEPLOYS`, `COMMENTS`); edit those and the matching Mini and Detail components to present your own features. The deploy, flag, and approval interactions are simulated locally. Also the default export.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves between the card buttons. Each card title is a button that stretches over the whole card. |
| Enter / Space | Opens the focused card into its detail view; focus moves to the close button. |
| Escape | Closes the open detail view and returns focus to the card that opened it. |
| Arrow keys | Inside a detail view, move and select within the time range and rollout segmented controls. |

## Accessibility

- The section is labelled by its heading. Card buttons carry `aria-expanded` and `aria-controls` pointing at the open detail region.
- The open detail is a `role="region"` labelled by its title, and the grid behind it is made inert.
- Segmented controls are radiogroups with roving tabindex; the flag toggle is a `role="switch"`; Approve uses `aria-pressed`.
- The latency chart is a `role="img"` SVG whose label states the range and p95. Deploy and approval results are announced through a polite live region.
- Mini previews are `aria-hidden`; the card title and blurb carry the meaning.

## Motion

- The card surface and title share layout ids with the detail view, so opening grows the card on a spring and closing settles back.
- The border light tracks the pointer through springs and fades in and out; it only runs for mouse pointers.
- Hover previews: the latency sparkline redraws every 1.1s, the deploy counter ticks every 0.9s, the flag switch and comment pin spring in.
- Charts morph their path between time ranges; changed labels crossfade with a short blur.
- Reduced motion drops the layout morph, the pointer light, and the preview timers. Content fades or switches instantly and previews show their end state.

## Responsive & RTL

- The root is a size container named `spotlight`. Below 520px the grid is one column, from 520px two columns with wide cards spanning both, from 820px three columns.
- Below 520px the detail view opens at the card's own position instead of the top of the grid, and cards, padding, and the chart get smaller.
- The pointer light and hover previews only run for a mouse; on touch, cards simply open on tap.
- Layout uses logical properties throughout, so `dir="rtl"` mirrors the grid, switch, meter, and segmented controls while Latin sample data stays bidi-isolated. Charts keep their time axis left-to-right.

## Notes for AI agents

- Use for a landing page feature section where each feature can be tried, not just described.
- There are no callbacks; keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.
- Avatar orbs are layered CSS gradients in `data.ts` (`ORBS`), identical in light and dark; swap in real portraits with an `img` if your product has them.
