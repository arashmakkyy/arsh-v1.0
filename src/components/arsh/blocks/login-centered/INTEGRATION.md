# Login Centered

> A centered passwordless login and signup card with email code, passkey, single sign-on options, and terms links.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `button`, `input`, `otp-input`, `arsh-motion-tokens`

## When to use

- Use Login Centered when you need a centered passwordless login and signup card with email code, passkey, single sign-on options, and terms links.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Login Centered when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/login-centered
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { LoginCentered } from "@/components/arsh/blocks/login-centered";

export function Example() {
  return (
    <div className="flex h-full w-full items-center justify-center overflow-auto bg-background p-6">
      <LoginCentered demoCode="482913" demoEmail="maya@northwind.studio" />
    </div>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `demoCode` | `string` | optional | The code the simulated email contains. |
| `fullScreen` | `boolean` | optional | Fill the viewport (100dvh, no frame) when the block is the whole page. |
| `demoEmail` | `string` | optional | The account a simulated passkey or single sign-on resolves to. |
| `termsHref` | `string` | optional | Optional configuration value. |
| `privacyHref` | `string` | optional | Optional configuration value. |
| `onSignIn` | `(email: string, method: LoginMethod, mode: Mode) => void` | optional | Called once the simulated sign in or sign up succeeds. |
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

- Import LoginCentered from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
