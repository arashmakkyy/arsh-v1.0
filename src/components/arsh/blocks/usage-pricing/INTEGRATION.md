# Usage Pricing

A pricing calculator that finds your plan as you drag seats and traffic.
Seat and monthly API-request stop-sliders plus a monthly/yearly toggle
recommend a plan, show its features, and break down the estimated cost.

## When to use

- Pricing pages for plans priced by seats plus usage.
- Calculators that should recommend a plan as people move sliders.
- Monthly and yearly toggles where the saving should be visible in the breakdown.

## When not to use

- Use a plan-comparison table for a side-by-side view of fixed tiers.
- Use a usage forecast to project spend for an existing customer.
- Use a billing overview for the settings page of someone already subscribed.

## Installation

```bash
npx shadcn@latest add @arsh/usage-pricing
```

The item depends on `lucide-react`, `motion`, and `tailwind-merge`, plus the
`arsh-motion-tokens` registry item. It expects the Arsh foundation tokens
(`foundation.css`) and the Inter + Geist fonts to be present in the host app.

## Usage

```tsx
import { UsagePricing } from "@/components/arsh/blocks/usage-pricing";

export default function PricingPage() {
  return (
    <main>
      <UsagePricing onStartTrial={(plan) => router.push(`/signup?plan=${plan}`)} />
    </main>
  );
}
```

Plan rates, limits, included usage, overage rates, and features are sample
data in `data.ts` (`PLANS`, `SEAT_STOPS`, `REQUEST_STOPS`). Replace that
table with your own rates and limits; the recommended plan is the first plan
whose seat and request ceilings cover the current slider values.

## API reference

### `UsagePricing`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `labels` | `Partial<UsagePricingLabels>` | English defaults | Override any UI string. Templates use `{amount}`, `{plan}`, `{used}`, `{included}`, `{over}`, `{rate}`, `{seats}`, and `{off}` placeholders. |
| `onStartTrial` | `(plan: string) => void` | — | Called with the recommended plan name when the trial button is pressed. The button also sets local "Trial started" state with an Undo action. |
| `className` | `string` | — | Extra classes on the root section. |

## Keyboard interactions

- Each slider is a focusable `role="slider"` over discrete stops:
  Arrow keys move one stop (mirrored in RTL), `PageUp`/`PageDown` move five
  stops, `Home`/`End` jump to the ends.
- The billing toggle is a radio group; the trial and Undo actions are
  native buttons. All controls show a visible focus ring.

## Accessibility

- The plan card and breakdown are labelled sections tied to their headings
  with `aria-labelledby`.
- Plan changes are announced in a polite live region with the plan name and
  reason.
- The decorative plan meter is `aria-hidden`; the numbers are real text, and
  rolling counters expose their full value to assistive technology.

## Motion

- Prices roll with the animated counter and plan names cross-fade with a
  blur as sliders move; the feature list reflows with layout animation when
  the recommended plan changes.
- Reduced motion drops the layout, roll, and swap animations.

## Responsive & RTL

- At 780px container width and above the plan card sits in its own bordered
  column beside the sliders; below that everything stacks and the card is
  borderless. The block caps at 1060px and clips its own overflow, so it
  fits any page column.
- Layout uses logical properties throughout; sliders, marks, and the
  breakdown mirror in RTL while Latin numerals stay bidi-isolated.

## Notes for AI agents

- Use on a pricing page for seat plus usage based plans.
- Replace the plan table in `data.ts` with real rates and limits, and route
  `onStartTrial` to signup — the built-in state is a demo only.
- Keep the stop arrays sorted ascending; slider marks reference stop
  indexes for the Growth and Scale thresholds.
