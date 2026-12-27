# Hover Card

> A hover card that opens a rich preview after a short delay, with pointer grace to move into the card.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-popover`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Hover Card when you need a hover card that opens a rich preview after a short delay, with pointer grace to move into the card.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Hover Card when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/hover-card
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { HoverCard, HoverCardProfile } from "@/components/arsh/components/hover-card";

export function Example() {
  return (
    <HoverCard
      content={
        <HoverCardProfile
          name="Emma Collins"
          role="Product designer, Payments"
          avatar="/avatars/emma.jpg"
          bio="Designs calm, accessible interfaces for checkout and billing."
          stats={[
            { label: "Projects", value: 12 },
            { label: "Shipped", value: 48 },
          ]}
          meta="Lisbon · 14:30"
        />
      }
    >
      <button type="button" className="text-sm font-medium text-accent">
        @Emma Collins
      </button>
    </HoverCard>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactElement` | required | The trigger, such as a mention button or a link. It must accept a ref and be focusable. |
| `content` | `ReactNode` | required | The preview. `HoverCardProfile` covers people; any read only content works. |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | optional | Optional configuration value. |
| `align` | `"start" \| "center" \| "end"` | optional | Optional configuration value. |
| `openDelay` | `number` | optional | Milliseconds of hover before the first card opens. |
| `closeDelay` | `number` | optional | Milliseconds of grace after the pointer leaves, so it can travel into the card. |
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

- Import HoverCard from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
