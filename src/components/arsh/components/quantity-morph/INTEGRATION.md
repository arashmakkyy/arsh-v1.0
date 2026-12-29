# Quantity morph

An Add button that grows into a quantity stepper while its plus stays under your finger. Digits roll, minus turns into remove at one, the stepper folds back to Add at zero, and presses past the limit are refused with a gentle shake.

## When to use

- Menus, grocery and takeaway lists, and quick add rows where most items are added once and some adjusted.
- Cart lines where lowering to zero should remove the line in the same control.

## When not to use

- Use number-field for form inputs where people type a value or need decimals.
- Use cart-fly when adding is one tap per item and the feedback belongs to a cart elsewhere on the page.
- Do not use it for settings or counts that are not quantities of a thing, such as seats in a plan; a slider or number-field reads more clearly.

## Installation

```bash
npx shadcn@latest add @arsh/quantity-morph
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` in the host app.

## Usage

```tsx
import { QuantityMorph } from "@/components/arsh/components/quantity-morph";

export function MenuItem({ dish }: { dish: Dish }) {
  const quantity = useCart((state) => state.quantity(dish.id));
  const setQuantity = useCart((state) => state.setQuantity);

  return (
    <li className="menu-row">
      <DishSummary dish={dish} />
      <QuantityMorph
        name={dish.name}
        max={dish.stock}
        value={quantity}
        onValueChange={(next) => setQuantity(dish.id, next)}
        limitMessage={(reason, limit) =>
          reason === "max" ? `Only ${limit} left tonight` : `Minimum ${limit}`
        }
      />
    </li>
  );
}
```

Right-align it in its row. The pill grows toward the leading edge, so the plus stays where the Add button's plus was.

## API reference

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
| `size` | `"sm" \| "md"` | `"md"` | Control height: 32px for dense lists (44px touch target on narrow screens) or 44px. |
| `disabled` | `boolean` | `false` | Disables every control, for example while the cart is saving. |
| `labels` | `Partial<QuantityMorphLabels>` | – | Overrides for accessible names and announcements; `{name}`, `{value}`, `{min}`, and `{max}` placeholders are substituted. |
| `className` | `string` | – | Class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Reaches the Add button, or the quantity once the item is added. The minus and plus buttons are skipped, as in a native number field. |
| Enter / Space | On Add, adds the minimum and moves focus to the quantity. |
| Arrow Up / Arrow Right | Increases by one step. At the limit the press is refused and announced. In RTL, Arrow Left increases. |
| Arrow Down / Arrow Left | Decreases by one step. At the minimum it removes the item and moves focus back to Add, unless removable is false. In RTL, Arrow Right decreases. |
| Page Up / Page Down | Changes the quantity by five steps. |
| Home / End | Jumps to the minimum or the maximum. |
| Delete / Backspace | Removes the item and returns focus to Add. |

## Accessibility

- The component is a group named after the product. Collapsed, it is one button named Add and the product; open, the quantity is a focusable `role="spinbutton"` with `aria-valuenow`, min and max, described by its range.
- Minus is named Decrease or Remove with the product, so the change to a trash icon at the minimum is spoken, and it is tinted with the danger token in addition to the icon change.
- Focus follows the control between states: to the quantity when an item is added and back to Add when it is removed, but only when the change starts inside the control, so a controlled update never steals it.
- Adds, removals, new quantities and refusals are announced in a polite live region. The floating limit note is decorative; its text is announced instead.
- The plus stays pressable at the maximum with `aria-disabled`, so the press can explain the limit instead of doing nothing.

## Motion

- The pill's width springs between the Add face and the stepper when it opens and settles critically damped when it closes. The width is measured from the real faces, animated as a motion value and returned to auto at rest.
- The leaving face steps out of the flow and stays pinned to the trailing edge, where both faces draw the plus, so the icon under the finger never moves or flickers.
- Opening: Add blurs out toward the leading edge, minus slides and scales out from under the plus and the number rises in. Closing reverses it.
- Digits roll on odometer wheels keyed by place value with a feathered window; a new tens column grows on the morph spring. The value slot reserves room for the widest quantity.
- Minus rotates and crossfades into a trash icon at the minimum. Presses land on a soft disc inside each cell instead of scaling the pill.
- A refusal leans the digits toward the wall they hit and settles back within a quarter second. Repeated refusals restart the note.
- With reduced motion the width snaps, faces and icons crossfade, digits change in place and refusals show only the note.

## Responsive & RTL

- The collapsed pill is about 73px and the open stepper about 83px at the small size with a one-digit maximum, so it fits beside a truncated product name at 320px. On narrow screens the small size grows to a 44px touch target.
- The limit note floats above the pill, aligned to its trailing edge, so it never pushes the row or clips at the screen edge in a right-aligned layout.
- Logical properties throughout: in `dir="rtl"` the pill grows toward the inline-start edge, the plus stays at the trailing edge, digits stay left-to-right, and Left/Right arrow keys mirror.

## Notes for AI agents

- Use it in product rows, menus and carts where people add an item and then adjust how many. Keep the quantity in your cart state and pass `value` and `onValueChange`.
- Right-align it in its row. The pill grows toward the leading edge, so the plus stays where the Add button's plus was.
- Set `max` from stock or a per-order limit and word `limitMessage` around the reason, such as Only 3 left tonight.
- Set `removable` to false in a checkout review where removing belongs to a separate action; the stepper then stops at `min`.
- For quantities above 99 or typed entry, use number-field instead.
