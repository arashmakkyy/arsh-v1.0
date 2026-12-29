# Referral card

A give-and-get referral card: copy or share the invite link, invite friends by
email as chips, and watch invites move from invited to signed up to earned,
with the credit total counting up and a milestone reward unlocking.

## When to use

- A referral or invite program in account settings, billing or an onboarding checklist.
- Showing a person what their invites have earned and how close they are to a bonus reward.

## When not to use

- Team member invites with roles and permissions; use a members table.
- Public leaderboards or affiliate payouts with many columns; use a table.

## Installation

```bash
npx shadcn@latest add @arsh/referral-card
```

Requires the Arsh foundation tokens in the host app and the `arsh-brand-icons`
bootstrap item (declared in `registryDependencies`).

## Usage

```tsx
import { ReferralCard } from "@/components/arsh/components/referral-card";

export function Referrals({ me, referrals }) {
  return (
    <ReferralCard
      link={`https://northwind.app/r/${me.code}`}
      reward={20}
      referrals={referrals}
      milestone={{ goal: 5, reward: "3 months free", detail: "Applied to your next invoice" }}
      onShare={(channel, url) => window.open(url, "_blank", "noopener,width=600,height=640")}
      onInvite={(emails, { signal }) =>
        fetch("/api/referrals/invite", { method: "POST", body: JSON.stringify({ emails }), signal }).then((response) => {
          if (!response.ok) throw new Error("Could not send the invites. Nothing was sent.");
        })}
      onMilestone={() => track("referral_milestone_unlocked")}
    />
  );
}
```

Leave `referrals` unset for the simulated sample program.

## API reference

### ReferralCard

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `link` | `string` | `"https://northwind.app/r/emma20"` | Invite link. The domain shows muted and the code in full color; Copy copies the full URL. |
| `reward` | `number` | `20` | Credit each side gets, in whole currency units. Drives the heading, the Earned total and the Earned label on rows. |
| `currency` | `string` | `"USD"` | ISO currency code used to format the reward and the total. |
| `title` | `string` | built from reward | Heading. |
| `description` | `string` | built from reward | One or two lines under the heading. |
| `referrals` | `Referral[]` | sample program | Everyone invited, newest first: `{ id, name?, email, avatar?, stage, invitedAt }`. Counts, milestone and list derive from it. |
| `milestone` | `ReferralMilestone` | `{ goal: 5, reward: "3 months free", detail: "Applied to your next invoice" }` | Paid referrals needed (up to 12 segments drawn), the reward, and an optional line shown once unlocked. |
| `shareMessage` | `string` | – | Text that goes with the link in the X post, LinkedIn share and email body. |
| `maxInvites` | `number` | `10` | Most addresses one send can hold. Extra addresses are refused with a note. |
| `simulate` | `boolean` | `true` without referrals | Plays the sample program once on screen and moves the first address of each simulated send through the stages. |
| `onCopy` | `(link: string) => void` | – | Called after the link is copied. |
| `onShare` | `(channel, url) => void` | – | Called with the channel and a ready share URL. Without it, sharing is simulated and the live region says so. |
| `onInvite` | `(emails, { signal }) => void \| Promise<unknown>` | – | Sends the invites. A rejection keeps the chips and shows the error message. Without it, sending is simulated. |
| `onMilestone` | `(milestone) => void` | – | Called once when paid referrals reach the goal. |
| `labels` | `Partial<ReferralCardLabels>` | English | Override any UI string (i18n). |
| `className` | `string` | – | Class on the root element. |

### referralShareUrl

Helper export that builds the share URL for a channel (`"x" | "linkedin" | "email"`),
the same one `onShare` receives: `referralShareUrl(channel, link, message?)`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through Copy, the three share buttons, the email field and Send. |
| Enter, comma, space or Tab | In the email field, turns the typed address into a chip. |
| Enter | In an empty email field, sends the chips. |
| Backspace | In an empty email field, removes the last chip. Each chip also has its own remove button. |
| Cmd/Ctrl + V | Pasting addresses separated by commas, spaces or new lines adds them all. |

## Accessibility

- Share buttons are icon buttons with aria-labels and tooltips; a polite live region reports what happened, including "Simulated, nothing was posted."
- The hint under the email field is a polite status tied to the input with `aria-describedby`; errors set `aria-invalid` and show an alert icon plus text, never color alone.
- Stages are an icon plus a word. The milestone is a progressbar with `aria-valuetext` such as "4 of 5 paid referrals".
- The funnel is a definition list, the people a labelled list.
- While sending, the field turns read only instead of disabled, so keyboard focus stays put.

## Motion

- Numbers roll to their new value in 600ms with tabular numerals, so columns never shift.
- Stage labels, the milestone line, share icons and the hint crossfade once: old out in 100ms, new in over 160ms with a 2px rise, stacked in one grid cell.
- Milestone segments fill from the inline start in 240ms and turn to the success color when unlocked.
- New invites open at the top of the list with a bounce-free height spring (0.24s) inside a fixed-height list, so the card never grows.
- Reduced motion keeps every end state and drops the roll, rise and height travel; the sample program plays twice as fast.

## Responsive & RTL

- The card is fluid up to 560px. Below a 470px card width (container query) the share buttons take their own full row, the milestone line keeps room for two lines, and row emails hide so the date stays visible.
- Long emails truncate with an ellipsis; chips scroll sideways inside a fixed-height field.
- Fully logical layout: in `dir="rtl"` the card mirrors, Latin names, emails, the link and figures stay bidi-isolated in correct order, and milestone segments fill from the right.

## Notes for AI agents

- Derive everything from `referrals`: pass the list from your backend and update it when webhooks report sign-ups and paid conversions.
- Keep `reward`, `currency` and copy consistent with your actual program terms; the heading is built from `reward`.
- Use `referralShareUrl` when you need the same share links elsewhere.
- Only the first address of each simulated send moves through the stages, so the demo stays believable.
