# Payment Flow — Integration

## When to use
- A payments or checkout landing section explaining authorization and settlement.
- Docs introducing processors, card networks, issuers, fees, payout timing.

## When not to use
- A real checkout form (use a checkout component).
- Explaining post-payment webhooks (use a fanout diagram).

## Overview
An animated explanation of a card payment: authorization (checkout → processor →
card network → issuing bank, approval back) followed by settlement on a second
rail, where the processor fee is deducted and the net payout counts into the
merchant balance. Requires the Arsh foundation tokens, `arsh-motion-tokens`,
and `arsh-brand-icons` (real Stripe/Mastercard marks) in the host app.

## Usage
```tsx
import { PaymentFlow } from "@/components/arsh/payment-flow";

export function PaymentsSection() {
  return (
    <PaymentFlow
      amount={42.5}
      fee={1.53}
      balance={1284.1}
      currency="USD"
      caption="Approved in about a second, paid out the next business day."
    />
  );
}
```

## API reference
- `nodes` — replace any of the five stops (`terminal`, `processor`, `network`,
  `issuer`, `merchant`). A node is `{ label, meta?, detail?, icon?, color? }`;
  `icon` is SVG path data (24×24), an image URL, or a ReactNode. The merchant's
  second line always shows the balance.
- `amount` (42.5), `fee` (1.53), `balance` (1284.1) — charge, processor fee,
  and starting merchant balance. Payout is `amount - fee`; the balance grows by
  the payout every loop.
- `currency` ("USD"), `locale` ("en-US") — money formatting; keep locale fixed
  so server and browser agree.
- `authorizationMs` (1340) — authorization time the step row counts to.
- `labels` — `authorization`, `settlement`, `settlementTime`, `approved` texts.
- `hideSteps` — hide the Authorization/Settlement step row.
- `speed` (1) — pace multiplier; one payment takes about 15s at 1. `0` holds still.
- `paused` — hold the diagram still, easing to rest.
- `accent` — color of the moving amount, active path, and settlement rail.
  Defaults to the accent token (lightened in dark mode). Approval/settled stay
  semantic success.
- `label` — accessible description; built from nodes and amounts when omitted.
- `caption` — visible figcaption under the diagram.
- `className`, `style` — root figure.

## Behavior
- Pure function of time: tap, authorize, approve, settle, pay out, rest, loop.
  The amount chip slips under each node while it is processed; the approval
  chip repaints the path in success on its way back.
- At the processor waypoint the settlement chip crossfades gross → net (the fee
  as cause and effect), then the balance counts up with tabular numerals.
- Hovering a node shows its detail tag and slows the story slightly; pausing
  and speed changes ease instead of jumping. The loop stops off-screen and in
  hidden tabs.
- Below 700px container width the hops stack vertically with the balance top
  end and the settlement rail beside the chain; the step row stacks below 420px.

## Accessibility
- One `role="img"` element whose aria-label tells the whole story (amount,
  hops, approval, fee, payout). Nodes are not controls; nothing enters the tab
  order and hover tags only repeat optional detail.
- State never relies on color alone: status lines read Checking risk, Routed to
  bank, Approved, Cleared, Fee …, Settled; the approval chip carries a check.
- Reduced motion shows a still frame just after the fee: approved at checkout,
  network cleared, bank settled, net amount on its way to the balance.
- 100% logical RTL: the diagram mirrors, Latin labels/amounts stay bidi-isolated.

## Notes for AI agents
- Match `fee`/`amount` to real pricing so the diagram tells the truth, and swap
  processor/network marks via `nodes` for the ones the product uses.
- Keep node labels to one or two words; status lines carry the story.
