# Reactions

> A reaction bar for comments, posts, and release notes. Each pill shows one reaction and how many people chose it; the viewer's own reactions carry the accent.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-popover`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Reactions when you need a reaction bar for comments, posts, and release notes. Each pill shows one reaction and how many people chose it; the viewer's own reactions carry the accent.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Reactions when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/reactions
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Heart, PartyPopper, ThumbsUp } from "lucide-react";
import { Reactions } from "@/components/arsh/components/reactions";

export function Example() {
  return (
    <>
      <div className="flex justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
        <Reactions
          label="Reactions"
          options={[
            { id: "like", label: "Like", icon: ThumbsUp },
            { id: "love", label: "Love", icon: Heart },
            { id: "celebrate", label: "Celebrate", icon: PartyPopper },
          ]}
          defaultValue={[
            { id: "like", count: 12, reacted: true },
            { id: "love", count: 4, reacted: false },
          ]}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `ReactionOption[]` | required | Every reaction the picker offers, in picker order. |
| `value` | `Reaction[]` | optional | Controlled reactions. Pills keep this order, and a reaction whose count reaches zero leaves the bar. |
| `defaultValue` | `Reaction[]` | optional | Optional configuration value. |
| `onValueChange` | `(next: Reaction[], change: { id: string; reacted: boolean }) => void` | optional | Called with the next reactions and the change that produced them. |
| `label` | `string` | optional | Accessible name for the bar. |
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

- Import Reactions from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
