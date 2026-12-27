# Activity Heatmap

> A contribution style calendar: one square per day, weeks as columns, with four accent tints for how busy a day was.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Activity Heatmap when you need a contribution style calendar: one square per day, weeks as columns, with four accent tints for how busy a day was.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Activity Heatmap when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/activity-heatmap
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ActivityHeatmap } from "@/components/arsh/components/activity-heatmap";

export function Example() {
  const days = Array.from({ length: 112 }, (_, i) => {
    const date = new Date(2026, 0, 5 + i);
    const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    return { date: key, count: Math.max(0, Math.round(5 + 4 * Math.sin(i / 4) + ((i * 7) % 5) - 2)) };
  });

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <ActivityHeatmap days={days} label="Contributions in the last 16 weeks" period="Jan – Apr 2026" unit={{ one: "contribution", other: "contributions" }} />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `days` | `ActivityDay[]` | required | One entry per day, oldest first. Days missing inside the range count as zero. |
| `label` | `string` | required | Accessible name for the grid, such as "Contributions in 2025". |
| `period` | `string` | required | Finishes the summary line: "1,284 contributions in {period}". |
| `unit` | `{ one: string; other: string }` | optional | Nouns for the count. |
| `thresholds` | `[number, number, number]` | optional | Upper bounds for levels one to three; anything above the last is level four. Defaults to quarters of the busiest day. |
| `weekStartsOn` | `0 \| 1` | optional | Optional configuration value. |
| `selectedDate` | `string \| null` | optional | Optional configuration value. |
| `onSelectDate` | `(date: string) => void` | optional | Optional configuration value. |
| `actions` | `ReactNode` | optional | Controls beside the summary, such as a range switch. |
| `locale` | `string` | optional | Formatting locale. Fixed by default so server and client render the same labels. |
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

- Import ActivityHeatmap from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
