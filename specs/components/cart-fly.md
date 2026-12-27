# Cart fly

> An add to cart button that lifts a copy of the product photo off its card and drops it into the cart along an arc. The bag catches it with a squash and a rolling count, and the button confirms in place without changing width.

- Type: Component (actions)
- Access: Arc Pro
- Page: https://uiarc.dev/components/cart-fly
- Markdown: https://uiarc.dev/components/cart-fly/markdown
- Source file: `registry/components/cart-fly/cart-fly.tsx`
- Dependencies: motion, lucide-react
- Keywords: action, commerce, motion, new, add to cart, cart, shopping bag, fly to cart, product, ecommerce, badge, counter, arc, curve, basket, shop, checkout

## When to use

- Product grids, quick add rows and recommendation carousels where the cart sits elsewhere on the page.
- Any add action whose destination is a counter in a header, such as saving to a collection or adding to a reading list.

## When not to use

- Use quantity-morph when people pick a quantity in place instead of adding one at a time.
- Do not fly copies for bulk or background adds, such as restoring a saved cart; update the count directly.
- Skip it on a product detail page where the cart opens as a drawer right after the add; the drawer is the feedback.

## Installation

Cart fly is part of Arc Pro. The live preview is public; the source and install command need Pro.

### CLI with a Pro token

1. Create a token in your account and set it in the environment (or `.env.local`). Never commit it.

```bash
export ARC_PRO_TOKEN=arc_pro_...
```

2. Add the Pro registry to `components.json`:

```json
{
  "registries": {
    "@uiarc": "https://uiarc.dev/r/{name}.json",
    "@uiarc-pro": {
      "url": "https://uiarc.dev/r/pro/{name}.json",
      "headers": {
        "Authorization": "Bearer ${ARC_PRO_TOKEN}"
      }
    }
  }
}
```

3. Install:

```bash
npx shadcn@latest add @uiarc-pro/cart-fly
```

### Manual

Signed-in Pro members can copy the source from the Manual tab on the docs page.

- Plans: https://uiarc.dev/pricing
- Create a Pro token: https://uiarc.dev/account#pro-access
- Setup guide: https://uiarc.dev/docs/ai#pro-access

## Usage

