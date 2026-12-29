# Chord diagram

Flows between groups as ribbons around a ring. Hover or focus a group to isolate its chords, read both directions of any ribbon, and switch datasets to morph every arc and ribbon.

## When to use

- Showing who exchanges the most with whom in both directions.
- Comparing flow patterns between two periods.

## When not to use

- Use sankey-flow for flows through ordered stages.
- Use network-graph when there are many nodes with sparse links.

## Installation

```bash
npx shadcn@latest add @arsh/chord-diagram
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` in the host app.

## Usage

```tsx
import { ChordDiagram } from "@/components/arsh/chord-diagram";

const groups = [
  { id: "design", label: "Design" },
  { id: "eng", label: "Engineering" },
  { id: "qa", label: "QA" },
];
const matrix = [
  [0, 118, 6],
  [38, 0, 142],
  [4, 126, 0],
];

export function Handoffs() {
  return <ChordDiagram groups={groups} matrix={matrix} label="Handoffs between teams" />;
}
```

Swap `matrix` (keeping group ids stable) to morph between periods. Add
`categories` plus a `category` on each group to color families of groups
instead of giving every group its own hue.

## API reference

### ChordDiagram

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `groups` (required) | `{ id: string; label: string; category?: string }[]` | – | The groups around the ring, in order. A stable id keeps each arc across datasets. |
| `matrix` (required) | `number[][]` | – | Square matrix of flows: matrix[i][j] is the flow from groups[i] to groups[j]. The diagonal is ignored. |
| `label` (required) | `string` | – | What flows. Names the chart for assistive technology. |
| `categories` | `{ id: string; label: string }[]` | – | Names and order of the categories. The first four take the series hues and a legend names them. |
| `formatValue` | `(value: number) => string` | – | Formats flows and totals. |
| `size` | `number` | `380` | Largest diameter in pixels. The ring is redrawn at the rendered size on narrow screens. |
| `active` | `string \| null` | – | Controlled id of the isolated group. |
| `defaultActive` | `string \| null` | `null` | Initial isolated group when uncontrolled. |
| `onActiveChange` | `(id: string \| null) => void` | – | Called when a group is isolated or released. |
| `legend` | `boolean` | `true` | Shows groups with what each sends. Rows isolate on hover, focus, and click. |
| `emptyLabel` | `string` | `"No flows yet"` | Shown when every flow is zero. |
| `className` | `string` | – | Extra class on the root figure. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| ArrowLeft / ArrowRight | Moves between groups and isolates the one in focus. |
| ArrowDown / ArrowUp | Walks the focused group's ribbons, largest first. |
| Enter / Space | Keeps the focused group isolated, or releases it. |
| Escape | Steps back from a ribbon to its group, then clears isolation. |

## Accessibility

- The ring is a focusable group with a description of its keys; legend rows are buttons with aria-pressed for isolation.
- Groups and ribbons are announced with both directions of flow through a polite live region.
- A visually hidden matrix table lists every flow from row to column.

## Motion

- Arcs and ribbons interpolate their angles on one spring, so a new dataset swells and shifts every flow in place.
- The first reveal draws the ring, then pours the ribbons in a beat later.
- Isolation fades other ribbons and deepens the chosen ones; the tooltip glides and stays inside the ring.
- Reduced motion places the final geometry immediately.

## Responsive & RTL

- The ring redraws at its rendered size so labels keep their type size; labels hide on arcs too short to hold them, and the legend carries them.
- The legend wraps beside or under the ring and becomes a two-column grid on narrow widths.
- Layout uses logical properties throughout; arrow keys mirror under `dir="rtl"`.

## Notes for AI agents

- Choose it for two-way flows among 4 to 10 groups: team handoffs, trade, migration, or referrals.
- Arcs are sized by what each group sends; the tooltip shows what it receives.
- Use categories to color families of groups instead of giving every group its own hue.
- Category colors are derived from the shared `--tone-*` tokens in foundation.css via relative oklch (bright blue, purple-magenta, amber-gold, green), with lightness caps so dark mode stays luminous. Override the tone tokens on any ancestor to rebrand.
- One path per group pair; comfortable up to about 12 groups.
