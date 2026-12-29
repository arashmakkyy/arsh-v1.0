# Checkout Summary

An order summary for the last step before payment, with discount lines, a promo
code field that swaps to an applied chip, a rolling total, and a pay button that
moves from idle to processing to paid. Without `item` it renders a sample order
with a simulated `WELCOME10` code and payment — always pass `item` in production.

## When to use

- The last step before a hosted checkout such as a Stripe session redirect.
- A single product purchase with launch discounts or promo codes.
- A pricing page side panel that confirms the final total.

## When not to use

- Use checkout-flow when you collect shipping and card details in the page.
- Use cart-drawer for a cart with several items and quantities.
- Use billing-overview for an existing subscription's invoices and plan.

## Usage

```tsx
import { CheckoutSummary } from "@/components/arsh/blocks/checkout-summary";

export function Checkout() {
  return (
    <CheckoutSummary
      item={{ name: "Arsh Pro", description: "All components and blocks", price: 199, period: "one payment" }}
      adjustments={[{ id: "launch", label: "Launch price", amount: -50, note: "38 of 50 left" }]}
      coupon={{
        onApply: async (code) => {
          const res = await fetch("/api/coupon", { method: "POST", body: JSON.stringify({ code }) });
          return res.json();
        },
      }}
      tax={{ label: "Tax", note: "Calculated at checkout" }}
      form={{ action: "/api/checkout", fields: { plan: "pro" } }}
      payLabel={(total) => `Continue to payment, ${total}`}
    />
  );
}
```

## API reference

### CheckoutSummary

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `CheckoutSummaryItem` | – | Product: `name`, `price`, optional `description`, `period`, `media` (44px tile). Omit for the sample order. |
| `adjustments` | `CheckoutSummaryLine[]` | `[]` | Automatic lines: `id`, `label`, `amount` (negative = discount, tinted), optional `note`. |
| `coupon` | `{ onApply; placeholder? }` | – | Promo field. `onApply` resolves `{ ok: true, code, label?, amount }` or `{ ok: false, message }`. Validate on your server. |
| `tax` | `{ label; rate?; note? }` | – | With `rate` the amount is computed from the discounted subtotal; otherwise `note` (or "Calculated at checkout") is shown. |
| `currency` | `string` | `"$"` | Symbol before amounts. |
| `title` | `string` | `"Order summary"` | Heading and the section's accessible name. |
| `payLabel` | `(total: string) => string` | `` total => `Pay ${total}` `` | Pay button label; receives the formatted total. |
| `onPay` | `() => Promise<void>` | – | Client-side payment. Resolve for success, reject for an error and Try again. |
| `form` | `{ action; fields? }` | – | Posts a native form instead (e.g. a hosted-checkout route); `fields` become hidden inputs. Resets on back-forward cache restore. |
| `secureNote` | `ReactNode` | `"Encrypted payment"` | Line beside the icon under the button. |
| `successLabel` | `string` | `"Paid"` | Button label once `onPay` resolves. |
| `disabled` | `boolean` | `false` | Shows the button but blocks payment. |
| `footnote` | `ReactNode` | – | Small print under the button. |
| `labels` | `Partial<CheckoutSummaryLabels>` | – | Override UI strings (promo code, apply, applied, subtotal, total, processing, try again) for i18n. |
| `className` | `string` | – | Extra class on the root section. |

## Notes for AI agents

- Coupon amounts are positive in `CheckoutCouponResult` and are subtracted; the
  discounted subtotal never goes below zero. Decimals switch to two when any
  amount is fractional.
- Keyboard: Enter in the promo field applies (empty keeps focus); Enter/Space on
  the chip's remove button removes it and returns focus to the field.
- Accessibility: section labelled by `title` with an `h3`; visually hidden promo
  label; errors set `aria-invalid`/`aria-describedby` with a `role="alert"`
  message; the pay button is `aria-live="polite"`; rolling digits are
  `aria-hidden` with visually hidden formatted total text.
- Motion: lines open with a height spring; the promo form swaps to the chip with
  scale and blur; an invalid code shakes for 360ms; reduced motion skips the
  shake, makes lines instant, reduces swaps to fades, and slows the spinner.
- RTL: fully logical layout; amounts and the applied code are bidi-isolated.
