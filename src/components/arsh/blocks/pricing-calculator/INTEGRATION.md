# Pricing Calculator

A seat slider and billing toggle drive plan cards with rolling prices and a moving recommended badge.

## When to use

- Per-seat pricing where showing the exact total for a team size helps people choose.
- Pricing pages with a monthly and yearly toggle and a visible yearly saving.
- Plans with seat caps or volume discounts that are hard to explain in a static table.

## When not to use

- Use usage-pricing when price depends on metered usage rather than seats.
- Use plan-comparison for a feature by feature table across plans.
- Use billing-toggle when you only need the monthly and yearly switch.

## Installation

```bash
npx shadcn@latest add @arsh/pricing-calculator
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed as a registry dependency).

## Usage

```tsx
import { PricingCalculator } from "@/components/arsh/blocks/pricing-calculator";

export function PricingPage() {
  return <PricingCalculator />;
}
```

## API reference

### PricingCalculator

A seat based pricing section. A slider picks team size from fixed seat stops, a billing toggle switches monthly and yearly, and three plan cards update prices, totals, volume discounts, and features live. The recommended plan follows the seat count. Plans and prices are constants in `data.ts`; the trial is simulated. Also the default export.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Extra classes merged onto the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys / Home / End / Page Up / Page Down | Native range input: moves between seat stops. |
| Arrow keys | In the billing toggle, switch between monthly and yearly and move focus with the selection. |
| Enter / Space | Chooses a plan, steps seats with the plus and minus buttons, and starts the trial. |

## Accessibility

- The slider is a native range input labelled "Team size" with `aria-valuetext` such as "20 seats".
- Billing is a radiogroup with roving tabindex; plan buttons use `aria-pressed` for the selected plan.
- Each plan card is labelled by its heading, and each feature list is labelled with the plan name.
- Billing changes, plan picks, and the started trial are announced in a polite live region.

## Motion

- The selection frame and the Recommended badge are shared layout elements that travel between cards on a spring.
- Prices and totals roll digit by digit; changed copy crossfades with a short blur.
- Features that appear or disappear with the seat count open and close in height.
- Reduced motion removes the offsets and blur and sets layout and height transitions to zero.

## Responsive & RTL

- The root is a size container. At 860px and below the three plan cards stack in one column.
- At 560px and below padding shrinks and the controls stack, with the billing toggle full width.
- Logical properties throughout; the slider fill, badge, and savings line mirror cleanly in `dir="rtl"` while Latin prices stay bidi-isolated.

## Notes for AI agents

- Use for per-seat SaaS pricing where the right plan depends on team size and billing period.
- Edit `STOPS`, `PLANS`, `recommend`, and `seatPrice` in `data.ts` to match your pricing. Starter has `maxSeats` 10; picking more shows a limit note and a button to drop back to 10 seats.
- Volume pricing takes $2 off each seat from 25 seats and $4 from 100 on Team and Business.
- Wire the trial button to your signup or checkout; it currently waits 1.1s, then shows "Trial started".
