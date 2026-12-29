# Wallet Stack

Fan a stack of cards and lift one out to see its activity. A stack of payment cards with real materials and depth: brushed metal, a guilloche black card, frosted glass, and deep color, each with an EMV chip, contactless mark, embossed number, and a light that follows the pointer.

## When to use

- A few payment cards, passes, or memberships where people open one to see its balance and activity.
- Fintech or wallet screens that want a physical card metaphor with realistic materials.

## When not to use

- Use card-stack for generic swipeable content that is not a card wallet.
- Use a plain list or data-grid for many accounts.
- Use expandable-card when one card just needs to grow in place.

## Installation

```bash
npx shadcn@latest add @arsh/wallet-stack
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed automatically as a registry dependency), plus `motion` and `lucide-react`.

## Usage

```tsx
import { WalletStack } from "@/components/arsh/components/wallet-stack";

export function Cards() {
  return (
    <WalletStack
      label="Jordan’s cards"
      cards={[
        { id: "debit", issuer: "Northbank", product: "Everyday debit", lastFour: "4821",
          holder: "Ada Lovelace", expires: "09/29", variant: "metal",
          balance: 2480.5, balanceLabel: "Available",
          transactions: [{ id: "t1", merchant: "Blue Bottle", detail: "Coffee · Today", amount: -6.5 }] },
        { id: "travel", issuer: "Northbank", product: "Travel credit", lastFour: "0917",
          holder: "Ada Lovelace", expires: "03/28", variant: "color", tint: "oklch(42% .15 262)",
          balance: 812.4, balanceLabel: "Spent this month", transactions: [] },
      ]}
      onSelectedChange={(card) => console.log(card?.id)}
    />
  );
}
```

## API reference

### WalletStack

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `cards` (required) | `WalletStackCard[]` | – | Cards in stack order, the first in front. Each card: `id`, `issuer`, `product`, `lastFour`, `holder`, `variant` (`"metal" \| "black" \| "glass" \| "color"`, metal by default), `tint` (any CSS color for the color variant), `expires` (shown as Valid thru), `network` (replaces the built-in fictional Halo mark, or null hides it), `image` (optional artwork under the finish), `balance`, `balanceLabel`, and `transactions` (`{ id, merchant, detail, amount, icon?, avatar? }[]`; amounts negative for spending, positive for money in; avatar replaces the icon for transfers between people). The older `finish` field still works: paper maps to metal, graphite to black, clay and photo to color. |
| `label` | `string` | `"Wallet"` | Heading above the stack, also its accessible name. |
| `currency` | `string` | `"USD"` | ISO currency code for balances and amounts. |
| `locale` | `string` | `"en-US"` | Locale for number formatting. |
| `labels` | `Partial<WalletStackLabels>` | – | Override UI strings (all-cards button, valid-thru caption, keyboard hint, announcements). |
| `onSelectedChange` | `(card: WalletStackCard \| null) => void` | – | Called with the opened card, or null when it goes back into the stack. |
| `className` | `string` | – | Extra class on the root. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | Down or Right brings the next card to the front, Up or Left the previous one (mirrored in RTL). While a card is open they switch the open card. Home and End jump to the first and last card. |
| Enter / Space | Opens the front card into its balance and activity, or puts the open card back. |
| Escape | Puts the open card back into the stack and returns focus to it. |

## Accessibility

- The stack is a labelled group with a described keyboard hint. Only the front card is in the tab order (roving tabindex); each card is a button named by issuer, product, last four digits, position, and balance, with aria-expanded while open.
- The masked digits and decorative artwork are hidden from assistive technology; only the last four digits are read.
- The activity region is inert until a card is open; the header switches from the card count to an All cards button that closes it.
- Cycling and opening are announced in a polite live region, and focus returns to the card when it goes back into the stack.

## Motion

- Every card's placement is one pure function of stack depth, the fan amount, and the open state, so springs, drags, and interruptions all move the same shape. Z order never changes, so cards never pop over one another.
- Hovering fans the stack upward on a no-overshoot spring; the hovered card rises out of the fan and its shadow deepens. The front card tilts up to 5 degrees and a specular highlight follows the pointer.
- Dragging down pushes the front card into the pocket at the bottom and brings the next one forward; dragging up pulls it back. A flick lands one card at a time, clamped past the first and last card.
- Choosing a card lifts it to the top on one critically damped spring while the others tuck into the pocket; its balance counts up and three transactions stagger in. Pull the open card down to put it back, or flick it.
- Only transform and opacity animate. Reduced motion removes travel, tilt, and the count-up; state changes apply instantly.

## Responsive & RTL

- The wallet is min(100%, 18.5rem) wide. Cards keep the ID-1 ratio of 85.6 by 53.98 and every detail is sized in container units, so the card scales as one object; the stage height follows the card height.
- The stage uses touch-action pan-x, so a vertical drag cycles cards while horizontal page gestures still work. An open card switches to touch-action none so it can be pulled down by touch.
- Logical properties throughout: the stack, header, and activity mirror cleanly in `dir="rtl"`, Latin card text stays bidi-isolated, and arrow-key cycling mirrors with direction.

## Notes for AI agents

- Choose it for a few payment cards, passes, or memberships where people open one at a time to see its activity. Use card-stack for generic swipeable content and a plain list for many accounts.
- Pass fully shaped cards including balanceLabel and transactions, and a variant per card so the materials read as different cards. Selection is managed internally and reported through onSelectedChange.
- The network mark is fictional. Never pass real card numbers; only lastFour is shown.
