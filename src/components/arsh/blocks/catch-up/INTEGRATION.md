# Catch Up

A "catch me up" digest card for the moment someone returns. One button reads
Slack, Linear, GitHub and Gmail for the selected range and streams back a
short ranked summary in four sections: Needs you, Decisions made, Shipped and
FYI. Each item is one sentence with its real source mark, the people involved
and a jump link; marking items as read collapses them away.

## When to use

- A home or inbox screen that summarizes what happened across connected tools while the user was away.
- An AI assistant feature that turns hundreds of notifications into a short ranked list with jump links.
- A weekly or daily digest preview inside a product's notification settings.

## When not to use

- A live notification feed where every event matters; use a plain activity list instead.
- A long-form report or meeting summary with paragraphs; use a document view or ai-chat.
- Approving agent actions; use agent-approvals.

## Install

```bash
npx shadcn@latest add @arsh/catch-up
```

Registry dependencies: `arsh-brand-icons` (real Slack / Linear / GitHub /
Gmail / Claude marks). npm dependencies: `lucide-react`, `tailwind-merge`.

## Usage

```tsx
import { CatchUp } from "@/components/arsh/blocks/catch-up";

export function ReturnDigest() {
  return (
    <CatchUp
      generate={async (range, signal) => {
        const response = await fetch(`/api/digest?range=${range}`, { signal });
        if (!response.ok) throw new Error("Gmail did not respond. Try again in a minute.");
        return response.json();
      }}
      counts={{
        "1d": { slack: 31, linear: 9, github: 7, gmail: 3 },
        "3d": { slack: 86, linear: 31, github: 18, gmail: 7 },
        "1w": { slack: 214, linear: 77, github: 44, gmail: 21 },
      }}
      onOpen={(item) => window.open(item.href, "_blank")}
      onMarkRead={(ids) =>
        fetch("/api/digest/read", { method: "POST", body: JSON.stringify({ ids }) })
      }
    />
  );
}
```

With no props it plays a simulated three-day digest once it scrolls into
view; nothing is read from real accounts and the live region says so.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `generate` | `(range: string, signal: AbortSignal) => Promise<CatchUpItem[]>` | – | Builds the digest. Abort when the signal fires (Stop, range change, unmount). Omit for the built-in sample. |
| `ranges` | `CatchUpRange[]` | `1 day, 3 days, 1 week` | Selector options `{ value, label, since }`. The label also fills the button ("Catch up on 3 days"). |
| `range` / `defaultRange` / `onRangeChange` | `string` | second range | Controlled or uncontrolled range. Changing it while a digest shows rebuilds the digest. |
| `counts` | `Record<string, Partial<Record<CatchUpSource, number>>>` | sample counts | Unread updates per source per range, shown before the digest runs and summed in the summary line. |
| `onOpen` | `(item: CatchUpItem) => void` | – | Jump to an item. Without it, `href` opens in a new tab; no `href` shows a simulated notice. |
| `onMarkRead` | `(ids: string[]) => void` | – | Ids marked as read, one at a time or all at once. |
| `model` | `{ name: string; mark?: ReactNode }` | `Claude Haiku 5.5` | Model shown in the footer. |
| `title` | `string` | `"Welcome back"` | Card title. |
| `autoStart` | `boolean` | `true` without `generate` | Run once when the card first scrolls into view. |
| `labels` | `CatchUpLabels` | English | Additive label overrides for every string, section and source unit. |
| `className` | `string` | – | Extra class on the root card. |

### CatchUpItem

`id`, `section` (`"needs-you" | "decisions" | "shipped" | "fyi"`), `source`
(`"slack" | "linear" | "github" | "gmail"`) and one-sentence `text` are
required. Optional: `context` (channel / issue / PR / thread), `when` (short
time label), `people` (`{ name, avatar? }[]`, up to three faces shown) and
`href`.

## Notes for AI agents

- Use for a return or Monday morning moment: rank by whether the reader has to act, Needs you first.
- Keep items to one outcome sentence; put person, channel and time in people, context and when.
- Pass generate for real data; it receives an AbortSignal that fires on Stop, a range change or unmount.
- Sources are Slack, Linear, GitHub and Gmail, drawn with their real marks from arsh-brand-icons.

## Behavior

- Reading state lists each source with its count, a spinner, then a check as
  it finishes; Stop aborts via the `AbortSignal`.
- The digest streams four words every 34ms with a fade; rows reserve height
  behind quiet skeleton bars so nothing shifts.
- Mark as read collapses the row in 200ms; an emptied section disappears and
  the card ends on "You're all caught up" with Start over.
- A polite live region announces reading, digest ready with counts, marked as
  read with the count left, and all caught up. Sections are labelled regions;
  each sentence starts with its source name for screen readers. After marking
  an item read, focus moves to the next item or the footer action.
- Arrow keys move between ranges (RTL-aware); item actions are always
  visible for touch.
- Reduced motion shows the finished digest at once and stops the spinner.
- The card fills its container up to 580px; below 440px container width it
  goes borderless, the range selector wraps under the title, and meta lines
  wrap. Full logical RTL mirroring with bidi-isolated Latin text.
