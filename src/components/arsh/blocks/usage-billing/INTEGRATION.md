# Usage Billing

A usage-based billing dashboard: meters against plan limits with projections
and warnings, a cumulative spend chart with a dashed projection to period end
against a budget rule, and a plan card whose upgrade opens a confirm sheet
with prorated charges. Optional spend alerts draw rules on the chart and
invoices download with a spinner-to-check state.

## When to use

Billing settings and usage pages for metered products: showing consumption
against plan limits, projected spend against a budget, and a self-serve
upgrade with prorated charges.

## When not to use

One-off checkout or invoice payment flows (use a payment form), or pure
analytics dashboards without plan limits (use a chart block). For a compact
single-meter summary, a stat card is enough.

## Install

```bash
npx shadcn@latest add @arsh-pro/usage-billing
```

Requires the Arsh foundation tokens (`arsh-foundation`) and motion tokens
(`arsh-motion-tokens`) from the registry. Peer dependencies: `motion`,
`tailwind-merge`.

## Usage

```tsx
import { UsageBilling } from "@/components/arsh/blocks/usage-billing";

export function BillingPage() {
  return (
    <UsageBilling
      onUpgrade={async (plan) => {
        await api.upgradePlan(plan.id); // reject to show the declined message
      }}
      onAlertsChange={(alerts) => api.saveAlerts(alerts)}
      onDownloadInvoice={(invoice) => api.downloadInvoice(invoice.id)}
    />
  );
}
```

Every prop is optional; the defaults reproduce the demo (Pro plan, day 24 of
30, five meters, budget €2,000). Pass `defaultAlerts={[]}` and `invoices={[]}`
to hide those sections, as the demo does.

## API reference

### Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `period` | `BillingPeriod` | Sep 1–30, day 24 | `label`, `startMonth`, `startDay`, `days`, `today` |
| `daily` | `number[]` | sample series | Usage charges per elapsed day |
| `budget` | `number` | `2000` | Dashed rule + label on the chart |
| `meters` | `Meter[]` | five sample meters | `id`, `name`, `unit`, `used`, `limit`, `overage` |
| `plan` | `Plan` | Pro, €249 | `name`, `price`, `limits` by meter id, `perks` |
| `upgrade` | `Plan \| null` | Scale, €699 | `null` hides the upgrade offer |
| `defaultAlerts` | `SpendAlert[]` | two sample alerts | Amount + email/Slack channels |
| `onAlertsChange` | `(alerts) => void` | — | Fires on edit, toggle, add, remove |
| `invoices` | `Invoice[]` | three sample invoices | Number, period, issued, amount, status |
| `payment` | `{ brand, last4, expires }` | Visa ···· 4242 | Shown on the plan card and sheet |
| `onUpgrade` | `(plan) => Promise<void> \| void` | simulated | Resolve to switch plans; reject for declined |
| `onDownloadInvoice` | `(invoice) => Promise<void> \| void` | simulated | Spinner until it resolves, then a check |
| `currency` | `string` | `"EUR"` | ISO currency for all amounts |
| `labels` | `Partial<UsageBillingLabels>` | English | Every visible string |
| `className` | `string` | — | Root element |

Meter units: `requests` and `invocations` format as millions (`8.42M`),
`gigabytes` as TB above 1000 (`1.84 TB`), `minutes` as `3,120 min`, `seats`
as `18 seats`. Projections scale usage by `days / today`; a projected overrun
under 10% warns amber, 10% or more (or seats at 90%+) warns red, with a
triangle icon and words — never color alone.

## Behavior

- The spend line draws in, the projection and budget rule follow; meter bars
  stagger-fill with a pale "projected" segment behind the used segment, and
  shrink when an upgrade raises the limits.
- Hovering or arrow-keying the chart moves a cursor with a day tooltip.
  Alert amounts glide their chart rules while typing; Enter commits and the
  list re-sorts on blur.
- The upgrade sheet is a modal dialog: it traps Tab, focuses its heading,
  closes on Escape (unless paying), and returns focus to the upgrade button.
  Charges prorate over the remaining days including today.
- Without `onUpgrade` / `onDownloadInvoice` the actions are simulated and the
  sheet states that no payment is taken.

## Accessibility

- The chart is an image with a spoken spend/projection/budget summary and a
  keyboard cursor (ArrowLeft/ArrowRight).
- Meters use `role="meter"` with value text including the projection note.
- Invoice status is a dot plus a label; warnings pair icon and text.
- Reduced motion replaces draw-ins and springs with fades.

## Responsive

Container queries drive layout: from 700px the meters span full width with
spend and plan side by side (1.65fr/1fr); below that everything stacks, the
upgrade button grows to 44px, and below 520px invoice period/issued columns
hide. The sheet keeps a 12px viewport margin. RTL mirrors panels and meters
while the chart keeps its time axis left-to-right with bidi-isolated labels.

## Notes for AI agents

- All amounts are in major currency units (euros, not cents); `currency`
  only changes formatting.
- `plan.limits` and `upgrade.limits` are keyed by meter `id`; a missing key
  falls back to the meter's own `limit`.
- Pass `defaultAlerts={[]}` and `invoices={[]}` for the compact
  meters/spend/plan layout; non-empty arrays add those panels below.
- `onUpgrade` must reject (not resolve) to show the declined state; the
  component switches plans itself after a resolve.
- Do not pass `arsh-foundation` as a registry dependency; foundation tokens
  are assumed present in the host app.
