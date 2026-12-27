# Slope Chart

> Use a slope chart to show how several items changed between exactly two moments, and how their order changed.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Slope Chart when you need use a slope chart to show how several items changed between exactly two moments, and how their order changed.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Slope Chart when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/slope-chart
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { SlopeChart } from "@/components/arsh/components/slope-chart";

export function Example() {
  const data = [
    { key: "organic", label: "Organic search", start: 3.8, end: 4.6 },
    { key: "referral", label: "Referral", start: 5.1, end: 6.8 },
    { key: "social", label: "Social", start: 2.4, end: 2.1 },
    { key: "email", label: "Email", start: 4.2, end: 5.4 },
    { key: "paid", label: "Paid ads", start: 3.1, end: 2.7 },
  ];

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <SlopeChart data={data} label="Conversion rate by channel" startLabel="Q1" endLabel="Q2" highlightKey="referral" formatValue={(value) => value.toFixed(1) + "%"} ranks />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `SlopeItem[]` | required | Required value. |
| `label` | `string` | required | What is measured, such as "Conversion rate by channel". Names the chart for assistive technology. |
| `startLabel` | `string` | required | Heading of the first column, such as "Q1". |
| `endLabel` | `string` | required | Heading of the second column, such as "Q2". |
| `formatValue` | `(value: number) => string` | optional | Optional configuration value. |
| `formatChange` | `(change: number, item: SlopeItem) => string` | optional | Formats the change in the tooltip. Defaults to the difference in formatValue's terms. |
| `height` | `number` | optional | Plot height in pixels. Defaults to 44 pixels per item. |
| `highlightKey` | `string \| null` | optional | The item drawn in the accent, such as the one the story is about. |
| `activeKey` | `string \| null` | optional | Controlled item in focus. The others fade while one is in focus. |
| `onActiveChange` | `(key: string \| null) => void` | optional | Optional configuration value. |
| `ranks` | `boolean` | optional | Rank movement beside each end value. |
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

- Import SlopeChart from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