```tsx
import { CartFly, CartFlyButton, CartFlyCart } from "@/components/arc/cart-fly/cart-fly";

export function Shop({ products }: { products: Product[] }) {
  const cart = useCart();

  return (
    <CartFly count={cart.count}>
      <header className="shop-header">
        <Logo />
        <CartFlyCart label="Bag" onClick={cart.open} />
      </header>
      <ul className="grid">
        {products.map(product => (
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

Holds the cart count and every copy in the air. Put one CartFlyCart and any number of CartFlyButton parts inside it. The copies fly in a portal above the page, so the cart can live in a sticky header and the buttons deep in a scrolling grid. The count the cart shows only rises when a copy lands, while the real count and onCountChange update at once.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | – | Items in the cart, controlled. Pair it with onCountChange, or derive it from your own cart lines. |
| `defaultCount` | `number` | `0` | Items in the cart at first render when uncontrolled. |
| `onCountChange` | `(count: number) => void` | – | Called with the new total the moment an item is added, before its copy lands. |
| `onAdd` | `(options: CartFlyAddOptions) => void` | – | Called once per add with the name, image, source and quantity, as the copy leaves. |
| `announce` | `(name: string \| undefined, count: number) => string` | – | Text for the polite live region after an add. Defaults to “Linen throw added to cart. 3 items in cart.” |
| `countLabel` | `(count: number) => string` | `"1 item", "3 items", "empty"` | Spoken count, used in the cart's accessible name and the announcement. |
| `children` | `ReactNode` | – | Your layout, containing the cart and the buttons. |
| `className` | `string` | – | Class on the wrapper. It renders with display: contents, so it adds no box. |
| `style` | `CSSProperties` | – | Inline styles on the wrapper. |

### CartFlyCart

The cart that catches every copy. The bag dips and squashes on its base, rocks a hair to alternating sides and springs back, the badge pops and its count rolls up. Each catch adds an impulse to whatever the bag is already doing, so a burst of adds reads as a burst of catches instead of one restarted animation.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | Visible text beside the icon, such as Bag. Leave it out for an icon only cart; the accessible name still carries the count. |
| `ariaLabel` | `string` | `"Cart, 3 items"` | Accessible name. Keep the count in it when you override it. |
| `icon` | `ReactNode` | `ShoppingBag` | Icon at 20px. It squashes from near its base, so a bag or basket reads best. |
| `onClick` | `(event) => void` | – | Makes the cart a button, for example to open a drawer. Without it the cart renders as content with role img. |
| `buttonProps` | `ButtonHTMLAttributes` | – | Extra attributes for the button, such as aria-expanded and aria-controls for a drawer. |
| `ref` | `RefObject<HTMLButtonElement \| null>` | – | The button, for returning focus when a drawer closes. |
| `className` | `string` | – | Class on the cart. |

### CartFlyButton

Adds to the cart on press, confirms in place and launches a copy of the product photo. The copy lifts off its card, crops to a rounded square, arcs up and drops into the bag from above. Both labels share one grid cell, so Added never changes the button's width; a press during the confirmation redraws the tick and restarts its timer.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | – | Product name, used in the accessible name (Add to cart, Linen throw) and the announcement. |
| `image` | `string` | – | Image URL for the copy. Defaults to the currentSrc of the image inside the source, which is already decoded. |
| `sourceRef` | `RefObject<HTMLElement \| null>` | – | Element the copy starts from. Defaults to the [data-cart-fly-source] inside the closest [data-cart-fly-item], then to the button. |
| `quantity` | `number` | `1` | Items each press adds. |
| `label` | `string` | `"Add to cart"` | Text at rest. |
| `addedLabel` | `string` | `"Added"` | Text while confirming. |
| `confirmFor` | `number` | `1600` | How long Added stays, in ms. |
| `variant` | `"primary" \| "secondary"` | `"primary"` | A filled button, or a quiet bordered one for dense grids. |
| `onAdd` | `() => void` | – | Called after each press, for updating your own cart lines. |
| `disabled` | `boolean` | `false` | Disables the button, for example when the product is sold out. |
| `className` | `string` | – | Class on the button. |
| `style` | `CSSProperties` | – | Inline styles on the button. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves between the add buttons and the cart, in document order. |
| Enter / Space | On an add button, adds the product and starts the confirmation. On a cart with onClick, runs it. |

## Accessibility

- Every add is announced in a polite live region with the product and the new count, straight away, without waiting for the copy to land.
- The cart's accessible name carries the landed count, such as Cart, 3 items, so it is never announced ahead of what is shown. Without onClick it is a role img, not a dead button.
- Each add button is named with its product, such as Add to cart, Linen throw. The visible face is hidden from assistive technology so the swap to Added does not rename the button mid press.
- The flying copy, the badge digits and the bag are decorative and hidden from assistive technology.
- Added pairs a drawn tick with a word, so the confirmation never relies on motion or color.

## Motion

- The copy is a fixed, pointer-transparent image in a portal. It starts exactly over the source photo with the same corner radius and lifts a few percent with a growing contact shadow while the photo underneath gives a little, through the individual scale property so its own transform is untouched. The copy then follows a cubic curve whose first handle rises off the card and whose second hangs above the cart, so it drops into the bag from above.
- Along the way it crops to a centered square and rounds into a chip in its own pixels, shrinks faster early than late, tilts a few degrees toward its direction of travel and straightens before landing. Travel time grows gently with distance, from about 0.58 to 0.86 seconds.
- At 93 percent of the flight the cart catches it: spring impulses dip the bag, squash it on its base, rock it to alternating sides and pop the badge. Impulses add to the current velocity, so rapid adds stack instead of restarting.
- The badge scales in from 40 percent on the first item. Its digits roll on odometer wheels keyed by place, so 9 to 10 rolls the ones and grows a tens column on a morph spring.
- The button's label crossfades with a short rise and blur, and the tick draws itself. A press scales the button to 96.5 percent quickly and releases on the shared spring.
- With reduced motion nothing flies: the count updates at once, the badge fades, the bag stays still and the label swaps with a plain fade.

## Responsive behavior

- Copies fly in viewport coordinates, so the cart can sit in a sticky header, a sidebar or a bottom bar and the arc adapts to wherever it is.
- Large mobile photos crop and shrink early in the flight, so they do not sweep across the grid at full size.
- The Added face shares the label's box and the button can be full width in narrow cards without any change in height or width.

## Performance

- The copy moves with a single transform per frame; its crop is a clip-path inset and its shadow a drop-shadow on one small layer, and nothing in the page lays out during a flight.
- The source rectangle, radius and image are read once per press. The copy reuses the source's currentSrc, so no new image is requested.
- Each flight is its own small component and unmounts when it lands; the badge and bag are motion values, so React renders only when the landed count changes.

## Notes for AI

- Use one CartFly around the part of the page that holds both the cart and the buttons, usually the whole shop layout. Mark each card with data-cart-fly-item and its photo with data-cart-fly-source so buttons find their image without refs.
- Keep your real cart state outside and pass count; call your add function from onAdd. The component only animates and announces.
- The copy only flies when both the source and the cart are on screen; otherwise the cart catches at once. That keeps a cart scrolled out of view from receiving an invisible item.
- Leave the cart label short (Bag, Cart) or out. Put the badge on a neutral surface; its ring uses --cart-fly-ring, which defaults to --surface.

## Related

- [Quantity morph](https://uiarc.dev/components/quantity-morph/markdown): An Add button that grows into a quantity stepper while its plus stays under your finger. Digits roll, minus turns into remove at one, the stepper folds back to Add at zero, and presses past the limit are refused with a gentle shake.
- [Confirm morph](https://uiarc.dev/components/confirm-morph/markdown): A destructive button that morphs into an inline confirmation, a spinner, and a result with undo.
- [Animated counter](https://uiarc.dev/components/animated-counter/markdown): Give changing totals a clear sense of movement.

## Also in buttons

- [Button](https://uiarc.dev/components/button/markdown): A clear, responsive action with quiet secondary states.
- [Action button](https://uiarc.dev/components/action-button/markdown): A compact button for frequent toolbar actions.
- [Split button](https://uiarc.dev/components/split-button/markdown): A primary action with a menu of nearby alternatives.
- [Button group](https://uiarc.dev/components/button-group/markdown): Related actions joined into one surface with hairline dividers: a hover highlight glides between segments, the pressed one answers in place, and an attached menu can close the row.
- [Floating button group](https://uiarc.dev/components/floating-button-group/markdown): Separate soft buttons in a quiet tray, with one shared highlight that morphs from button to button as you move, and a pressed state that settles in place.
- [Expanding button group](https://uiarc.dev/components/expanding-button-group/markdown): Icon buttons in a compact group: the one you point at or focus grows to reveal its label while its neighbours slide aside, and an action confirms in place.
- [Copy button](https://uiarc.dev/components/copy-button/markdown): Copy a value with immediate confirmation.
- [Action swap](https://uiarc.dev/components/action-swap/markdown): Swap an action label while preserving its place and intent.
- [Icon morph](https://uiarc.dev/components/icon-morph/markdown): Icons that morph between states: menu to close, play to pause, copy to check, and more.

## Guidance for AI tools

Cart fly: An add to cart button that lifts a copy of the product photo off its card and drops it into the cart along an arc. The bag catches it with a squash and a rolling count, and the button confirms in place without changing width. Follow the declared prop types and do not invent props. Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.

Full library index: https://uiarc.dev/llms.txt
