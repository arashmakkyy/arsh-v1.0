# Quantity morph

> An Add button that grows into a quantity stepper while its plus stays under your finger. Digits roll, minus turns into remove at one, the stepper folds back to Add at zero, and presses past the limit are refused with a gentle shake.

- Type: Component (inputs)
- Access: Arc Pro
- Page: https://uiarc.dev/components/quantity-morph
- Markdown: https://uiarc.dev/components/quantity-morph/markdown
- Source file: `registry/components/quantity-morph/quantity-morph.tsx`
- Dependencies: motion, lucide-react
- Keywords: input, commerce, motion, new, quantity, stepper, add to cart, add button, counter, increment, decrement, plus minus, remove, cart, menu, spinbutton, morph

## When to use

- Menus, grocery and takeaway lists, and quick add rows where most items are added once and some adjusted.
- Cart lines where lowering to zero should remove the line in the same control.

## When not to use

- Use number-field for form inputs where people type a value or need decimals.
- Use cart-fly when adding is one tap per item and the feedback belongs to a cart elsewhere on the page.
- Do not use it for settings or counts that are not quantities of a thing, such as seats in a plan; a slider or number-field reads more clearly.

## Installation

Quantity morph is part of Arc Pro. The live preview is public; the source and install command need Pro.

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
npx shadcn@latest add @uiarc-pro/quantity-morph
```

### Manual

Signed-in Pro members can copy the source from the Manual tab on the docs page.

- Plans: https://uiarc.dev/pricing
- Create a Pro token: https://uiarc.dev/account#pro-access
- Setup guide: https://uiarc.dev/docs/ai#pro-access

## Usage

```tsx
import { QuantityMorph } from "@/components/arc/quantity-morph/quantity-morph";

