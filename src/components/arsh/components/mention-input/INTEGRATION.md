# Mention Input

> A textarea with `@` people and `#` channel mentions. Mentions are atomic: the caret steps over them and one Backspace removes the whole token.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Mention Input when you need a textarea with `@` people and `#` channel mentions. Mentions are atomic: the caret steps over them and one Backspace removes the whole token.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Mention Input when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/mention-input
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { MentionInput } from "@/components/arsh/components/mention-input";

const people = [
  { id: "emma", name: "Emma Collins", role: "Product designer", avatar: "/avatars/emma.jpg" },
  { id: "marcus", name: "Marcus Johnson", role: "Frontend engineer", avatar: "/avatars/marcus.jpg" },
];

const channels = [
  { id: "design", name: "design", description: "Design critiques and reviews", members: 14 },
  { id: "engineering", name: "engineering", description: "Engineering updates", members: 28 },
];

export function Example() {
  return (
    <MentionInput
      aria-label="Message"
      people={people}
      channels={channels}
      placeholder="Write a message. Type @ to mention a person or # for a channel."
      minRows={3}
      maxRows={6}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `MentionValue` | optional | Optional configuration value. |
| `defaultValue` | `MentionValue` | optional | Optional configuration value. |
| `onChange` | `(value: MentionValue) => void` | optional | Optional configuration value. |
| `people` | `MentionPerson[]` | optional | People offered after `@`. Leave it out to turn person mentions off. |
| `channels` | `MentionChannel[]` | optional | Channels offered after `#`. Leave it out to turn channel mentions off. |
| `onMentionAdd` | `(mention: Mention) => void` | optional | Called when a suggestion becomes a mention. |
| `onSubmit` | `(value: MentionValue) => void` | optional | With `submitOnEnter`, Enter submits and Shift+Enter adds a line. |
| `submitOnEnter` | `boolean` | optional | Optional configuration value. |
| `placeholder` | `string` | optional | Optional configuration value. |
| `minRows` | `number` | optional | Optional configuration value. |
| `maxRows` | `number` | optional | The field grows to this many rows, then scrolls. |
| `placement` | `"auto" \| "top" \| "bottom"` | optional | Where suggestions open. `auto` flips above when there is no room below. |
| `maxSuggestions` | `number` | optional | Optional configuration value. |
| `disabled` | `boolean` | optional | Optional configuration value. |
| `name` | `string` | optional | Optional configuration value. |
| `id` | `string` | optional | Optional configuration value. |
| `aria-label` | `string` | optional | Optional configuration value. |
| `aria-describedby` | `string` | optional | Optional configuration value. |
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

- Import MentionInput from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
