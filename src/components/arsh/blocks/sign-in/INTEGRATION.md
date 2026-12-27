# Sign In

> A passwordless sign-in block with email, one-time code, and Google, Apple, and GitHub options.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `avatar`, `button`, `input`, `otp-input`, `arsh-motion-tokens`

## When to use

- Use Sign In when you need a passwordless sign-in block with email, one-time code, and Google, Apple, and GitHub options.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Sign In when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/sign-in
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { SignIn, type SignInAccount } from "@/components/arsh/blocks/sign-in";

const accounts: SignInAccount[] = [
  { name: "Maya Chen", email: "maya@northwind.studio", photo: "/avatars/maya.jpg" },
];

export function Example() {
  return <SignIn accounts={accounts} demoCode="482913" />;
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `demoCode` | `string` | optional | The code the simulated email contains. |
| `accounts` | `SignInAccount[]` | optional | Known accounts matched by email local part so they keep their photo and display name. |
| `onSignIn` | `(account: SignInAccount, method: SignInMethod) => void` | optional | Called once the simulated sign in succeeds. |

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

- Import SignIn from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