export function MenuItem({ dish }: { dish: Dish }) {
  const quantity = useCart(state => state.quantity(dish.id));
  const setQuantity = useCart(state => state.setQuantity);

  return (
    <li className="menu-row">
      <DishSummary dish={dish} />
      <QuantityMorph
        name={dish.name}
        max={dish.stock}
        value={quantity}
        onValueChange={next => setQuantity(dish.id, next)}
        limitMessage={(reason, limit) => reason === "max" ? `Only ${limit} left tonight` : `Minimum ${limit}`}
      />
    </li>
  );
}
```

## API reference

### QuantityMorph

An Add button that grows into a quantity stepper. The plus never moves: it is the Add button's icon and then the increment, so repeated taps land in the same place while the pill springs wider and minus slides out from under it. Digits roll on odometer wheels, minus turns into a remove action at the minimum, and the stepper folds back into Add at 0. Presses past the limits are refused with a small shake and a short note.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | – | Quantity, controlled. 0 shows the Add button. |
| `defaultValue` | `number` | `0` | Quantity at first render when uncontrolled. |
| `onValueChange` | `(value: number) => void` | – | Called with every new quantity, including 0 when the item is removed. |
| `min` | `number` | `1` | Smallest quantity in the cart. Add jumps straight to it, and minus at it removes the item. |
| `max` | `number` | `10` | Largest quantity. The value slot reserves room for this many digits, so the pill never resizes while counting. |
| `step` | `number` | `1` | Amount each press adds or removes. Page Up and Page Down move five steps. |
| `removable` | `boolean` | `true` | Whether minus at the minimum removes the item. When false the press is refused with a shake instead, and the stepper never collapses from a press. |
| `name` | `string` | – | Product name, used in accessible names such as Add Seared salmon and Remove Seared salmon, and in announcements. |
| `addLabel` | `string` | `"Add"` | Text on the collapsed button. |
| `limitMessage` | `(reason: "min" \| "max", limit: number) => string` | `"Limit 10 per order" / "Minimum 2"` | Note shown above the pill and announced when a press is refused. |
| `onRefuse` | `(reason: "min" \| "max") => void` | – | Called when a press is refused, for example to log a stock limit. |
| `size` | `"sm" \| "md"` | `"md"` | Control height: 36px for dense lists or 44px. |
| `disabled` | `boolean` | `false` | Disables every control, for example while the cart is saving. |
| `className` | `string` | – | Class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Reaches the Add button, or the quantity once the item is added. The minus and plus buttons are skipped, as in a native number field. |
| Enter / Space | On Add, adds the minimum and moves focus to the quantity. |
| Arrow Up / Arrow Right | Increases by one step. At the limit the press is refused and announced. |
| Arrow Down / Arrow Left | Decreases by one step. At the minimum it removes the item and moves focus back to Add, unless removable is false. |
| Page Up / Page Down | Changes the quantity by five steps. |
| Home / End | Jumps to the minimum or the maximum. |
| Delete / Backspace | Removes the item and returns focus to Add. |

## Accessibility

- The component is a group named after the product. Collapsed, it is one button named Add and the product; open, the quantity is a focusable role="spinbutton" with aria-valuenow, min and max, described by its range.
- Minus is named Decrease or Remove with the product, so the change to a trash icon at the minimum is spoken, and it is tinted with --danger in addition to the icon change.
- Focus follows the control between states: to the quantity when an item is added and back to Add when it is removed, but only when focus was already inside, so a controlled update never steals it.
- Adds, removals, new quantities and refusals are announced in a polite live region. The floating limit note is decorative; its text is announced instead.
- The plus stays focusable and pressable at the maximum with aria-disabled, so the press can explain the limit instead of doing nothing.

## Motion

- The pill's width springs between the Add face and the stepper on the shared morph character when it opens and critically damped when it closes. The width is measured from the real faces, animated as a motion value and returned to auto at rest, so it renders correctly before hydration.
- The leaving face steps out of the flow and stays pinned to the trailing edge, where both faces draw the plus, so the icon under the finger never moves or flickers.
- Opening: Add blurs out to the left, minus slides and scales out from under the plus and the number rises in. Closing reverses it.
- Digits roll on odometer wheels keyed by place value with a feathered window; a new tens column grows on the morph spring. The value slot reserves room for the widest quantity.
- Minus rotates and crossfades into a trash icon at the minimum. Presses land on a soft disc inside each cell instead of scaling the pill.
- A refusal is a velocity impulse on a stiff spring: the digits lean toward the wall they hit and settle back within a quarter second. Repeated refusals restart the note.
- With reduced motion the width snaps, faces and icons crossfade, digits change in place and refusals show only the note.

## Responsive behavior

- The collapsed pill is about 90px and the open stepper about 110px at the small size, so it fits beside a truncated product name at 320px.
- Both hit targets meet 36px at the small size and 44px at the medium size.
- The limit note floats above the pill, aligned to its trailing edge, so it never pushes the row or clips at the screen edge in a right aligned layout.

## Performance

- Digits, the refusal lean and the minus slide are transforms and opacity. The only layout animation is the pill's own width, which is isolated by overflow clip and settles to auto.
- The wheels are motion values rendered once; React renders only when the value, the open state or the note changes.

## Notes for AI

- Use it in product rows, menus and carts where people add an item and then adjust how many. Keep the quantity in your cart state and pass value and onValueChange.
- Right align it in its row. The pill grows toward the leading edge, so the plus stays where the Add button's plus was.
- Set max from stock or a per order limit and word limitMessage around the reason, such as Only 3 left tonight.
- Set removable to false in a checkout review where removing belongs to a separate action; the stepper then stops at min.
- For quantities above 99 or typed entry, use number-field instead.

## Related

- [Number field](https://uiarc.dev/components/number-field/markdown): Enter a bounded number with clear increment controls.
- [Cart fly](https://uiarc.dev/components/cart-fly/markdown): An add to cart button that lifts a copy of the product photo off its card and drops it into the cart along an arc. The bag catches it with a squash and a rolling count, and the button confirms in place without changing width.
- [Animated counter](https://uiarc.dev/components/animated-counter/markdown): Give changing totals a clear sense of movement.

## Also in special inputs

- [Money input](https://uiarc.dev/components/money-input/markdown): A currency field with live grouping, stable width, rolling digits, and minor-unit output.
- [Phone input](https://uiarc.dev/components/phone-input/markdown): A phone field with a country picker, formatting as you type, and E.164 output.
- [Scrub input](https://uiarc.dev/components/scrub-input/markdown): A Figma-style number field: drag the label to scrub, or type values, units, and arithmetic.
- [Tag input](https://uiarc.dev/components/tag-input/markdown): Turn short text values into removable tags.
- [Mention input](https://uiarc.dev/components/mention-input/markdown): A textarea with @people and #channel mentions that act as single tokens, with suggestions at the caret.
- [Shortcut recorder](https://uiarc.dev/components/shortcut-recorder/markdown): Record key combinations into key caps, with conflict warnings, Kbd, and a searchable cheatsheet.

## Guidance for AI tools

Quantity morph: An Add button that grows into a quantity stepper while its plus stays under your finger. Digits roll, minus turns into remove at one, the stepper folds back to Add at zero, and presses past the limit are refused with a gentle shake. Follow the declared prop types and do not invent props. Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.

Full library index: https://uiarc.dev/llms.txt
