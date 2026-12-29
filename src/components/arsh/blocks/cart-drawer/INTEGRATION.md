# Cart Drawer

A product grid with a slide-in cart. Adding an item arcs its photo into the
cart button, lines can be swiped away, a free-shipping bar fills, promo codes
validate, and the checkout button folds into a confirmation disc. Products,
prices, and the order are sample data; checkout is simulated.

## When to use

- Product listings where people add several items and review them in a side cart.
- Stores that show a free-shipping threshold and promo codes before checkout.
- Demos of an add-to-cart interaction with clear feedback on where the item went.

## When not to use

- A full multi-step checkout with address and payment.
- When you only need the order summary and totals.
- A generic side panel that is not a cart.

## Installation

```bash
npx shadcn@latest add @arsh/cart-drawer
```

Requires the Arsh foundation tokens (`foundation.css`, installed once per host
app) and the `arsh-motion-tokens` registry item.

## Usage

```tsx
import { CartDrawer } from "@/components/arsh/blocks/cart-drawer";

export function ShopPage() {
  return (
    <div className="h-[720px]">
      <CartDrawer />
    </div>
  );
}
```

The block fills its parent container (`h-full w-full`); give the parent a
height. It starts with one sample line (Ribbed carafe) so the drawer, shipping
bar, and totals are visible immediately.

## API reference

### `CartDrawer`

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `products` | `Product[]` | `PRODUCTS` | Catalog entries; set `imageSrc` per product for photography. |
| `labels` | `Partial<Labels>` | `DEFAULT_LABELS` | Override any UI string (see `data.ts`). |
| `className` | `string` | — | Extra classes on the root section. |

Also the default export. Sample data lives in `data.ts`: pass `products`
(name, detail, price, `imageSrc`) or replace `PRODUCTS`, and adjust the
`FREE_SHIPPING` ($250), `SHIPPING` ($12), and `PROMO` (`STUDIO10`, 10%)
constants. Product photography renders as real `<img>` elements in the grid,
cart rows, and the fly-to-cart clone; the demo supplies generated sample
photos via `imageSrc`. Connect the internal add / setQty / remove / applyPromo /
checkout functions to your cart store and payment flow; checkout currently
waits 1.3s and shows a sample receipt.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space | Adds a product, opens the cart, and runs quantity, remove, and checkout buttons. |
| Escape | Closes the drawer, except while an order is being placed. Focus returns to the cart button. |
| Enter (promo field) | Applies the promo code. |

## Accessibility

- The cart button has `aria-haspopup="dialog"`, `aria-expanded`, and a label
  with the item count. The drawer is `role="dialog"` with `aria-modal` and
  moves focus to its close button.
- The shop behind an open drawer is `inert`, and the drawer body is `inert`
  while an order is placing.
- Quantity steppers are labelled groups; the minus button becomes "Remove" at
  quantity one. Swipe-to-remove has button equivalents.
- The shipping bar is a `role="progressbar"`; an invalid promo sets
  `aria-invalid` and swaps the note under the field.
- Adds, removals, promo changes, and the placed order are announced in a
  polite live region.

## Motion

- The product photo flies along a quadratic arc into the cart over 780ms,
  shrinking and tilting; the badge count only changes when it lands, then the
  cart bumps and rings.
- The drawer slides in on a critically damped spring. Rows collapse in height
  when removed and the totals roll digit by digit.
- Swipe a row left past 110px, or flick it, to remove; short drags snap back.
- The checkout button shares a `layoutId` with the confirmation disc, then a
  checkmark draws in.
- Reduced motion skips the flight and the bump, disables row dragging, fades
  the drawer instead of sliding it, and zeroes the remaining springs.

## Responsive & RTL

- The root is a size container. Above 640px the grid has three columns; at
  640px and below it has two, with tighter padding.
- At 380px and below the cart label hides, prices stack under names, and the
  drawer fills the block with a 4px inset.
- Rows accept horizontal drag with direction lock, so vertical scrolling in
  the drawer still works on touch.
- Logical properties throughout; money and counts are bidi-isolated so prices
  render correctly in `dir="rtl"`. Supports `.dark` / `[data-theme="dark"]`
  and all `data-accent` presets (demo uses blue).

## Notes for AI agents

- Use for an ecommerce page where adding to cart and reviewing the cart happen
  without leaving the grid.
- There are no required props. Do not invent props; customize via `products`, `labels`,
  `className`, and the constants in `data.ts`.
- Keep keyboard access, reduced-motion support, and both light and dark
  themes intact when adapting it.
