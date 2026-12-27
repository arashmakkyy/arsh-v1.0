# Expandable Card

> One morph: the box grows in width and height on the same spring, which never overshoots, so close is the exact mirror of open.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Expandable Card when you need one morph: the box grows in width and height on the same spring, which never overshoots, so close is the exact mirror of open.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Expandable Card when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/expandable-card
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ExpandableCard } from "@/components/arsh/components/expandable-card";

export function Example() {
  return (
    <>
      <div className="flex justify-center">
        <ExpandableCard
          title="Quarterly report"
          description="Updated 2 hours ago"
          width={420}
          expandedWidth={640}
        >
          <div className="grid gap-3 text-sm text-secondary">
            <p>Revenue grew 18% quarter over quarter, driven by annual plan upgrades and expansion in mid-market accounts.</p>
            <p>Retention held steady at 94%, while support response times dropped to under two hours.</p>
          </div>
        </ExpandableCard>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | required | Required value. |
| `description` | `string` | optional | Optional configuration value. |
| `children` | `ReactNode` | required | Required value. |
| `defaultExpanded` | `boolean` | optional | Optional configuration value. |
| `width` | `number` | optional | Collapsed width cap in px. The card is centered and never wider than its container. Fills the container when omitted. |
| `expandedWidth` | `number` | optional | Expanded width cap in px, so the card can grow sideways into more room. Defaults to `width`. |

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

- Import ExpandableCard from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
