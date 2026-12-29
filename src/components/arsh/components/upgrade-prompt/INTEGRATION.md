# Upgrade Prompt

An upgrade nudge for the moment someone hits a limit. It shows a usage meter, a rolling price with a monthly and yearly toggle, three concrete unlocks, and Upgrade or Maybe later. Upgrading leads into a success state with the new limits, and the card never changes size between states.

## When to use

- An AI product that hits a usage limit (credits, generations, seats) and needs a tasteful, conversion-focused nudge.
- A paywall moment inside an app, in a dialog, popover, or inline in place of the blocked result.
- Offering one next plan with a monthly and yearly price.

## When not to use

- Comparing several plans side by side: use a pricing table or plan picker.
- Buying prepaid credits without a plan change: use a credit top-up.
- Passive usage reporting on a billing page: use a usage meter.

## Installation

```bash
npx shadcn@latest add @arsh/upgrade-prompt
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` in the host app.

## Usage

```tsx
import { UpgradePrompt } from "@/components/arsh/components/upgrade-prompt";

export function OutOfCredits({ workspace, onClose, retry }) {
  return (
    <UpgradePrompt
      used={workspace.credits.used}
      limit={workspace.credits.limit}
      resetsOn="Nov 1"
      onUpgrade={async (selection, signal) => {
        const res = await fetch("/api/billing/upgrade", { method: "POST", body: JSON.stringify(selection), signal });
        if (!res.ok) throw new Error((await res.json()).message ?? "Your card was declined. Try another card.");
      }}
      onUpgraded={() => workspace.refresh()}
      onContinue={() => { onClose(); retry(); }}
      onDismiss={() => { fetch("/api/nudges/upgrade/snooze", { method: "POST" }); onClose(); }}
    />
  );
}
```

With no props it shows a Free workspace at 50 of 50 AI credits and simulates the upgrade.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `used` | `number` | `50` | How much of the limit is used. |
| `limit` | `number` | `50` | The current plan's limit. At or over it the meter reads Limit reached; below it, how many are left. |
| `unit` | `string` | `"AI credits"` | What is counted, plural. Used in the title, meter, and announcements. |
| `resetsOn` | `string` | `"Nov 1"` | When the current limit resets. |
| `plan` | `UpgradePlan` | Pro, $20 monthly / $16 yearly, 2,000 credits | `{ name, price: { monthly, yearly }, currency?, limit, features: { id, label }[], limits: { label, value }[] }`. `price.yearly` is the per-month price billed yearly; the saving badge and yearly charge derive from it. Feature labels and limit values accept ReactNode. |
| `interval` | `"monthly" \| "yearly"` | – | Billing interval, controlled. |
| `defaultInterval` | `"monthly" \| "yearly"` | `"yearly"` | Billing interval on mount when uncontrolled. |
| `onIntervalChange` | `(interval) => void` | – | Called when the billing toggle changes. |
| `onUpgrade` | `(selection, signal) => Promise<void>` | – | Starts the upgrade with `{ plan, interval, amount, currency }`, where amount is charged today. Resolve when active; reject with an Error and its message shows under the price with Try again. Aborted on unmount. Omit to simulate a 1.1s upgrade. |
| `onUpgraded` | `(selection) => void` | – | Called once the upgrade succeeded, after the success state shows. |
| `onDismiss` | `() => void` | – | Called by Maybe later; the card shows a reminder with See Pro again. |
| `onContinue` | `() => void` | – | Called by Continue on success. Omit and Continue resets the demo. |
| `title` | `ReactNode` | – | Replaces the limit title. |
| `description` | `ReactNode` | – | Replaces the line under the title. |
| `className` | `string` | – | Extra class on the card. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the billing toggle, Maybe later, and Upgrade, or Continue and See Pro again in the other states. |
| ArrowLeft / ArrowRight | Switches between Monthly and Yearly on the billing toggle (direction-aware in RTL). |
| Enter / Space | Activates the focused button. |

## Accessibility

- The card is a labelled section ("Upgrade to Pro") with a heading, so it reads well inside a dialog or popover.
- The usage bar is `role="meter"` with a value text such as "50 of 50 AI credits used".
- Status is an icon plus a label (Limit reached, 1,950 AI credits left), never color alone.
- A polite live region announces upgrading, success, and errors. Without `onUpgrade` it says the upgrade is simulated and nothing was charged.
- The rolling price is aria-hidden with a plain text copy for screen readers. Inactive states are inert and hidden, so focus never lands on a faded panel.
- Upgrade stays focusable while processing (`aria-busy`) so keyboard focus is not lost.

## Motion

- The usage bar fills on mount and settles to the new limit after the upgrade on a bounce-free spring.
- The price rolls digit by digit between monthly and yearly on a spring, in tabular numerals so nothing shifts.
- Title, description, meter label, and counts crossfade with a 2px rise; panels fade with a 4px rise.
- Every panel shares one grid cell, so the card never changes size between offer, processing, error, success, and reminder, and the buttons stay in place.
- Reduced motion: the bar and price jump to their values; crossfades become plain fades.

## Responsive & RTL

- Fluid up to 440px. Below a 420px viewport padding drops to 20px and the card chrome goes transparent for full-bleed dialog use.
- At narrow widths the billing toggle wraps under the price; feature lines stay single line.
- Buttons sit side by side, Maybe later at its natural width and Upgrade filling the rest; they stack only at very narrow widths.
- Logical properties throughout, so the layout mirrors under `dir="rtl"`; toggle arrow keys follow the writing direction.

## Notes for AI agents

- Show it at the moment of value: when an action is blocked by the limit, not on page load. Put it in a dialog or popover anchored to the blocked control.
- Keep the three features concrete and specific to what the person was just doing.
- The price is display only. Charge the plan and interval on the server; `amount` in the selection is for confirmation copy.
- Pass `onContinue` to close the prompt and retry the blocked action, so upgrading feels like it unblocked them.
- Snooze the nudge in `onDismiss` so it does not reappear on every blocked action.
