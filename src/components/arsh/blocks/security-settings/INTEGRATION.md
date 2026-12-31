# Security Settings

An account security page with guided two-factor setup (scan, verify, backup codes), password change with strength meter, and active sessions you can revoke.

## When to use

- The security tab of account settings with two-factor setup, password change, and sessions.
- Guided TOTP setup that walks through scan, verify, and backup codes.

## When not to use

- General account and workspace settings — use a settings page block.
- Managing developer tokens — use an API keys block.
- The history of security events — use an audit log block.

## Installation

```bash
npx shadcn@latest add @arsh/security-settings
```

## Usage

```tsx
import { SecuritySettings } from "@/components/arsh/blocks/security-settings";

export default function SecurityTab() {
  return (
    <section>
      <SecuritySettings />
    </section>
  );
}
```

## API reference

### SecuritySettings

All props are optional; account, setup key, demo code (246810), backup codes and sessions are sample data by default.

| Prop | Type | Notes |
| --- | --- | --- |
| `account` | `string` | Account email shown in the header and QR step. |
| `setupKey` | `string` | Manual TOTP setup key. |
| `backupCodes` | `string[]` | One-time codes shown after verification. |
| `initialSessions` | `SecuritySession[]` | Active sessions; mark one `current: true`. |
| `lastChanged` | `string` | Password last-changed date label. |
| `onVerifyCode` | `(code: string) => boolean \| Promise<boolean>` | Your TOTP check. Defaults to the demo code. |
| `onUpdatePassword` | `(current, next, signOutOthers) => void \| Promise<void>` | Your password endpoint. |
| `onRevokeSession` | `(session) => void` | Called after a session is revoked. |
| `onSignOutOthers` | `() => void` | Called after the hold-to-confirm completes. |
| `onTwoFactorChange` | `(enabled: boolean) => void` | Called when setup finishes or is disabled. |
| `className` | `string` | Extra classes on the root section. |

## Keyboard interactions

- OTP boxes advance on type, support paste of the full code, Backspace and arrow keys move between boxes.
- Sign out of other sessions is hold-to-confirm: hold Space or Enter for 1.2 seconds.
- All buttons and fields are reachable by Tab with visible focus.

## Accessibility

- Password errors render in a `role="alert"` linked with `aria-describedby` and `aria-invalid`; the field uses `autoComplete="current-password"`.
- After revoking a session, focus moves to the neighbouring Revoke button or the sessions heading.
- A polite live region announces saves, verification and session changes.
- Strength rules announce met / not met to screen readers.

## Motion

- Two-factor steps advance along a rail with a gliding marker.
- Reduced motion uses instant transitions.

## Responsive & RTL

- Below a 640px container backup codes drop to two columns.
- Below 560px the QR code stacks above the setup key and section padding tightens.
- Logical properties throughout; Latin account, key, codes and session details are bidi-isolated.

## Notes for AI agents

- Use as the security tab of account settings.
- Verification, backup code download, password update and session revoke are simulated; connect `onVerifyCode`, `onUpdatePassword`, `onRevokeSession` and `onSignOutOthers` to your APIs.
- Replace the sample account, setup key, QR pattern and sessions with real data from props or a fetch.
