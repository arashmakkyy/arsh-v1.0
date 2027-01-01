# Wallet Card

A compact account view with balance, recent activity, and focused money actions.

## When to use

- A personal or business balance summary with quick send, deposit, swap, and buy actions.
- Dashboards that pair a balance with a small history chart and recent activity.
- Apps with a main and a reserve account shown in one card.

## When not to use

- Use billing-overview for subscription billing and invoices.
- Use wallet-stack for a stack of payment cards.
- Use checkout-flow for paying for an order.

## Installation

```bash
npx shadcn@latest add @arsh/wallet-card
```

## Usage

```tsx
import { WalletCard } from "@/components/arsh/blocks/wallet-card";

export function AccountSummary() {
  return <WalletCard initialBalanceCents={482_150} />;
}
```

## API reference

### WalletCard

A wallet view with two accounts, a scrubbable balance chart, activity search, and send, deposit, swap, and buy panels. All balances, history, and actions are local sample state.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `initialBalanceCents` | `number` | `1_248_032` | Starting balance of the main wallet in cents. The reserve wallet starts at 285,000 cents. |
| `labels` | `Partial<WalletCardLabels>` | — | Overrides for every visible string, for localization. |
| `className` | `string` | — | Extra classes on the card root. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | Move along the balance history via the range input scrubber. |

## Accessibility

- The balance is an aria-live region; hidden balances read as "Balance hidden".
- Action buttons use aria-pressed and aria-controls; focus returns to the action after a submit.
- Amount errors use role="alert" and aria-describedby on the input.

## Motion

- Balances count to the new value over about 0.75s, and the card resizes on a gentle spring.
- Panels swap with a short rise and blur; new activity rows expand in place.
- Reduced motion sets values instantly and disables layout animation.

## Responsive & RTL

- The card is a container query root capped at 660px, so it adapts to its slot, not the viewport.
- At 420px container width padding tightens and controls grow to 44px touch targets; at 280px the wallet switcher drops its label and the footer text shrinks.
- Chart hover scrubbing is mouse only; touch and keyboard use the range input over the chart.
- Layout uses logical properties throughout, so `dir="rtl"` mirrors the card while amounts stay LTR-isolated.

## Notes for AI agents

- Use for a personal or business balance summary with quick money actions.
- Every action is simulated. Replace the sample entries, balances, and submit handling with calls to your ledger, and never trust client amounts.
- Composes Arsh Button, DropdownMenu, Popover, and SegmentedControl patterns.
