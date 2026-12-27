# Newsletter Signup

> A newsletter signup framed by the newsletter itself: a stack of recent issues. Subscribing drops the next issue, addressed to the new reader, onto the front of the stack and ticks the reader count up by one.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `animated-counter`, `arsh-motion-tokens`

## When to use

- Use Newsletter Signup when you need a newsletter signup framed by the newsletter itself: a stack of recent issues. Subscribing drops the next issue, addressed to the new reader, onto the front of the stack and ticks the reader count up by one.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Newsletter Signup when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/newsletter-signup
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { NewsletterSignup } from "@/components/arsh/blocks/newsletter-signup";

export function Example() {
  return (
    <NewsletterSignup
      variant="card"
      title="Get the next issue on Friday"
      description="Three links and one short essay on interface craft. Five minutes, once a week."
      privacyNote="No tracking pixels. Unsubscribe with one click."
      readers={{ count: 12480, faces: ["/avatars/jasmine.jpg", "/avatars/daniel.jpg"] }}
      publication={{
        name: "Margins",
        upcoming: {
          number: 149,
          date: "Friday, October 2",
          subject: "Designing for the second visit",
          stories: [
            { title: "Empty states that invite a first step", image: "/photos/reading-chair.jpg", minutes: 5 },
          ],
        },
        recent: [],
      }}
      onSubscribe={async (email) => {
        await fetch("/api/subscribe", { method: "POST", body: JSON.stringify({ email }) });
      }}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `NewsletterVariant` | optional | `inline` puts the copy and form beside the issue stack; `card` is a self-contained card with the stack in a tray on top. |
| `title` | `string` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `placeholder` | `string` | optional | Optional configuration value. |
| `buttonLabel` | `string` | optional | Optional configuration value. |
| `privacyNote` | `ReactNode` | optional | Short line under the form about frequency and privacy. |
| `privacyLink` | `{ label: string; href: string } \| null` | optional | Link after the privacy note. Pass null to hide it. |
| `readers` | `{ count: number; faces: string[] } \| null` | optional | Reader count and up to three faces. The count ticks up by one when someone subscribes. Pass null to hide it. |
| `publication` | `NewsletterPublication \| null` | optional | The issue stack. On success the upcoming issue, addressed to the new reader, lands on top. Pass null for a form without the stack. |
| `onSubscribe` | `(email: string) => void \| Promise<void>` | optional | Called with a valid, trimmed email. Reject to show an error and keep the email; resolve to show the success state. |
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

- Import NewsletterSignup from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
