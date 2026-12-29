# Credit Top-up

A card for buying AI credits. It shows the balance with a 14 day usage chart and how many days are left, three preset packs with bonus badges, a custom amount slider with a live price, auto top-up with a threshold and the saved Visa or Mastercard. When you buy, the new balance rolls in like an odometer.

## When to use

- Selling prepaid AI credits or tokens with volume bonuses.
- A billing settings section where people also manage auto top-up and their card.
- An out of credits moment where the balance, burn rate and a one click refill belong together.

## When not to use

- Subscription plan changes with seats and billing cycles: use a plan picker or live checkout.
- Collecting a new card number: use a card form or a hosted payment element, then pass the saved card here.
- Read-only usage reporting: use a usage meter or a chart.

## Installation

```bash
npx shadcn@latest add @arsh/credit-topup
```

## Usage

```tsx
import { CreditTopup } from "@/components/arsh/blocks/credit-topup";

export function BillingCredits({ workspace }) {
  return (
    <CreditTopup
      balance={workspace.credits}
      usage={workspace.dailyUsage}
      paymentMethods={workspace.cards}
      onPurchase={async (order, signal) => {
        const res = await fetch("/api/credits/purchase", { method: "POST", body: JSON.stringify(order), signal });
        if (!res.ok) throw new Error((await res.json()).message ?? "Payment failed. Try again or change card.");
      }}
      onAutoTopupChange={(settings) =>
        fetch("/api/credits/auto-topup", { method: "PUT", body: JSON.stringify(settings) })
      }
    />
  );
}
```

With no props it runs a simulated purchase for a workspace at 840 credits.

## API reference

### CreditTopup

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `balance` | `number` | – | Current balance in credits, controlled. Any change rolls the numerals. Leave it out and the card keeps its own balance and adds each purchase to it. |
| `defaultBalance` | `number` | `840` | Starting balance when `balance` is left out. |
| `usage` | `CreditUsageDay[]` | Oct 14 to Oct 27, 2026 sample | Daily usage, oldest first: `{ date, credits }`. The last day is today. Drives the bar chart, its hover readout, and the days-left estimate (average of the full days). |
| `packs` | `number[]` | `[1000, 5000, 20000]` | Preset pack sizes in credits, shown as a radio group. Keep it to three for the layout. |
| `pricing` | `CreditPricing` | `$0.01` a credit, +10% from 5,000, +15% from 20,000 | `{ unitPrice, currency, bonusTiers: { min, percent }[] }`. Prices, bonus badges, the total and the per-1,000 rate all derive from it. |
| `range` | `{ min, max, step }` | `{ min: 500, max: 30000, step: 500 }` | Custom amount slider range in credits. A slider value equal to a pack selects that pack. |
| `defaultCredits` | `number` | the second pack | Amount selected on mount. |
| `paymentMethods` | `CreditPaymentMethod[]` | Visa 4242, Mastercard 5454 | Saved cards: `{ id, brand: "visa" \| "mastercard", last4, expires: "MM/YYYY" }`. Change cycles through them. |
| `thresholds` | `number[]` | `[500, 1000, 2500]` | Auto top-up threshold choices. The balance reads as running low below the selected one. |
| `defaultAutoTopup` | `{ enabled, threshold }` | `{ enabled: false, threshold: 1000 }` | Auto top-up settings on mount. |
| `onAutoTopupChange` | `(settings: { enabled, threshold, credits }) => void` | – | Called when auto top-up is switched or its threshold changes. `credits` is the selected amount including bonus. |
| `onPaymentMethodChange` | `(id: string) => void` | – | Called when another saved card is chosen. |
| `onPurchase` | `(order: CreditOrder, signal: AbortSignal) => Promise<void>` | – | Charges the order `{ credits, bonus, total, price, currency, paymentMethodId }`. Resolve once the credits are added; reject with an Error and its message shows with a Try again button. Aborted on unmount. Leave it out to simulate a 1.2s charge. |
| `onPurchased` | `(order: CreditOrder, balance: number) => void` | – | Called after a successful purchase with the new balance. |
| `labels` | `Partial<CreditTopupLabels>` | English defaults | Override any visible string. |
| `className` | `string` | – | Extra class on the card. |

### quoteCredits

`quoteCredits(credits, pricing)` returns `{ credits, bonus, total, price, currency }`. Use it on the server to price the same order with the same pricing object.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the packs, slider, auto top-up switch, threshold, Change and Buy credits. |
| ArrowLeft / ArrowRight | Moves between packs or thresholds and selects as it goes. Home and End jump to the first and last. |
| ArrowLeft / ArrowRight on the slider | Steps the custom amount by the range step. PageUp and PageDown take larger steps. |
| Space | Switches auto top-up. |
| Enter / Space | Buys the selected credits or changes the card. |

## Accessibility

- Packs and thresholds are radio groups with roving focus and labels that read the amount, price and bonus, such as "5,000 credits, $50, 10% bonus".
- Rolling numerals are aria-hidden; a visually hidden copy of each value is read instead, so screen readers never hear partial digits.
- A polite live region announces the charge, the result ("Added 5,500 credits. Nothing was charged.") and errors. Without `onPurchase` it says the checkout is simulated.
- Balance health is an icon plus a label (Running low, Healthy), never color alone. The usage chart is one image with a spoken summary.
- The Buy button stays focusable while processing (`aria-busy`) so keyboard focus is not lost.

## Motion

- After a purchase the balance rolls up odometer style over 0.9s: each digit rolls one way to its target and the lower places take one extra lap. New leading places open their width on a bounce-free spring.
- The total and price roll in 0.24s as the slider moves, in tabular numerals so nothing shifts.
- The pack selection ring and threshold pill glide between options over 0.24s. Status, health and the saved card crossfade (100ms out, 160ms in, 2px rise).
- The card never changes size between idle, processing, done and error.
- Reduced motion: numbers and highlights jump to their end state; crossfades stay as plain fades.

## Responsive & RTL

- Fluid up to 480px. Below about 450px container width the usage chart moves under the balance and stretches full width, padding drops to 16px, and the card chrome (border, radius, surface) drops away.
- Packs stay three across down to 320px; the bonus badge wraps under the price so amounts never truncate.
- Container queries, not viewport queries, so it adapts inside dialogs and sidebars.
- Fully logical layout: in RTL the card mirrors, Latin amounts stay bidi-isolated in correct order, and the slider fill and arrow keys follow the reading direction.

## Notes for AI agents

- Use for usage-based AI products that sell prepaid credits: a billing page section, an out of credits dialog body, or a top-up drawer.
- Keep pricing on the server authoritative: price orders with the exported `quoteCredits` and the same pricing object, never trust the client total.
- Pass `balance` controlled when credits change elsewhere (live usage); the numerals roll on every change, so it doubles as a live balance.
- Wire `onPurchase` to a saved payment method charge (for example a Stripe PaymentIntent with off_session) and throw an Error with a short human message on decline.
