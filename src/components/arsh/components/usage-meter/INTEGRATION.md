# Usage Meter

> Use a usage meter for a fixed allowance, such as storage or seats, when people need to see what takes the space and how close they are to the limit.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Usage Meter when you need use a usage meter for a fixed allowance, such as storage or seats, when people need to see what takes the space and how close they are to the limit.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Usage Meter when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/usage-meter
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { UsageMeter } from "@/components/arsh/components/usage-meter";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
        <UsageMeter
          label="Workspace storage"
          unit="GB"
          limit={50}
          segments={[
            { id: "components", label: "Components", value: 12.4 },
            { id: "blocks", label: "Blocks", value: 6.8 },
            { id: "media", label: "Media", value: 18.2 },
          ]}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | What is measured, such as "Workspace storage". |
| `segments` | `UsageMeterSegment[]` | required | Used amounts in display order. Up to four read clearly. |
| `limit` | `number` | required | The plan limit, in the same unit as the segments. |
| `unit` | `string` | optional | Optional configuration value. |
| `decimals` | `number` | optional | Digits after the decimal point. |
| `freeLabel` | `string` | optional | Optional configuration value. |
| `overLabel` | `string` | optional | Optional configuration value. |
| `warnAt` | `number` | optional | Share of the limit at which the meter warns that it is almost full. |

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

- Import UsageMeter from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
