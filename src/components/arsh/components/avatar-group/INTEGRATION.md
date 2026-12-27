# Avatar Group

> An overlapping avatar group with a rolling overflow count for extra members.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `avatar`, `arsh-motion-tokens`

## When to use

- Use Avatar Group when you need an overlapping avatar group with a rolling overflow count for extra members.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Avatar Group when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/avatar-group
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { AvatarGroup, type AvatarGroupMember } from "@/components/arsh/components/avatar-group";

const members: AvatarGroupMember[] = [
  { name: "Emma Collins", src: "/avatars/emma.jpg", status: "online" },
  { name: "Marcus Johnson", src: "/avatars/marcus.jpg", status: "offline" },
  { name: "Jasmine Brooks", src: "/avatars/jasmine.jpg" },
  { name: "Daniel Kim", src: "/avatars/daniel.jpg" },
  { name: "Sofia Ramirez", src: "/avatars/sofia.jpg" },
];

export function Example() {
  return <AvatarGroup members={members} max={4} size="md" label="Project members" />;
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `members` | `AvatarGroupMember[]` | required | Required value. |
| `max` | `number` | optional | Optional configuration value. |
| `size` | `"sm" \| "md" \| "lg"` | optional | Optional configuration value. |
| `label` | `string` | optional | Optional configuration value. |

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

- Import AvatarGroup from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
