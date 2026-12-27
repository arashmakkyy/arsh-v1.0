# Stats Band

> A band of animated key statistics with trend, uptime, distribution, and map visuals in plain or divided layouts.

- Type: Block
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Stats Band when you need a band of animated key statistics with trend, uptime, distribution, and map visuals in plain or divided layouts.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Stats Band when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/stats-band
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { StatsBand, type Stat } from "@/components/arsh/blocks/stats-band";

const stats: Stat[] = [
  {
    value: 2_334_000,
    notation: "compact",
    decimals: 1,
    label: "Deploys in the last 12 months",
    detail: "Across 12,400 teams",
    visual: { kind: "trend", values: [141, 148, 139, 162, 171, 184, 196, 203] },
  },
  {
    value: 99.99,
    decimals: 2,
    suffix: "%",
    label: "API uptime over 90 days",
    detail: "Measured every 30 seconds",
    visual: { kind: "uptime", days: [100, 100, 99.24, 100] },
  },
  {
    value: 38,
    suffix: "ms",
    label: "Median response time",
    detail: "At the edge, worldwide",
    visual: { kind: "distribution", bins: [2, 8, 18, 26, 15, 10, 7, 5], max: 160, marker: 38 },
  },
];

export function Example() {
  return (
    <StatsBand
      stats={stats}
      layout="divided"
      title="Fast, steady, and close to everyone"
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `stats` | `Stat[]` | optional | Three or four stats read best. |
| `layout` | `StatsBandLayout` | optional | `plain` lets the stats float on whitespace; `divided` sets them in a hairline grid ruled above and below. |
| `title` | `string` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `duration` | `number` | optional | Seconds each number takes to count up. Defaults to 1.6. |
| `locale` | `string` | optional | Number formatting locale. Fixed by default so server and client agree. |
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

- Import StatsBand from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
