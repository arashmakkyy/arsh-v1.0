# Product Listing

## When to use

A store-admin products screen: collections and sales channels in the sidebar,
status and attribute filters, a photo grid or drag-reorder list with live
inventory totals, and a details panel that edits price, stock per size, status
and channel listings in place. Selected products get bulk actions with undo.

## When not to use

For a customer-facing catalog or a single product page, use a product detail
screen instead. For warehouse-level stock movements across locations, use a
dedicated inventory tool.

## Installation

Install the `product-listing` registry item. It depends on `lucide-react`,
`tailwind-merge`, and the shared `arsh-brand-icons` registry item (Amazon
mark). Instagram and TikTok marks are item-local Simple Icons paths (CC0)
until they are vendored into the shared library. Give the screen a
definite-height wrapper; it fills its container and scrolls internally.

## Usage

```tsx
import { ProductListing } from "@/components/arsh/screens/product-listing";

<div className="h-dvh">
  <ProductListing
    storeName="Oakmere"
    onProductChange={(product) => save(product)}
  />
</div>
```

Without props it renders the sample catalog (photography is supplied by the
demo; pass `products` with your own `image` URLs for production).

## API reference

- `products?: ListingProduct[]` — catalog; optional fields get defaults, and a
  new array replaces local edits.
- `channelCounts?: Partial<Record<ChannelId, number>>` — sidebar channel
  counts (e.g. synced listings); derived from `products` when omitted.
- `colors?: ListingColor[]` — `{ id, name, swatch }` filter/detail colors.
- `sizes?: string[]` — size options, default `["S", "M", "L"]`.
- `defaultSort?: "featured" | "best-selling" | "newest" | "stock-asc" |
  "price-asc" | "price-desc"` — default `featured` (manual order, list drag).
- `defaultView?: "grid" | "list"` — default `grid`.
- `onProductChange?: (product) => void` — fired on panel edits.
- `storeName?: string` — default `"Oakmere"`.
- `title?: string` — default `"Products"`; a picked channel uses its own name.
- `currency?: string` / `locale?: string` — price formatting, default
  `"USD"` / `"en-US"`.
- `labels?: Partial<ListingLabels>` — every visible string, overridable.
- `className?: string`.

`ListingProduct`: `id`, `name`, `detail`, `price` (whole units), `image`,
`alt`, `colors`, `sizes`, `inStock`, `added`, `rank` are required.
`compareAt` strikes through beside a sale price; `hoverImage` is the second
details thumbnail; `stock` maps size to units (total ≤ 10 is low stock, and
only when `stock` is missing does `inStock` imply 12 per size or 0);
`status` defaults to `active`; `category` becomes a collection filter;
`sold30`/`sales14` drive the sold column and daily bars; `channels` defaults
to `["online"]` and scopes the catalog from the sidebar; `badge`, `updated`
and `activity` decorate the card and panel.

## Keyboard interactions

`/` focuses search. `X` toggles selection on the focused card or row;
Shift-click selects a range and Cmd/Ctrl-click toggles. Enter or Space opens
details. `J`/`K` move between products in the details panel. ArrowUp/Down on
a list drag handle reorders. Escape closes menus, then clears search,
selection, panel and navigation in that order.

## Accessibility

The status control is a labelled menu with real-text counts. Each card and
row is one button named with product, price, status and stock; checkboxes and
drag handles are separate controls. The list is a table with column headers
and `aria-sort`. Filter and sort popovers are labelled dialogs that close on
Escape or outside press. Stock and status always pair an icon or pill with
words. Channel buttons announce their listed count and sync state. Bulk
actions and toasts announce through a live region and offer Undo.

## Motion

Cards and rows crossfade on filter, sort and view changes; the segmented
highlight and channel fill move in place; stock meters and sales bars grow
with a smooth spring; the bulk bar and notices rise 8px; buttons press to
0.97. Reduced motion removes travel and layout animation.

## Responsive & RTL

At desktop widths the sidebar, a three-column grid (six per page) or the
list, and the details panel sit side by side. Below 1080px the panel becomes
a bottom sheet with a Back row; below 900px the sidebar becomes a sheet from
the menu button, header actions go icon-only, search takes its own row, and
the grid is one column. The list drops channels and sold columns first, then
status and price. All layout uses logical properties, so RTL mirrors cleanly;
Latin names, SKUs, prices and counts are bidi-isolated.

## Notes for AI agents

Keep the screen inside a definite-height container. Do not edit shared files
to restyle it; theme through Arsh tokens and `data-accent` on an ancestor.
Sample brand marks are real logos (Simple Icons CC0 paths and the shared
brand-icons library) and are sample content. The store seed mark and the
Sofia orb are fictional sample artwork.
