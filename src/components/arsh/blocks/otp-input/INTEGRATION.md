# Otp Input

> A one-time passcode input with per-digit slots, paste and auto-advance support, validation states, and resend handling.

- Type: Block
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Otp Input when you need a one-time passcode input with per-digit slots, paste and auto-advance support, validation states, and resend handling.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Otp Input when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/otp-input
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { OtpInput } from "@/components/arsh/blocks/otp-input";

export function Example() {
  const [code, setCode] = useState("");
  return (
    <div className="flex h-full w-full items-start justify-center bg-background p-8">
      <div className="flex w-full max-w-sm flex-col gap-4 rounded-panel border border-border bg-surface p-6">
        <OtpInput
          label="Verification code"
          description="Enter the 6 digit code we sent to your email."
          error={code.length === 6 && code !== "123456" ? "That code is incorrect. Try 123456." : undefined}
          value={code}
          onChange={setCode}
        />
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {code.length === 6 && code === "123456" ? "Code verified." : `${code.length} of 6 digits entered.`}
        </p>
      </div>
    </div>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `length` | `number` | optional | Optional configuration value. |
| `value` | `string` | optional | Optional configuration value. |
| `onChange` | `(value: string) => void` | optional | Optional configuration value. |
| `label` | `string` | required | Required value. |
| `description` | `string` | optional | Optional configuration value. |
| `error` | `string` | optional | Optional configuration value. |
| `autoFocus` | `boolean` | optional | Optional configuration value. |
| `disabled` | `boolean` | optional | Optional configuration value. |
| `inputMode` | `"numeric" \| "text"` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |

## Keyboard interactions

- Follows native HTML and ARIA keyboard behavior for its interactive elements; focus states use the shared focus token.
- Tab moves focus through interactive controls in document order and Enter or Space activates the focused control where applicable.

## Accessibility

- Uses semantic HTML and ARIA attributes where the interaction requires them.
- Respects the shared focus ring tokens and remains legible across light, dark, and all eight accent presets.

## Motion

- Uses Motion with shared `motionTokens` presets and honors `useReducedMotion()` so spatial movement is replaced with instant or faded state changes.

## Responsive & RTL

- Built with logical utilities and logical CSS properties, so spacing, alignment, and directional motion mirror automatically under `dir="rtl"`.
- Uses fluid widths and container-aware layout so the item composes cleanly inside desktop, tablet, and mobile containers.

## Notes for AI agents

- Import OtpInput from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
