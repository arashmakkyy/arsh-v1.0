# Magic Link

A passwordless sign in card where an email with inline validation and typo fixes sends a magic link, and the card crossfades in place to a check your inbox step with a sealing envelope, Gmail and Outlook shortcuts and a resend countdown. Google and GitHub sign in sit above, with their real marks.

## When to use

- Passwordless sign in or sign up by email link, with optional Google and GitHub sign in.
- B2B products that want a work email gate with a clear what happens next screen.
- Replacing a password form to cut sign in friction and reset requests.

## When not to use

- Password plus email sign in or MFA codes; use a sign-in or login block instead.
- One time codes typed into the app; use an OTP input flow.
- Full page marketing sign in layouts with imagery; use a split login layout.

## Installation

```bash
npx shadcn@latest add @arsh/magic-link
```

## Usage

```tsx
import { MagicLink } from "@/components/arsh/blocks/magic-link";

export function SignInPage() {
  return (
    <MagicLink
      appName="Halden"
      sender="login@halden.app"
      onSendLink={async (email, signal) => {
        const res = await fetch("/api/auth/magic-link", {
          method: "POST",
          body: JSON.stringify({ email, redirectTo: "/dashboard" }),
          signal,
        });
        if (!res.ok) throw new Error("Send failed");
      }}
      onProviderSignIn={(provider) => startSocialSignIn(provider)}
      validateEmail={(email) => (/@(gmail|yahoo)\./i.test(email) ? "Use your work email" : null)}
      termsHref="/terms"
      privacyHref="/privacy"
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `appName` | `string` | `"Halden"` | Product name in the title and the card's accessible name. |
| `sender` | `string` | `"login@halden.app"` | Address the link comes from; shown on the inbox step. |
| `defaultEmail` | `string` | `""` | Prefills the email field. |
| `emailLabel` | `string` | `"Work email"` | Label above the email field. |
| `providers` | `("google" \| "github")[]` | `["google", "github"]` | Social buttons in order; `[]` hides them and the divider. |
| `mailApps` | `("gmail" \| "outlook")[]` | `["gmail", "outlook"]` | Inbox shortcuts; `[]` hides them. |
| `resendAfter` | `number` | `30` | Seconds before the link can be sent again. |
| `expiresInMinutes` | `number` | `15` | Link validity copy on the inbox step (display only). |
| `onSendLink` | `(email, signal) => Promise<void> \| void` | – | Sends the link (first send and resends); throw to show the error state. Omit to simulate. |
| `onProviderSignIn` | `(provider, signal) => Promise<void> \| void` | – | Starts social sign in; throw to show an inline error. Omit to simulate. |
| `onOpenMail` | `(app, email) => void` | – | Handles inbox shortcuts; defaults open Gmail/Outlook in a new tab. |
| `validateEmail` | `(email) => string \| null \| undefined` | – | Extra validation after the format check. |
| `termsHref` / `privacyHref` | `string` | `"#"` | Footer links. |
| `labels` | `Partial<MagicLinkLabels>` | – | Override any UI string. |
| `className` | `string` | – | Class on the root wrapper, which centers the card. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through Google, GitHub, the email field, Send magic link and the footer links; on the inbox step through the inbox shortcuts, Change email and Resend. |
| Enter | Submits the email field. On a typo hint, pressing Enter again sends to the address as typed. |
| Space / Enter | Activates the focused button, including the suggested address in a typo hint. |

## Accessibility

- The card is a labelled region; the hidden step is inert, leaving the tab order and accessibility tree.
- Focus follows the step: the Check your inbox heading takes focus when the link is sent; Change email returns focus to the field with the address selected.
- The field has a real label, `autocomplete="email"` and an email keyboard on touch. Errors set `aria-invalid`, link via `aria-describedby`, announce as alerts, and carry an icon as well as color.
- A polite live region announces sends, resends and simulated actions.
- Resend stays focusable during the countdown (`aria-disabled`), so focus never drops.

## Motion

- Steps crossfade in one grid cell: the old step fades out in 100ms, the new one fades in over 200ms with a 4px rise. Nothing resizes.
- The envelope plays once per send in about 0.8s: the letter drops in, the flap folds shut, a success check settles. It replays on every resend.
- Messages under the field swap inside reserved space; countdown digits tick in tabular numerals.
- Reduced motion drops the rise and envelope travel, rendering the sealed end state.

## Responsive & RTL

- Fills its container up to 400px. Under 480px the padding and corner radius step down.
- Provider and inbox buttons stay in two equal columns down to 320px; long addresses truncate with an ellipsis and keep the full value in a tooltip.
- Logical properties throughout; the card mirrors cleanly in `dir="rtl"` while email addresses stay LTR-isolated.

## Notes for AI agents

- Wire `onSendLink` to your auth provider and pass the `AbortSignal` to `fetch`; throw to show the error state, resolve to advance to the inbox step.
- Hide social sign in with `providers={[]}` for email-only flows; use `validateEmail` to require a work domain.
- Keep it centered on a plain page or in a dialog; it is a self-contained card about 400px wide.
