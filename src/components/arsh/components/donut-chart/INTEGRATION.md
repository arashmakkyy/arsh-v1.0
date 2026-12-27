# Donut Chart

> Use a donut chart for a few parts of one whole, when the share of each part matters more than precise comparison.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Donut Chart when you need use a donut chart for a few parts of one whole, when the share of each part matters more than precise comparison.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Donut Chart when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/donut-chart
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { DonutChart } from "@/components/arsh/components/donut-chart";

export function Example() {
  const data = [
    { key: "organic", label: "Organic search", value: 4820 },
    { key: "direct", label: "Direct", value: 3140 },
    { key: "referral", label: "Referral", value: 1960 },
    { key: "social", label: "Social", value: 1240 },
    { key: "email", label: "Email", value: 860 },
  ];

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <DonutChart data={data} label="Visits by source" unit="visits" totalLabel="Total" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `DonutChartDatum[]` | required | Required value. |
| `label` | `string` | required | What the whole is, such as "Visits by source". Names the chart for assistive technology. |
| `unit` | `string` | optional | Unit after values, such as "visits". |
| `formatValue` | `(value: number) => string` | optional | Optional configuration value. |
| `totalLabel` | `string` | optional | Center label at rest, above the total. |
| `size` | `number` | optional | Diameter in pixels. The chart scales down to fit narrower containers. |
| `thickness` | `number` | optional | Ring thickness in pixels. |
| `groupBelow` | `number` | optional | Segments below this share of the total join "Other". |
| `maxSegments` | `number` | optional | The most segments drawn, counting "Other". The smallest parts beyond it are grouped. |
| `otherLabel` | `string` | optional | Optional configuration value. |
| `activeKey` | `string \| null` | optional | Controlled selected segment key. Hover and focus preview other segments without changing it. |
| `defaultActiveKey` | `string \| null` | optional | Optional configuration value. |
| `onActiveChange` | `(key: string \| null) => void` | optional | Optional configuration value. |
| `hiddenKeys` | `string[]` | optional | Controlled hidden segment keys. A hidden segment closes and the rest of the ring redistributes. |
| `defaultHiddenKeys` | `string[]` | optional | Optional configuration value. |
| `onHiddenKeysChange` | `(keys: string[]) => void` | optional | Optional configuration value. |
| `legendAction` | `"toggle" \| "select"` | optional | What clicking a legend row does: show or hide its segment, or pin it as the selected segment. |
| `legend` | `boolean` | optional | The synced legend beside or below the ring. |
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

- Import DonutChart from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
