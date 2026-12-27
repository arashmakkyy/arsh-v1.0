# Empty States

> A set of empty-state scenes for no results, offline, caught-up, and not-found moments, each with loading and recovery states.

- Type: Block
- Access: Pro
- Dependencies: `motion`
- Registry dependencies: `button`, `arsh-motion-tokens`

## When to use

- Use Empty States when you need a set of empty-state scenes for no results, offline, caught-up, and not-found moments, each with loading and recovery states.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Empty States when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/empty-states
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { EmptyStates, type EmptyStateScene } from "@/components/arsh/blocks/empty-states";

const scenes: EmptyStateScene[] = [
  {
    id: "search",
    tab: "No results",
    idle: {
      title: "No results for “Q3 roadmap”",
      line: "Try a different search or clear the filters.",
      action: "Clear filters",
    },
    done: {
      title: "12 results found",
      line: "Filters cleared. Showing matches from every owner.",
      action: "Restore filters",
    },
    loading: "Searching…",
    wait: 800,
  },
];

export function Example() {
  return <EmptyStates scenes={scenes} />;
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `scenes` | `EmptyStateScene[]` | optional | Scenes offered in the tab bar. Defaults to four generic empty states. |
| `defaultScene` | `SceneId` | optional | Scene shown on first render. Defaults to the first scene. |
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

- Import EmptyStates from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
