# Mega Menu Morph

A site header whose top-level menus share one floating panel. Moving between sections morphs the panel's size, slides the new content in from the side you moved toward, and glides the caret under the new trigger instead of closing and reopening. When the measured row stops fitting its container, the header folds into a sheet with one accordion section at a time.

## When to use

- Marketing or product headers with several sections that each hold grouped links, a featured announcement, or a status footer.
- Navigation where sections differ a lot in size, so the shared panel growing and shrinking reads better than separate popovers.
- Headers that must keep working inside a narrow container, not only at a viewport breakpoint: the fold is measured, not guessed.

## When not to use

- App chrome with many destinations and persistent state; use a sidebar.
- A single small dropdown; use a plain popover menu so the morph does not overstate the hierarchy.
- Deep multi-level trees; this is two levels (section, then grouped links) plus a feature slot.

## Installation

```bash
npx shadcn@latest add @arsh/mega-menu-morph
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed automatically as a registry dependency), plus `motion` and `lucide-react`.

## Usage

```tsx
import { MegaMenuMorph, megaMenuSampleItems } from "@/components/arsh/components/mega-menu-morph";

export function Header() {
  return (
    <MegaMenuMorph
      items={megaMenuSampleItems}
      current="products"
      onNavigate={({ href }) => href && router.push(href)}
    />
  );
}
```

With no props it renders the sample brand, sections and actions. Pass `items`, `brand` and `actions` to replace them; an item without `groups` renders as a plain link.

## API reference

### MegaMenuMorph

| Prop | Type | Default |
| --- | --- | --- |
| `items` | `MegaMenuItem[]` | `megaMenuSampleItems` |
| `brand` | `{ name: string; mark?: ReactNode; href?: string }` | sample brand |
| `actions` | `MegaMenuAction[]` | Sign in + Start now |
| `value` | `string \| null` | — (controlled open section) |
| `defaultValue` | `string \| null` | `null` |
| `onValueChange` | `(value: string \| null) => void` | — |
| `current` | `string` | — (section matching the current page, accent text) |
| `openDelay` | `number` | `90` (ms before a hovered section first opens) |
| `closeDelay` | `number` | `240` (ms after the pointer leaves) |
| `collapseBelow` | `"auto" \| number` | `"auto"` (fold when the measured row stops fitting; a number folds below that container width in px) |
| `showSafeArea` | `boolean` | `false` (draw the hover-intent triangle) |
| `onNavigate` | `(destination: { label: string; href?: string; section?: string }) => void` | — |
| `label` | `string` | `"Main"` (nav landmark label) |
| `className` / `style` | `string` / `CSSProperties` | — (`--mm-bar-h` and `--mm-sheet-max` custom properties) |

`MegaMenuItem` is `{ value, label, href?, groups?, feature?, footer? }`. A group is `{ title?, links }`; a link is `{ label, description?, icon?, href?, badge? }`. A feature is `{ title, description?, cta?, href?, media? }` and renders beside the groups on wide panels and as a compact card in the sheet. `footer` is any node shown in the muted band at the panel's foot; the band's height springs with the morph. `MegaMenuAction` is `{ label, href?, onClick?, variant?: "primary" | "quiet" }`; in the folded sheet the primary action stays in the bar and quiet actions become full-width rows.

Keyboard: Tab moves from a trigger into its menu and from the last link to the next section. Left and right arrows move between sections and the open menu follows; inside a menu they switch section and focus its first link. Home and End jump to the first and last section, Enter and Space toggle, Down opens and focuses the first link then walks down, Up walks back and returns to the trigger, and Escape closes and refocuses the trigger. This is the disclosure pattern: triggers carry `aria-expanded` and `aria-controls`, the panel is a labelled region, and there is no `role="menu"`.

Hover uses intent: the first open waits `openDelay`, switching sections is immediate, and a safe triangle from the pointer to the panel's top corners holds the current section while the pointer travels diagonally into it. Hover applies to mouse and pen only; touch taps toggle. Menus clamp to an 8px inset inside the container while the caret stays under its trigger, and groups wrap when a panel is wider than its container.

## Notes for AI agents

- Keep sample data exact when using the defaults; replace whole `items`/`brand`/`actions` arrays rather than mutating the exported samples.
- Icons in links are nodes; size them 17px with `strokeWidth={1.5}` to match the icon slot.
- Set `current` to the section of the page being viewed; it stays accent-coloured whether its menu is open, hovered, or shown as a sheet row.
- Provide `onNavigate` when routing client-side; without it, links follow their `href` normally.
- Tune `--mm-bar-h` for a taller bar and `--mm-sheet-max` to cap the folded sheet's height; the sheet scrolls past the cap.
- Reduced motion is honoured automatically: the morph becomes instant with a short crossfade.
