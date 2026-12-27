# Contact Section

> A contact section in three layouts: a validated form whose card springs into a confirmation, a list of support channels whose detail panel morphs to each channel, and office cards with live local times and open status.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `button`, `copy-button`, `input`, `textarea`, `arsh-motion-tokens`

## When to use

- Use Contact Section when you need a contact section in three layouts: a validated form whose card springs into a confirmation, a list of support channels whose detail panel morphs to each channel, and office cards with live local times and open status.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Contact Section when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/contact-section
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ContactSection } from "@/components/arsh/blocks/contact-section";

export function Example() {
  return (
    <ContactSection
      variant="form"
      title="Talk to our team"
      description="Tell us what you are building and we will reply within one business day."
      email="support@example.com"
      topics={["Sales", "Support", "Partnerships", "Press"]}
      onSubmit={async (message) => {
        await fetch("/api/contact", { method: "POST", body: JSON.stringify(message) });
      }}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `ContactSectionVariant` | optional | `form` validates and morphs into a confirmation, `channels` lists ways to reach you, `offices` shows live local times. |
| `title` | `string` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `email` | `string` | optional | Support email shown beside the form. |
| `topics` | `string[]` | optional | Topics offered in the form. |
| `onSubmit` | `(message: ContactMessage) => void \| Promise<void>` | optional | Called with a valid message. Reject to keep the form and show an error; resolve to show the confirmation. |
| `channels` | `ContactChannel[]` | optional | Optional configuration value. |
| `channel` | `string` | optional | Selected channel (controlled). |
| `defaultChannel` | `string` | optional | Optional configuration value. |
| `onChannelChange` | `(value: string) => void` | optional | Optional configuration value. |
| `offices` | `ContactOffice[]` | optional | Optional configuration value. |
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

- Import ContactSection from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
