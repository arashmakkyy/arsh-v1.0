# Comparison Table

> A feature comparison table with sticky headers, a highlighted column, a differences-only toggle, and a stacked mobile layout.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Comparison Table when you need a feature comparison table with sticky headers, a highlighted column, a differences-only toggle, and a stacked mobile layout.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Comparison Table when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/comparison-table
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import {
  ComparisonTable,
  type ComparisonColumn,
  type ComparisonSection,
} from "@/components/arsh/blocks/comparison-table";

const columns: ComparisonColumn[] = [
  { id: "relay", name: "Relay", caption: "$10 per seat", highlight: true },
  { id: "suite", name: "Legacy suite", caption: "$24 per seat" },
];

const sections: ComparisonSection[] = [
  {
    id: "planning",
    title: "Planning",
    rows: [
      { id: "projects", feature: "Projects", values: { relay: "Unlimited", suite: "Up to 50" } },
      {
        id: "roadmaps",
        feature: "Timelines and roadmaps",
        values: { relay: true, suite: { value: "partial", note: "Timeline only" } },
      },
    ],
  },
];

export function Example() {
  return (
    <ComparisonTable
      title="How Relay compares"
      columns={columns}
      sections={sections}
      cta={{ label: "Start free trial", doneLabel: "Trial started" }}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `columns` | `ComparisonColumn[]` | optional | Optional configuration value. |
| `sections` | `ComparisonSection[]` | optional | Optional configuration value. |
| `differencesOnly` | `boolean` | optional | Hide rows where every visible column has the same value (controlled). |
| `defaultDifferencesOnly` | `boolean` | optional | Optional configuration value. |
| `onDifferencesOnlyChange` | `(value: boolean) => void` | optional | Optional configuration value. |
| `compareWith` | `string` | optional | Competitor shown beside yours in the stacked phone layout (controlled). |
| `onCompareWithChange` | `(id: string) => void` | optional | Optional configuration value. |
| `cta` | `{ label: string; href?: string; onClick?: () => void; doneLabel?: string }` | optional | Call to action in your column. |
| `stickyTop` | `number` | optional | Offset for the sticky header, such as the height of a fixed site header. Defaults to 0. |
| `maxHeight` | `number \| string` | optional | Caps the table height and scrolls it inside the block, with the header sticking to its top. |
| `stackBelow` | `number` | optional | Width below which the table stacks into a two column comparison. Defaults to 640. |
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

- Import ComparisonTable from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
