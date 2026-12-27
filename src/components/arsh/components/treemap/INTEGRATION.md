# Treemap

> Use a treemap for a hierarchy of parts, such as revenue by region, country, and plan, when sizes matter more than exact comparisons.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Treemap when you need use a treemap for a hierarchy of parts, such as revenue by region, country, and plan, when sizes matter more than exact comparisons.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Treemap when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/treemap
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Treemap } from "@/components/arsh/components/treemap";

export function Example() {
  const data = {
    id: "root",
    label: "Revenue",
    children: [
      {
        id: "subscriptions",
        label: "Subscriptions",
        children: [
          { id: "team", label: "Team", value: 420, color: 18 },
          { id: "pro", label: "Pro", value: 310, color: 12 },
          { id: "enterprise", label: "Enterprise", value: 240, color: 24 },
        ],
      },
      {
        id: "services",
        label: "Services",
        children: [
          { id: "onboarding", label: "Onboarding", value: 140, color: 8 },
          { id: "support", label: "Support", value: 90, color: -4 },
        ],
      },
      {
        id: "marketplace",
        label: "Marketplace",
        children: [
          { id: "templates", label: "Templates", value: 120, color: 15 },
          { id: "blocks", label: "Blocks", value: 80, color: 6 },
        ],
      },
    ],
  };

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <Treemap data={data} label="Revenue by product" colorLabel="Growth" formatValue={(value) => "$" + value + "K"} formatColor={(value) => value + "%"} height={320} />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `TreemapNode` | required | The root. Its label names the whole in the first breadcrumb. |
| `label` | `string` | required | What the whole is, such as "Revenue". Names the chart for assistive technology. |
| `formatValue` | `(value: number) => string` | optional | Optional configuration value. |
| `colorLabel` | `string` | optional | Names the shading measure in the tooltip and scale, such as "Growth". Tiles take the hue of their top level branch and grow deeper with the measure. Leave it out to draw every tile at one depth. |
| `formatColor` | `(value: number) => string` | optional | Optional configuration value. |
| `colorDomain` | `[number, number]` | optional | Range of the color measure. Defaults to the range of the leaves. |
| `focus` | `string` | optional | Controlled id of the node that fills the view. |
| `defaultFocus` | `string` | optional | Optional configuration value. |
| `onFocusChange` | `(id: string) => void` | optional | Optional configuration value. |
| `height` | `number` | optional | Height of the tiles in pixels. |
| `emptyLabel` | `string` | optional | Optional configuration value. |
| `ref` | `Ref<HTMLElement>` | optional | Optional configuration value. |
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

- Import Treemap from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
