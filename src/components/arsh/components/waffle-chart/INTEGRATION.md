# Waffle Chart

> A unit chart: every cell is one share of the whole, so parts of a total read as countable squares.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Waffle Chart when you need a unit chart: every cell is one share of the whole, so parts of a total read as countable squares.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Waffle Chart when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/waffle-chart
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { WaffleChart } from "@/components/arsh/components/waffle-chart";

export function Example() {
  const data = [
    { key: "hydro", label: "Hydro", value: 38 },
    { key: "wind", label: "Wind", value: 27 },
    { key: "solar", label: "Solar", value: 19 },
    { key: "nuclear", label: "Nuclear", value: 11 },
    { key: "gas", label: "Gas", value: 5 },
  ];

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <WaffleChart data={data} label="Electricity generation" unit="TWh" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `WaffleCategory[]` | required | Categories in fill order. The first fills from the bottom-left corner, column by column. |
| `label` | `string` | required | What the whole is, such as "Electricity generation, 2023". Names the chart for assistive technology. |
| `unit` | `string` | optional | Unit after each raw value in the tooltip and table, such as "TWh". |
| `formatValue` | `(value: number, category: WaffleCategory) => string` | optional | Optional configuration value. |
| `rows` | `number` | optional | Grid rows. rows × columns cells make the whole; 10 × 10 means one cell per percent. |
| `columns` | `number` | optional | Optional configuration value. |
| `accentKey` | `string \| null` | optional | The category painted in the accent. Pass null to keep every category neutral. Defaults to the first category. |
| `activeKey` | `string \| null` | optional | Controlled focused category. Others dim while one is focused. |
| `defaultActiveKey` | `string \| null` | optional | Optional configuration value. |
| `onActiveChange` | `(key: string \| null) => void` | optional | Optional configuration value. |
| `legend` | `boolean` | optional | Category list with shares that roll to their new value. |
| `decimals` | `number` | optional | Decimal places for shares. |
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

- Import WaffleChart from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
