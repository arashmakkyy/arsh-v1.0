# Cart Fly

An add to cart button that lifts a copy of the product photo off its card and drops it into the cart along an arc. The bag catches it with a squash and a rolling count, and the button confirms in place without changing width.

## When to use

- Product grids, quick add rows and recommendation carousels where the cart sits elsewhere on the page.
- Any add action whose destination is a counter in a header, such as saving to a collection or adding to a reading list.

## When not to use

- Use quantity-morph when people pick a quantity in place instead of adding one at a time.
- Do not fly copies for bulk or background adds, such as restoring a saved cart; update the count directly.
- Skip it on a product detail page where the cart opens as a drawer right after the add; the drawer is the feedback.

## Installation

```bash
npx shadcn@latest add @arsh/cart-fly
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed automatically as a registry dependency), plus the npm packages `motion` and `lucide-react`.

## Usage

```tsx
import { CartFly, CartFlyButton, CartFlyCart } from "@/components/arsh/components/cart-fly";

export function Shop({ products }: { products: Product[] }) {
  const cart = useCart();

  return (
    <CartFly count={cart.count}>
      <header className="shop-header">
        <Logo />
        <CartFlyCart label="Bag" onClick={cart.open} />
      </header>
      <ul className="grid">
        {products.map((product) => (
          <li key={product.id} data-cart-fly-item>
            <img data-cart-fly-source src={product.image} alt={product.alt} />
            <h3>{product.name}</h3>
            <CartFlyButton name={product.name} onAdd={() => cart.add(product.id)} />
          </li>
        ))}
      </ul>
    </CartFly>
  );
}
```

## API reference

### CartFly

Holds the cart count and every copy in the air. Put one `CartFlyCart` and any number of `CartFlyButton` parts inside it. Copies fly in a portal above the page, so the cart can live in a sticky header and the buttons deep in a scrolling grid. The count the cart shows only rises when a copy lands, while the real count and `onCountChange` update at once.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | – | Items in the cart, controlled. Pair it with `onCountChange`, or derive it from your own cart lines. |
| `defaultCount` | `number` | `0` | Items in the cart at first render when uncontrolled. |
| `onCountChange` | `(count: number) => void` | – | Called with the new total the moment an item is added, before its copy lands. |
| `onAdd` | `(options: CartFlyAddOptions) => void` | – | Called once per add with the name, image, source and quantity, as the copy leaves. |
| `announce` | `(name: string \| undefined, count: number) => string` | – | Text for the polite live region after an add. Defaults to “Linen throw added to cart. 3 items in cart.” |
| `countLabel` | `(count: number) => string` | `"1 item"`, `"3 items"`, `"empty"` | Spoken count, used in the cart's accessible name and the announcement. |
| `children` | `ReactNode` | – | Your layout, containing the cart and the buttons. |
| `className` | `string` | – | Class on the wrapper. It renders with `display: contents`, so it adds no box. |
| `style` | `CSSProperties` | – | Inline styles on the wrapper. |

### CartFlyCart

The cart that catches every copy. The bag dips and squashes on its base, rocks a hair to alternating sides and springs back, the badge pops and its count rolls up. Each catch adds an impulse to whatever the bag is already doing, so a burst of adds reads as a burst of catches instead of one restarted animation.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | Visible text beside the icon, such as "Bag". Leave it out for an icon-only cart; the accessible name still carries the count. |
| `ariaLabel` | `string` | `"Cart, 3 items"` | Accessible name. Keep the count in it when you override it. |
| `icon` | `ReactNode` | `ShoppingBag` | Icon at 20px. It squashes from near its base, so a bag or basket reads best. |
| `onClick` | `(event) => void` | – | Makes the cart a button, for example to open a drawer. Without it the cart renders as content with `role="img"`. |
| `buttonProps` | `ButtonHTMLAttributes` | – | Extra attributes for the button, such as `aria-expanded` and `aria-controls` for a drawer. |
| `ref` | `RefObject<HTMLButtonElement \| null>` | – | The button, for returning focus when a drawer closes. |
| `className` | `string` | – | Class on the cart. |

### CartFlyButton

Adds to the cart on press, confirms in place and launches a copy of the product photo. The copy lifts off its card, crops to a rounded square, arcs up and drops into the bag from above. Both labels share one grid cell, so "Added" never changes the button's width; a press during the confirmation redraws the tick and restarts its timer.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | – | Product name, used in the accessible name ("Add to cart, Linen throw") and the announcement. |
| `image` | `string` | – | Image URL for the copy. Defaults to the `currentSrc` of the image inside the source, which is already decoded. |
| `sourceRef` | `RefObject<HTMLElement \| null>` | – | Element the copy starts from. Defaults to the `[data-cart-fly-source]` inside the closest `[data-cart-fly-item]`, then to the button. |
| `quantity` | `number` | `1` | Items each press adds. |
| `label` | `string` | `"Add to cart"` | Text at rest. |
| `addedLabel` | `string` | `"Added"` | Text while confirming. |
| `confirmFor` | `number` | `1600` | How long "Added" stays, in ms. |
| `variant` | `"primary" \| "secondary"` | `"primary"` | A filled button, or a quiet bordered one for dense grids. |
| `onAdd` | `() => void` | – | Called after each press, for updating your own cart lines. |
| `disabled` | `boolean` | `false` | Disables the button, for example when the product is sold out. |
| `className` | `string` | – | Class on the button. |
| `style` | `CSSProperties` | – | Inline styles on the button. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves between the add buttons and the cart, in document order. |
| Enter / Space | On an add button, adds the product and starts the confirmation. On a cart with `onClick`, runs it. |

## Accessibility

- Every add is announced in a polite live region with the product and the new count, straight away, without waiting for the copy to land.
- The cart's accessible name carries the landed count, such as "Cart, 3 items", so it is never announced ahead of what is shown. Without `onClick` it is a `role="img"`, not a dead button.
- Each add button is named with its product, such as "Add to cart, Linen throw". The visible face is hidden from assistive technology so the swap to "Added" does not rename the button mid press.
- The flying copy, the badge digits and the bag are decorative and hidden from assistive technology.
- "Added" pairs a drawn tick with a word, so the confirmation never relies on motion or color.

## Motion

- The copy is a fixed, pointer-transparent image in a portal. It starts exactly over the source photo with the same corner radius and lifts a few percent with a growing contact shadow while the photo underneath gives a little, through the individual `scale` property so its own transform is untouched. The copy then follows a cubic curve whose first handle rises off the card and whose second hangs above the cart, so it drops into the bag from above.
- Along the way it crops to a centered square and rounds into a chip, shrinks faster early than late, tilts a few degrees toward its direction of travel and straightens before landing. Travel time grows gently with distance, from about 0.58 to 0.86 seconds.
- At 93 percent of the flight the cart catches it: spring impulses dip the bag, squash it on its base, rock it to alternating sides and pop the badge. Impulses add to the current offsets, so rapid adds stack instead of restarting.
- The badge scales in from 40 percent on the first item. Its digits roll on odometer wheels keyed by place, so 9 to 10 rolls the ones and grows a tens column on a morph spring.
- The button's label crossfades with a short rise and blur, and the tick draws itself. A press scales the button to 96.5 percent quickly and releases on the shared spring.
- With reduced motion nothing flies: the count updates at once, the badge fades, the bag stays still and the label swaps with a plain fade.

## Responsive & RTL

- Copies fly in viewport coordinates, so the cart can sit in a sticky header, a sidebar or a bottom bar and the arc adapts to wherever it is.
- Large mobile photos crop and shrink early in the flight, so they do not sweep across the grid at full size.
- The "Added" face shares the label's box and the button can be full width in narrow cards without any change in height or width.
- Layout uses logical properties throughout; in RTL the cart, badge and grid mirror, and the arc follows the mirrored positions automatically.

## Notes for AI agents

- Use one `CartFly` around the part of the page that holds both the cart and the buttons, usually the whole shop layout. Mark each card with `data-cart-fly-item` and its photo with `data-cart-fly-source` so buttons find their image without refs.
- Keep your real cart state outside and pass `count`; call your add function from `onAdd`. The component only animates and announces.
- The copy only flies when both the source and the cart are on screen; otherwise the cart catches at once. That keeps a cart scrolled out of view from receiving an invisible item.
- Leave the cart label short ("Bag", "Cart") or out. Put the badge on a neutral surface; its ring uses `--cart-fly-ring`, which defaults to `--surface`.
