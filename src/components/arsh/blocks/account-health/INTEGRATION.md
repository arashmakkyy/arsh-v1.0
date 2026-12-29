# Account Health

> A customer success card where a health score gauge, a renewal countdown and five sourced signals with sparklines lead into an AI risk summary and one recommended next step.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`
- Registry dependencies: `arsh-brand-icons`

## When to use

- A customer success or account page that needs a score, the signals behind it and a next step.
- Renewal prep views where the countdown and risk drivers matter more than raw metrics.
- Showing an AI written risk summary next to the evidence it was written from.

## When not to use

- Portfolio views across many accounts; use a table with a score column instead.
- Deep metric exploration with axes and ranges; use a full chart.
- Single KPI tiles with no recommendation; use a stat card.

## Installation

```bash
npx shadcn@latest add @arsh/account-health
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout. Installing this item also installs the shared `arsh-brand-icons` logo library it imports.

## Usage

```tsx
import { AccountHealth } from "@/components/arsh/blocks/account-health";

export function CustomerPanel({ account, periods }) {
  return (
    <AccountHealth
      account={account}
      periods={periods}
      summarize={async ({ account, period }, signal) => {
        const res = await fetch("/api/health-summary", {
          method: "POST",
          body: JSON.stringify({ id: account.name, period: period.id }),
          signal,
        });
        return (await res.json()).text;
      }}
      onAction={async (action, { account }, signal) => {
        await fetch("/api/qbr", {
          method: "POST",
          body: JSON.stringify({ account: account.name }),
          signal,
        });
      }}
    />
  );
}
```

With no props it plays a sample Linear Enterprise account.

## API reference

- `account`: customer name, plan, ARR string, optional 24px logo, term start and renewal date.
- `periods`: one entry per time range with score, previous score, signals, summary and action. Keep the same number of trend points in every period so sparklines morph.
- `period` / `defaultPeriod` / `onPeriodChange`: control the selected time range.
- `summarize(input, signal)`: return the full summary text; the card handles thinking, streaming, abort and error states. Omit it to use each period's summary, simulated.
- `onAction(action, input, signal)`: run the recommended action; reject it to show the retry state. Omit it to simulate.
- `model`: name and optional 14px mark credited on the summary. Defaults to Claude Sonnet 5.5 with the Claude mark.
- `asOf`: date the renewal countdown counts from.
- `className`: extra class on the card.

Each signal carries a label, one line of evidence, a headline value, a `good` / `watch` / `risk` status, optional sparkline trend points, and the source's 14px mark with a screen-reader label. Keep five signals or fewer so the card stays one glance.

## Notes for AI agents

- The gauge sweeps and sparklines draw in on first view; switching the time range morphs each sparkline point to point.
- The summary thinks with a shimmering label, then streams in word chunks. The action row stays inert until the summary lands.
- Below 520px card width the sparklines step aside and padding drops to 16px; below 440px the score and renewal stack and the action button goes full width.
- Full keyboard access (Tab, arrow keys in the time range), polite live-region announcements, and reduced-motion end states are built in. Logical RTL layout throughout.
