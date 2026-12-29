# Live Checkout

## When to use
Upgrade from a free plan to a paid team plan, paid signup where seats and add-ons change the price, or a self-serve checkout that needs coupons and tax by country.

## When not to use
A physical-goods cart with shipping, a totals-only summary without payment, or plan comparison before choosing.

## Installation
```bash
npx shadcn@latest add @arsh/checkout-live
```
Installs the block plus the `arsh-brand-icons` and `arsh-motion-tokens` registry dependencies. The shared Arsh foundation tokens must already be present in the host app.

## Usage
```tsx
import { CheckoutLive } from "@/components/arsh/blocks/checkout-live";

export function UpgradePage() {
  return (
    <CheckoutLive
      defaultPlan="team"
      defaultSeats={8}
      validateCoupon={(code) => fetch(`/api/coupons/${code}`).then((r) => r.json())}
      onPay={async (order) => {
        const res = await fetch("/api/subscribe", { method: "POST", body: JSON.stringify(order) });
        if (!res.ok) throw new Error("Your card was declined. Try another card.");
      }}
    />
  );
}
```

## API reference
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `plans` | `Plan[]` | sample plans | Plans with id, name, monthly seat price in cents, optional blurb. |
| `addons` | `Addon[]` | sample add-ons | Optional add-ons with a flat monthly price in cents. |
| `countries` | `Country[]` | sample countries | Billing countries with tax rate, tax label, postal pattern and hint. |
| `defaultPlan` | `string` | `"team"` | Plan selected on mount. |
| `defaultSeats` | `number` | `8` | Seats on mount, clamped to 1–500. |
| `defaultBilling` | `"monthly" \| "yearly"` | `"yearly"` | Billing period on mount. |
| `defaultAddons` | `string[]` | `["support"]` | Add-on ids selected on mount. |
| `yearlyDiscount` | `number` | `0.2` | Yearly discount from 0 to 1, shown on the billing toggle. |
| `currency` | `string` | `"USD"` | ISO currency code for every amount. |
| `validateCoupon` | `(code) => CouponResult \| Promise<CouponResult>` | sample rules | Return `{ ok: true, code, percent }` or `{ ok: false, message }`. Sample accepts LAUNCH20 and TEAM10. |
| `onPay` | `(order: CheckoutOrder) => void \| Promise<void>` | – | Charge the order; throw an Error to show its message above the pay button. Without it payment is simulated and card 4000 0000 0000 0002 declines. |
| `labels` | `Partial<CheckoutLabels>` | English | Override any UI string for i18n. |
| `className` | `string` | – | Extra class on the root. |

## Keyboard interactions
Tab moves through express pay, plan, billing, seats, add-ons, fields and pay. Enter submits the form, or applies the coupon from the coupon field. Escape closes the coupon field.

## Accessibility
Plans and billing period are radio groups with `aria-checked`; add-ons are real checkboxes. Errors use `aria-describedby`/`aria-invalid` and a failed submit focuses the first invalid field. Rolling amounts keep the full value in visually hidden text. On success focus moves to the receipt heading; payment errors use `role="alert"`.

## Motion
Every amount rolls digit by digit on the snappy spring; the discount line opens and closes its height on the smooth spring. On success the form fades aside and the summary unfolds into a centred receipt. Reduced motion swaps travel for instant changes.

## Responsive & RTL
Two columns with a sticky summary from 760px of container width; below that the summary sits on top as a collapsible total and plans stack below 520px. The receipt is a single centred column at every width. All spacing uses logical properties, so `dir="rtl"` mirrors the layout while amounts and card fields stay LTR.

## Notes for AI agents
Prices are cents per month; yearly totals derive from `yearlyDiscount`. Keep tax and coupon math on your server and treat client numbers as a preview. Replace the card inputs with your payment provider's hosted fields in production, keeping the layout and validation feedback. Express-pay buttons call `onPay` through the same order payload.
