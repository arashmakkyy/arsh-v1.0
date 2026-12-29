# Billing Overview

A billing settings page: a plan card that morphs into a plan picker with a monthly or yearly switch and a prorated quote, usage meters that fill when seen, a payment card that edits in place and turns its digits when replaced, and an invoice list with download and pay now. Plan, usage, card, and invoices are simulated.

## When to use

- The billing settings page of a SaaS app.
- Pages that show plan, usage, payment method, and invoices together.
- Plan changes that should happen in place without leaving billing.

## When not to use

- A public pricing page; use a plan comparison or usage pricing block instead.
- The cancellation journey; use a cancel flow instead.
- Showing a single quota elsewhere; use a usage meter instead.

## Installation

```bash
npx shadcn@latest add @arsh/billing-overview
```

Installs the block plus the shared `arsh-motion-tokens` registry dependency. The Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { BillingOverview } from "@/components/arsh/blocks/billing-overview";

export default function BillingPage() {
  return (
    <main>
      <BillingOverview
        onPlanChange={(plan, period, dueToday) => confirmPlan(plan, period, dueToday)}
        onCardSave={(last4, expiry) => saveCard(last4, expiry)}
        onPayInvoice={(invoice) => pay(invoice)}
        onDownloadInvoice={(invoice) => download(invoice)}
      />
    </main>
  );
}
```

## API reference

### BillingOverview

| Prop | Type | Description |
| --- | --- | --- |
| `labels` | `Partial<BillingOverviewLabels>` | Override any UI string (title, section headings, buttons, statuses). |
| `className` | `string` | Extra classes on the root container. |
| `onPlanChange` | `(plan, period, dueToday) => void` | Called after a plan change is confirmed in the picker. |
| `onCardSave` | `(last4, expiry) => void` | Called after a valid replacement card is saved. |
| `onPayInvoice` | `(invoice) => void` | Called when a failed invoice is paid with Pay now. |
| `onDownloadInvoice` | `(invoice) => void` | Called when an invoice download button is pressed. |

Load plan, usage, card, and invoices from your billing provider and connect the callbacks to it; every charge in the preview is simulated.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys, Home / End | Move between plans in the picker. |
| Escape | Closes the plan picker or cancels card editing. |
| Tab / Shift+Tab | Move through the period switch, plan options, card fields, and invoice actions. |

## Accessibility

- The plan picker is a `role="radiogroup"` of `role="radio"` buttons; unavailable plans are disabled with the reason shown.
- The price quote updates in a polite live region, and actions are announced in a status region.
- Usage meters expose `role="progressbar"` with value, min, and max.
- Card fields have labels, `aria-invalid`, and inline error messages.

## Motion

- The plan card morphs into the picker and back inside a region whose height springs; the selected plan highlight and period pill glide with shared layout ids.
- Changing copy rises into place while the old line lifts away; totals roll digit by digit and card digits turn one column at a time.
- Usage bars fill when they scroll into view.
- Reduced motion makes the morph and fills instant.

## Responsive & RTL

- Below 780px container width the plan and payment cards stack (the card artwork collapses to a compact row); below 700px meters go single column and invoice rows wrap.
- Below 480px quote buttons stretch full width, and below 340px the card form fields stack.
- Layout uses logical properties throughout, so `dir="rtl"` mirrors panels, meters, and invoice rows; English sentences, dates, and amounts are bidi-isolated so they never reorder.
- Light and dark (`.dark` / `[data-theme="dark"]`) plus all accent presets resolve from foundation tokens.

## Notes for AI agents

- Use as the billing settings page of a SaaS app.
- Quotes prorate a mid-term change for the days left; switching billing period starts a new period today and credits unused time. Replace this with your provider's preview invoice.
- The invoice list is not virtualized; paginate long billing histories.
- Do not add showcase chrome around the root; it fills its container up to a 1024px content column.
