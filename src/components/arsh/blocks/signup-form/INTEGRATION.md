# Signup Form

> A multi-step signup form with animated step transitions and validation.

- Type: Block
- Access: Pro
- Dependencies: `motion`
- Registry dependencies: `button`, `checkbox`, `input`, `password-field`, `arsh-motion-tokens`

## When to use

- Use Signup Form when you need a multi-step signup form with animated step transitions and validation.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Signup Form when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/signup-form
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { SignupForm, type SignupDetails } from "@/components/arsh/blocks/signup-form";

export function Example() {
  async function handleSubmit(_details: SignupDetails) {
    await new Promise((resolve) => setTimeout(resolve, 900));
  }
  return (
    <div className="flex h-full w-full items-start justify-center overflow-auto bg-background p-6">
      <div className="w-full max-w-md overflow-hidden rounded-panel border border-border bg-surface">
        <SignupForm
          onSubmit={handleSubmit}
          demoAccount={{ name: "Jasmine Brooks", email: "jasmine@northwind.studio" }}
        />
      </div>
    </div>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onSubmit` | `(details: SignupDetails) => void \| Promise<void>` | optional | Receives the details once every field is valid. Throw to show a submit error. |
| `serverError` | `string \| null` | optional | An error from your API, shown above the submit button. |
| `onProvider` | `(provider: Provider) => void` | optional | Called when someone picks a single sign-on provider. The preview simulates the redirect. |
| `demoAccount` | `{ name: string; email: string }` | optional | Account details filled in when a simulated single sign-on provider returns. |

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

- Import SignupForm from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
