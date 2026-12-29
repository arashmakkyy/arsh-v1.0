# Morph nav

A site navigation bar made of one continuous surface: a highlight glides between items, items with links grow the bar into a dropdown panel, and search morphs out of the bar itself.

## When to use

- The top navigation of a marketing or product site with a few sections that each hold several destinations.
- Headers where search should grow out of the bar instead of opening a separate modal.
- Sites that want one primary action, such as Sign up, pinned to the end of the bar.

## When not to use

- Use liquid-tab-bar for an app-style switcher between a handful of peer sections.
- Use tabs for switching views inside a page.
- Use dropdown-menu when you only need one menu of commands, not site navigation.

## Installation

```bash
npx shadcn@latest add @arsh/morph-nav
```

Requires the Arsh foundation tokens and the `arsh-motion-tokens` registry item.

## Usage

```tsx
import { MorphNav } from "@/components/arsh/morph-nav";

export function SiteHeader({ scrolled }: { scrolled: boolean }) {
  return (
    <MorphNav
      brand={{ name: "Fieldwork", mark: <Logo />, href: "/" }}
      items={[
        { value: "product", label: "Product", links: [
          { label: "Planning", description: "Roadmaps, cycles, and dependencies", href: "/planning" },
          { label: "Docs", description: "Specs that stay in sync with the work", href: "/docs" },
        ] },
        { value: "pricing", label: "Pricing", href: "/pricing" },
      ]}
      search={{ items: [{ label: "Planning", group: "Product", href: "/planning" }] }}
      action={{ label: "Start free", href: "/start" }}
      current="product"
      compact={scrolled}
      onNavigate={(destination) => destination.href && router.push(destination.href)}
    />
  );
}
```

`FeatureCard` and `FooterLink` helpers are exported for building an item's `feature` and `footer` slots.

## API reference

### MorphNav

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` (required) | `{ value: string; label: string; href?: string; links?: { label: string; description?: string; icon?: ReactNode; href?: string }[]; columns?: 1 \| 2; feature?: ReactNode; footer?: ReactNode }[]` | – | Top level destinations. Items with links or a feature open a panel; other items act as plain links. Columns default to 2 when there are more than four links. Clicking a link or button inside feature closes the panel. |
| `brand` | `{ name: string; mark: ReactNode; href?: string }` | – | Brand button at the start of the bar. The name hides in compact and narrow states. |
| `action` | `{ label: string; icon?: ReactNode; href?: string; onClick?: () => void }` | – | The one primary action at the end of the bar. |
| `search` | `{ placeholder?: string; items: { label: string; description?: string; group?: string; icon?: ReactNode; href?: string; keywords?: string }[] }` | – | Search entries. Leave it out to hide search. |
| `current` | `string` | – | Value of the item that holds the current page. |
| `compact` | `boolean` | `false` | Tightens the bar, for example once the page scrolls. |
| `collapseBelow` | `number` | `720` | Below this container width in px the items fold into one menu. |
| `onNavigate` | `(destination: { label: string; href?: string; section?: string }) => void` | – | Called for every destination: links, search results, plain items, and the brand. |
| `label` | `string` | `"Main"` | Accessible name of the nav landmark. |
| `className` | `string` | – | Extra class on the nav element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| ArrowLeft / ArrowRight | Moves between top level items, wrapping; an open panel follows to the new item. Mirrored in RTL. |
| Home / End | Focuses the first or last item. |
| ArrowDown / Enter / Space | On an item with a panel, opens it and moves focus to its first link. |
| ArrowUp / ArrowDown | Inside a panel, moves between links; ArrowUp on the first link returns to the trigger. In search, moves the active result. |
| Enter | In search, opens the active result. |
| Escape | Closes search or the open panel and returns focus to where it came from. |

## Accessibility

- Renders a nav landmark; the current item carries `aria-current="page"` and panel triggers use `aria-expanded` and `aria-controls`.
- Open panels are regions labelled by their trigger; the panel closes when focus leaves the nav.
- Search is a combobox driving a listbox with `aria-activedescendant`, and the result count is announced politely. With an empty query it lists the first five entries as Suggested.
- A pointer down outside the nav closes the panel or search.

## Motion

- The surface springs to each panel's size, with a little bounce when it grows and none when it shrinks. Moving to a neighbour slides the new panel in from that side while a highlight glides between items.
- Hover opens a panel after a 60ms intent delay and leaving the nav closes it after 180ms, so crossing a gap does not flicker it shut.
- Search grows out of the same surface as the bar fades and blurs away; compact and narrow states retune the bar.
- Reduced motion drops travel, scale, and blur and keeps short fades.

## Responsive & RTL

- The root is a container; below `collapseBelow` (720px of its own width by default) the items fold into one menu with 44px touch targets.
- Panels and search cap at the container width minus a gutter, and below 420px viewport width link panels drop to one column.
- Hover-to-open only reacts to mouse pointers, so touch opens panels on tap without a hover flash.
- Logical properties throughout: the bar, panels, and search mirror in RTL, Latin labels are bidi-isolated, and arrow keys follow the reading direction.
- The bar uses a 20px backdrop blur, which falls back to a solid surface under `prefers-reduced-transparency`.

## Notes for AI agents

- Choose it for the top navigation of a marketing or product site with a handful of sections that each hold several destinations. Use tabs for in-page view switching and liquid-tab-bar for an app-style section switcher.
- Pass `current` from the router and `compact` from a scroll listener. Route in `onNavigate` for client-side navigation; plain items and links with `href` also work as anchors.
- Give each link an icon and a one-line description; keep panels to at most six links plus one feature card.
