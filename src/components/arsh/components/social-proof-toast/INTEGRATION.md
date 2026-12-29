# Social proof toast

A stack of social proof notifications for landing and pricing pages, where recent trials, upgrades and verified purchases from people and companies arrive every few seconds. The stack pauses and fans out on hover or focus, and visitors can dismiss any toast. With no props it plays a sample SaaS feed.

## When to use

- Showing recent trials, purchases or upgrades on a landing or pricing page.
- A live activity feed for a launch or waitlist page (people joining, teams upgrading).
- Highlighting verified purchases from known companies near a checkout CTA.

## When not to use

- System feedback after a user action (saved, copied, failed): use toast or undo-toast.
- Inside a signed-in product where activity is not marketing: use an activity feed list.
- When you do not have real events to show; fabricated social proof erodes trust.

## Install

```bash
npx shadcn@latest add @arsh/social-proof-toast
```

Dependencies: `lucide-react`, `motion`. Registry dependencies: `arsh-brand-icons` (real company marks in the sample feed), `arsh-motion-tokens`.

## Usage

```tsx
import { SocialProofToast } from "@/components/arsh/social-proof-toast";
import type { SocialProofEvent } from "@/components/arsh/social-proof-toast";
import { LinearLogo } from "@/components/arsh/lib/brand-icons";

const events: SocialProofEvent[] = [
  { id: "1", name: "Sofia", action: "started a Pro trial", meta: "Madrid", time: Date.now() - 2 * 60_000, avatar: "/people/sofia.jpg" },
  { id: "2", name: "Linear", action: "upgraded to Business", meta: "48 seats", time: Date.now() - 4 * 60_000, logo: <LinearLogo size={18} />, verified: "Verified by Stripe" },
];

export function Landing() {
  return <SocialProofToast events={events} position="bottom-left" limit={6} onShow={(event) => console.log("shown", event.id)} />;
}
```

## API reference

### SocialProofToast

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `events` | `SocialProofEvent[]` | `sampleSocialProofEvents` | The feed, oldest first. |
| `interval` | `number` | `4000` | Milliseconds between toasts. The countdown keeps its remaining time across hover and focus pauses. |
| `initialDelay` | `number` | `800` | Milliseconds before the first toast. |
| `maxVisible` | `number` | `3` | How many toasts stack at once. Older ones fade out from the back. |
| `prefill` | `number` | `0` | How many toasts already show on mount, without an entrance. Useful for previews and screenshots. |
| `position` | `"inline" \| "bottom-left" \| "bottom-right" \| "top-left" \| "top-right"` | `"inline"` | Inline sits in the layout. The corners pin the stack to the viewport, 24px from the edges. Top positions stack downward. |
| `expandOnHover` | `boolean` | `true` | Fans the stack out while it is hovered or holds focus. |
| `loop` | `boolean` | `true` | Starts the feed over when it ends. False stops after the last event. |
| `limit` | `number` | – | Stops after this many toasts in a session, so the page stays calm. |
| `paused` | `boolean` | `false` | Pauses the cycle from outside, for example while a modal or cookie banner is open. |
| `onShow` | `(event: SocialProofEvent) => void` | – | Called each time a toast appears, for impression tracking. |
| `onDismiss` | `(event: SocialProofEvent) => void` | – | Called when a visitor dismisses a toast. |
| `onSelect` | `(event: SocialProofEvent) => void` | – | Makes each toast a button, for example to open pricing or a customer story. |
| `label` | `string` | `"Recent activity"` | Accessible name of the region. |
| `className` | `string` | – | Class on the root region. |

### SocialProofEvent

| Prop | Type | Description |
| --- | --- | --- |
| `id` (required) | `string` | Stable id, used for keys and callbacks. |
| `name` (required) | `string` | A first name or a company, shown in medium weight. |
| `action` (required) | `string` | What they did, read after the name: "started a Pro trial". |
| `meta` | `string` | Short context before the time, such as a city or a seat count. |
| `time` | `Date \| number \| string` | When it happened. Dates render as Just now, 4 min ago, 2 h ago; strings render as is. |
| `avatar` | `string` | Portrait URL for a person. |
| `logo` | `ReactNode` | Company mark rendered at 18px in the round slot when there is no avatar. Initials show when neither is set. |
| `verified` | `boolean \| string` | Check badge with a label. True reads Verified; pass a string such as Verified by Stripe. |

## Keyboard

- Tab moves to the dismiss button of each visible toast. Focus inside the stack pauses it and fans it out.
- Enter / Space dismisses the focused toast, or selects it when `onSelect` is set.
- Escape dismisses the focused toast, or the front one. Focus moves to the next toast.

## Accessibility

- The stack is a labelled region (Recent activity). New toasts are not announced; dismissals are confirmed in a polite status.
- Each dismiss button names the toast it closes, such as "Dismiss: Sofia started a Pro trial".
- Toasts behind the stack limit are aria-hidden and inert. Hover and keyboard focus both pause the cycle.
- The verified state is an icon plus a text label, never color alone. Portraits use empty alt text because the name is in the sentence.

## Motion and responsive

- A new toast rises 16px and fades in at the front while the others step back 10px and scale down 5% each, on a bounce-free spring (visual duration 0.24s). Covered content fades out in 160ms so text never overlaps.
- Hover or focus fans the stack out with the same spring; dismissing fades and slightly shrinks the toast in 160ms.
- Toasts have a fixed 64px height and are 360px wide in a corner; text truncates on one line per row.
- Reduced motion keeps the stack and cycle but drops travel: toasts only fade.
- The cycle pauses off screen (IntersectionObserver) and in background tabs.
- On touch screens the dismiss button is always visible; on pointer devices it appears on hover or keyboard focus.
- RTL: the stack mirrors with logical properties; Latin names, cities and times are bidi-isolated.

## Notes for AI agents

- Use for social proof on marketing, pricing and checkout pages. Feed it real, recent events from your billing or analytics backend; do not invent activity.
- Keep it calm: `interval` 4000 to 8000ms, `limit` around 5 to 8 per session, and pause via `paused` while modals or cookie banners are open.
- For one-off app notifications use toast or toast-stack instead.
- Company marks should be the real brand logos (see `arsh-brand-icons`), rendered at 18px in the round slot.
- `position="inline"` is for docs and previews; on a real page use a corner position.
