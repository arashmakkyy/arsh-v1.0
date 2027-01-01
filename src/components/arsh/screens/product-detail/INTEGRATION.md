# Product Detail

A product page in a store admin. You edit photos, variants and stock per location, open any variant in a side panel to change price, cost and stock, follow sales by day, and preview the unsaved draft in the store.

## When to use

- Store admins where one product has a few finishes and sizes, stock in more than one location, and sales worth watching.
- Showing how a product edit will look in the store before saving.

## When not to use

- Only the customer facing product page; this screen is for the people who run the store.
- Catalogs with hundreds of variants per product; use a data grid for the variants.
- Browsing many products; use product-listing.

## Installation

```bash
npx shadcn@latest add @arsh/product-detail
```

Install the Arsh foundation once in the host app; this item also depends on `arsh-motion-tokens` and `arsh-brand-icons`, which the registry resolves for you.

## Usage

```tsx
import { ProductDetail } from "@/components/arsh/screens/product-detail";

export function ProductAdmin({ product, insights }) {
  return (
    <div style={{ height: "100dvh" }}>
      <ProductDetail
        product={product}
        insights={insights}
        onSave={draft => fetch(`/api/products/${product.id}`, { method: "PUT", body: JSON.stringify(draft) })}
        onStockChange={(variant, location, units) => setInventory({ variant, location, units })}
      />
    </div>
  );
}
```

## API reference

### ProductDetail

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `product` | `DetailProduct` | sample lamp | The product with finishes, sizes, reviews, shipping lines, and detail sections. Every finish and size pair becomes a variant. |
| `insights` | `DetailInsights` | sample store | Admin data: SKU, vendor, tags, status, locations, stock per variant and location, committed units, 30 day sales per variant, cost per size, daily revenue, traffic sources, channels, orders, history, and an incoming transfer. Every field is optional. |
| `defaultFinish, defaultSize` | `string` | first finish and size | The variant selected first in the panel and the storefront preview. |
| `defaultView` | `"overview" \| "inventory" \| "analytics" \| "storefront"` | `"overview"` | The tab shown first. |
| `onSave` | `(draft: DetailDraft) => void \| Promise<void>` | – | Saves content edits (title, description, status, tags, channels, photo order, variant prices, cost, SKU, barcode, tracking). Return a promise to show Saving; a rejection keeps the changes and says so. Without it the preview simulates a short request. |
| `onStockChange` | `(variant: string, location: string, units: number) => void` | – | Called after every stock change. Stock applies right away and is logged in the history; it never waits for Save. |
| `onAddToCart` | `(selection: DetailSelection) => void \| Promise<void>` | – | Storefront preview: adds the selection. Return a promise to show Adding until it settles; a rejection shows Try again. |
| `onNotify` | `(selection: DetailSelection) => void` | – | Storefront preview: someone asked to be told when a sold out finish and size is back. |
| `onWishlistChange` | `(saved: boolean) => void` | – | Storefront preview: the heart was toggled. |
| `defaultCartCount` | `number` | `0` | Storefront preview: items already in the bag. |
| `maxQuantity` | `number` | `9` | Storefront preview: upper bound of the quantity stepper. |
| `storeName` | `string` | `"Fernhill"` | Workspace name in the sidebar and breadcrumbs. |
| `recentProducts` | `DetailRecentProduct[]` | five sample products | The sidebar's recently edited list: { id, name, image, status, available? }. |
| `currency, locale` | `string` | `"USD", "en-US"` | Price and date formatting. |
| `className` | `string` | – | Extra class on the root. |

### DetailProduct

| Field | Type | Description |
| --- | --- | --- |
| `id, name, collection, summary` | `string` | Identity, collection, and a one or two sentence description. |
| `finishes` | `{ id, name, swatch, images }[]` | Each finish has its own photos; the storefront gallery shows the chosen finish's photos. |
| `sizes` | `{ id, name, price, note?, soldOutIn? }[]` | Starting price per size. `soldOutIn` seeds zero stock for those finishes when `insights.stock` leaves a variant out. |
| `rating, reviewCount, distribution` | `number, number, [5 numbers]` | Average, total, and counts for 5 to 1 stars. |
| `shipping, sections` | `{ title, text }[], { id, title, body }[]` | Storefront delivery lines and accordion sections. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Cmd S / Ctrl S | Save the draft. |
| J / K | Select the next or previous variant; the panel follows. |
| Arrow up / Arrow down | In the variants list, move the selection. Enter opens the variant panel on narrow frames. |
| Arrow left / Arrow right | Move between tabs. With Alt on a photo, move it in the order; Delete removes it. |
| Arrow up / Arrow down in a number field | Step stock by one. |
| Arrow left / Arrow right on the chart | Read each day's value. |

## Accessibility

- Tabs are a tablist with roving focus; segmented controls and status are radiogroups; channel and tracking toggles are switches.
- The variants list is a listbox with `aria-activedescendant`, so arrow keys move the selection without moving focus.
- Stock steppers are labelled groups with a typed field.
- Stock levels always pair the coloured icon with text (In stock, Low, Sold out, Backorder).
- The chart is focusable and reads each day with the arrow keys through a live region.
- Toasts and the save state are announced through a polite live region.

## Motion

- One opacity crossfade per tab change on the snappy spring.
- Photos reorder while dragged; stock and traffic bars resize with the layout.
- Save morphs through Saving and Saved in a fixed width.
- Reduced motion removes every transition and shows final values.

## Responsive & RTL

- From 1080px the variant panel docks beside the page; below that it is a sheet that opens when you pick a variant.
- Below 900px the sidebar becomes a sheet; below 700px the photos and details stack and the stats go two by two.
- Logical properties throughout, so `dir="rtl"` mirrors the shell, panel, and tables; Latin sample data stays bidi-isolated.

## Notes for AI agents

- Use as the product page of a store admin. Pass real stock per location and daily sales in `insights`; omit what you do not have.
- Content edits wait for `onSave`; stock changes call `onStockChange` immediately, like a real inventory system.
- The storefront tab previews the draft, including unsaved prices, photo order and sold out variants.
- Give the screen a definite height (a full viewport or a fixed frame); it never scrolls the page, only its own regions.
- Pass real photo URLs in `product.finishes[].images`; the built-in sample uses placeholder artwork.
