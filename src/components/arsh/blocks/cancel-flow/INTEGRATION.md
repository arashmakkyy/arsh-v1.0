# Cancel Flow

A three-step subscription cancellation (reason, tailored offer, confirm) that ends in a hold-to-cancel. Each reason maps to a retention offer: 30% off, a one-to-three-month pause, a free month with a note to the product lead, or a downgrade that keeps project history. Reasons, offers, price, resume dates and impacts are sample data in `data.ts`; every action is simulated.

## When to use

- Subscription cancellation in billing settings with a reason step and a retention offer.
- Flows that offer a discount, pause, or downgrade before confirming the cancel.

## When not to use

- A one-step destructive action without offers; use a dialog with hold-to-confirm.
- Choosing a plan rather than leaving; use a plan comparison.
- The billing page itself; use a billing overview.

## Installation

```bash
npx shadcn@latest add @arsh/cancel-flow
```

Installs the block plus the shared `arsh-motion-tokens` registry dependency. The Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { CancelFlow } from "@/components/arsh/blocks/cancel-flow";

export default function CancelPage() {
  return (
    <main>
      <CancelFlow
        onAcceptOffer={(reason, pauseMonths, note) => applyOffer(reason, pauseMonths, note)}
        onCancel={(reason, note) => cancelSubscription(reason, note)}
        onKeepPlan={() => closeFlow()}
      />
    </main>
  );
}
```

## API reference

### CancelFlow

| Prop | Type | Description |
| --- | --- | --- |
| `labels` | `Partial<CancelFlowLabels>` | Override UI strings (plan, steps, buttons, hints). |
| `className` | `string` | Extra classes on the root card. |
| `onAcceptOffer` | `(reason, pauseMonths, note) => void` | Called when an offer is accepted; connect to your discount, pause or plan-change API. |
| `onCancel` | `(reason, note) => void` | Called after the hold completes; connect to your cancel endpoint and feedback store. |
| `onKeepPlan` | `() => void` | Called when the user keeps the plan from the confirm step. |

Edit `REASONS`, `offerFor`, `RESUME` and `IMPACTS` in `data.ts` to match your plans, prices and dates.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | Move between reason cards and select them (wraps around). |
| Home / End | Select the first or last reason; on the pause offer, set the shortest or longest pause. |
| Up / Down, Left / Right | On the pause offer, change the pause length between one and three months. |
| Hold Space / Enter | Hold on the final button to confirm cancellation. |

## Accessibility

- Reasons form a `role="radiogroup"` with `aria-checked` cards and roving tabindex.
- The pause length is a `role="spinbutton"` whose `aria-valuetext` includes the resume date.
- A polite `role="status"` region announces step, offer and outcome changes.
- The hold button describes its 1.2-second hold and works with mouse, touch and keyboard.

## Motion

- Steps slide between reason, offer and confirm, the selection highlight glides with a `layoutId`, and prices roll digit by digit.
- Reduced motion swaps slides for fades and figures change without rolling.

## Responsive & RTL

- Below a 520px container the card goes full-bleed, reason cards drop to one column, the plan badge wraps under the header, and action buttons fill the width.
- Logical properties throughout; arrows and the hold fill mirror under `dir="rtl"`, and prices, dates and email addresses are bidi-isolated.
- Light and dark (`.dark` and `[data-theme="dark"]`) plus all accent presets come from the foundation tokens.

## Notes for AI agents

- Use in billing settings when someone cancels a subscription.
- Connect each offer's accept to your discount, pause or plan-change API, the hold to your cancel endpoint, and the note to your feedback store; all are simulated in the preview.
- Keep keyboard access, reduced-motion support, and both themes intact when adapting the sample data.
