# Trial Banner

A trial status banner where a ring counts down the days left, the copy names
what the workspace loses, and the upgrade path is one click away. It comes as
a slim banner, a sidebar card or a header pill, shifts to a warning tone in
the last days, has expired and upgraded states, and folds into the pill when
dismissed or snoozed.

## When to use

- A SaaS app with a free trial that needs a quiet, always visible upgrade path.
- Telling a workspace what it loses when the trial ends and nudging harder in
  the last days.
- Showing an expired trial without blocking the app.

## When not to use

- A hard paywall that blocks a feature; use a modal or an upgrade screen.
- Generic announcements or release notes; use a plain banner or toast.
- Usage limits (credits, seats); use a usage meter.

## Installation

```bash
npx shadcn@latest add @arsh/trial-banner
```

Installs the item files plus the `arsh-motion-tokens` and `arsh-brand-icons`
registry dependencies. The Arsh foundation tokens must already be present in
the host app.

## Usage

```tsx
import { TrialBanner } from "@/components/arsh/components/trial-banner";

export function AppTrialBanner({ trial }: { trial: { daysLeft: number; endsAt: string } }) {
  return (
    <TrialBanner
      daysLeft={trial.daysLeft}
      endsAt={trial.endsAt}
      onAddPayment={async (signal) => {
        const res = await fetch("/api/billing/checkout", { method: "POST", signal });
        if (!res.ok) throw new Error("Checkout failed");
        window.location.assign((await res.json()).url);
      }}
      onComparePlans={() => router.push("/pricing")}
      onSnooze={({ until }) => saveSnooze(until)}
      onDismiss={() => saveDismissed()}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"banner" \| "card" \| "pill"` | `"banner"` | Slim top row, sidebar card with feature list, or header pill opening the card in a popover. |
| `plan` | `string` | `"Pro"` | Plan being trialed, used in every line of copy. |
| `daysLeft` | `number` | `9` | Whole days left. `0` or less shows the expired state. |
| `trialDays` | `number` | `14` | Trial length; the ring shows `daysLeft / trialDays`. |
| `endsAt` | `Date \| number \| string` | sample date | When the trial ends, for the date copy. Pass your real end date. |
| `warnAt` | `number` | `3` | Last N days switch to the warning tone naming the end day. |
| `workspace` | `string` | `"Northwind"` | Workspace name in the expired card copy. |
| `features` | `TrialFeature[]` | sample list | What the customer loses: `{ id, label, detail?, icon? }`, 14px marks. |
| `lossSummary` | `string` | `"Okta SSO and 12 seats"` | Short phrase for the banner copy. |
| `onAddPayment` | `(signal: AbortSignal) => Promise<void> \| void` | simulated | Opens checkout. Resolve for the upgraded state; throw for the error state with Try again. |
| `onComparePlans` | `() => void` | simulated note | Opens your plans page. |
| `onManageBilling` | `() => void` | – | Secondary action in the upgraded state. |
| `onDismiss` | `() => void` | – | Persist the dismissal yourself. |
| `onSnooze` | `(snooze: TrialSnooze & { until: Date }) => void` | – | Persist `until`; stop rendering until then. |
| `collapseTo` | `"pill" \| "none"` | `"pill"` | After dismiss/snooze, collapse to the pill or render nothing. |
| `dismissible` / `snoozable` | `boolean` | `true` | Show the dismiss button / snooze menu. |
| `labels` | `Partial<TrialBannerLabels>` | English | Override any UI string for i18n. |
| `className` | `string` | – | Class on the root. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through Compare plans, Add card, Snooze and Dismiss. |
| Enter / Space | Runs the focused action, opens the snooze menu or the pill's card. |
| Arrow up / down | Moves through snooze options; Escape closes menu/popover. |

## Accessibility

- Banner and card are labelled regions ("Pro trial"); the ring is decorative
  and the days are always in the text.
- A polite live region announces billing, snooze and dismiss results, and
  says when an action was simulated.
- Status never relies on color: warning copy names the end day, expired shows
  locks, upgraded a check.
- After dismiss or snooze, focus moves to the trial pill.

## Motion

- The ring arc springs to its new length with no bounce (0.24s); its color
  follows the tone.
- Copy swaps crossfade with a 2px rise over 160ms, so nothing shifts.
- Reduced motion keeps every end state and drops the crossfades and springs.

## Responsive & RTL

- Container query: under 600px the buttons move under the copy, aligned to
  its end edge, and the sub line may take two lines (space reserved).
- The card fills its container up to 340px; the pill popover keeps 12px from
  the viewport edge.
- Logical properties throughout, so `dir="rtl"` mirrors layout, menus and
  popover alignment. Holds at 320px, 390px and desktop without scroll.

## Notes for AI agents

- Pass `daysLeft` and `endsAt` from your billing provider; the component
  never reads the clock itself, so server and client render identically.
- `variant="banner"` above app content, `"card"` at a sidebar bottom,
  `"pill"` in a dense header.
- Keep `lossSummary` to a few words and `features` to three or four rows.
- Persist `onDismiss`/`onSnooze` yourself, then stop rendering until the
  snooze ends. Feature `icon` accepts any 14px mark; real tool logos come
  from the `arsh-brand-icons` registry dependency.
