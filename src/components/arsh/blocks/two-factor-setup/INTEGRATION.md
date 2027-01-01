# Two-Factor Setup

A three-step authenticator app setup card: scan a real TOTP QR code (or copy
the setup key), confirm a six-digit code, save backup codes, then a final
enabled state. With no props it is a working demo that checks real codes for
its sample secret.

## When to use

- Turning on authenticator app two-factor from account or workspace security settings.
- Enforced two-factor onboarding for admins after sign-in.
- Re-enrolling a new phone, with fresh backup codes.

## When not to use

- SMS or email one-time codes only: use an OTP input in a sign-in form.
- Passkeys or WebAuthn enrolment, which needs no QR or code step.
- A full security settings page with sessions and password: use security-settings.

## Installation

```bash
npx shadcn@latest add @arsh/two-factor-setup
```

## Usage

```tsx
import { TwoFactorSetup } from "@/components/arsh/blocks/two-factor-setup";

export function SecurityTwoFactor({ setup }: { setup: { secret: string; codes: string[] } }) {
  return (
    <TwoFactorSetup
      issuer="Acme"
      account="dana@acme.com"
      secret={setup.secret}
      backupCodes={setup.codes}
      verifyCode={async (code, signal) => {
        const res = await fetch("/api/2fa/verify", { method: "POST", body: JSON.stringify({ code }), signal });
        return res.ok;
      }}
      onEnable={signal => fetch("/api/2fa/enable", { method: "POST", signal }).then(() => undefined)}
      onDone={() => router.push("/settings/security")}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `issuer` | `string` | `"Northwind"` | Product name written into the otpauth URI and shown in the authenticator entry. |
| `account` | `string` | `"maya@northwind.io"` | Account label written into the otpauth URI, usually the email. |
| `secret` | `string` | `"QK7MR2XD5LVNA3WE"` | Base32 TOTP secret from your server. The QR code and grouped setup key are built from it. |
| `backupCodes` | `string[]` | 8 sample codes | One-time recovery codes from your server, shown in a grid and used for Download and Copy. |
| `verifyCode` | `(code: string, signal: AbortSignal) => Promise<boolean>` | – | Checks the six-digit code on your server. Resolve true to continue, false for the mismatch error, reject for a retry error. Without it the card verifies real TOTP codes for `secret` locally and shows a simulated authenticator entry you can click to fill the code. |
| `onEnable` | `(signal: AbortSignal) => Promise<void> \| void` | – | Called from Turn on after the person confirms they saved the codes. Persist two-factor here; reject to show an inline error. |
| `onCancel` | `() => void` | – | Shows a Cancel button on the first step. |
| `onDone` | `() => void` | – | Called from Done on the enabled state. Without it, Done restarts the demo. |
| `onStepChange` | `(step: "scan" \| "verify" \| "backup" \| "enabled") => void` | – | Fires whenever the step changes, for analytics or routing. |
| `addedLabel` | `string` | `"Added Oct 27, 2026"` | Date label for the authenticator row on the enabled state. |
| `authenticatorMark` | `ReactNode` | – | Override for the Google Authenticator mark shown beside the app names (real mark built in by default). |
| `className` | `string` | – | Class for the card root. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| 0-9 | Types a digit and moves to the next slot. The sixth digit submits. |
| Backspace | Clears the slot, or the previous slot when this one is empty, and moves back. |
| Left / Right, Home / End | Moves between code slots. |
| Cmd/Ctrl + V | Pastes a full code into all six slots from any slot and submits. |
| Enter | Submits a complete code. |
| Tab | Moves through the setup key copy button, slots, checkbox, Download, Copy, Back and the primary action. |

## Accessibility

- The card is a labelled section; each step has its own heading, and inactive steps are inert and hidden from assistive tech.
- The QR code is an SVG with role img and a label naming the issuer and account; the setup key is selectable text with a copy button for people who cannot scan.
- Code slots are a labelled group with per-digit labels, autocomplete one-time-code on the first slot, and aria-invalid plus a role alert message on a mismatch.
- Errors use an icon and text, never color alone. A polite live region announces verification, downloads and whether anything was simulated.
- Moving to the verify step places focus in the first empty slot; the primary button keeps focus across steps.

## Motion

- All steps share one grid cell, so the card never changes size. The outgoing step fades in 100ms; the incoming one fades and slides 12px in the direction of travel.
- The error state changes slot borders and swaps the hint for the message in one crossfade, with no shake.
- The countdown ring drains in sync with the real 30-second TOTP window and only ticks while the verify step is shown.
- Progress segments fill on a 240ms ease-out.
- Reduced motion keeps the crossfades and end states and drops the slide.

## Responsive & RTL

- Fluid up to 34rem. Below a 460px card width the QR shrinks to 112px beside the copy, apps and setup key go full width, and backup codes move to two columns.
- Code slots shrink evenly down to a 360px viewport; the checkbox hit area is offset so its square aligns with the text above.
- Container queries, so it adapts inside dialogs and side panels as well as pages.
- Fully logical RTL: layout mirrors, while the QR, setup key, code slots and backup codes stay LTR and Latin text is bidi-isolated.

## Notes for AI agents

- Use for enabling authenticator app (TOTP) two-factor in account security settings. Pass the server-generated secret and backup codes; never generate secrets in the browser for production.
- Always pass verifyCode in production so the demo's simulated authenticator entry and local check are removed.
- Place it in a settings page or a dialog around 480 to 560px wide; it stacks the QR beside a narrower column below 460px.
- For pairing a device by scanning instead of typing a code, use qr-pairing; for a whole security page with password and sessions, use security-settings.
