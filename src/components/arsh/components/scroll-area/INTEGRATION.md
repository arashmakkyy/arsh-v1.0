# Scroll Area

> A custom scroll area with styled scrollbars and edge fade shadows.

- Type: Component
- Access: Pro
- Dependencies: `tailwind-merge`
- Registry dependencies: None

## When to use

- Use Scroll Area when you need a custom scroll area with styled scrollbars and edge fade shadows.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Scroll Area when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/scroll-area
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ScrollArea } from "@/components/arsh/components/scroll-area";

export function Example() {
  return (
    <>
      <ScrollArea label="Activity log" maxHeight={240} className="rounded-surface border border-border bg-surface shadow-resting">
        <ul className="grid gap-0 divide-y divide-border-subtle">
          {["Emma published a new release", "Marcus merged the checkout refactor", "Jasmine updated the tokens", "Olivia added RTL tests", "Sofia reviewed the pricing page", "Ryan invited two teammates", "Hannah resolved a support thread", "Chloe exported the monthly report"].map((entry) => (
            <li key={entry} className="px-4 py-3 text-sm text-secondary">{entry}</li>
          ))}
        </ul>
      </ScrollArea>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | optional | Optional configuration value. |
| `orientation` | `"vertical" \| "horizontal" \| "both"` | optional | Axes that scroll. Defaults to vertical. |
| `fade` | `number` | optional | Length of the edge fade in px. 0 turns the fades off. |
| `scrollbars` | `"auto" \| "always"` | optional | "auto" shows scrollbars while scrolling or hovering; "always" keeps them visible when content overflows. |
| `hideDelay` | `number` | optional | How long scrollbars linger after scrolling stops, in ms. |
| `maxHeight` | `CSSProperties["maxHeight"]` | optional | Maximum height of the viewport, for vertical areas that should grow with their content. |
| `snap` | `CSSProperties["scrollSnapType"]` | optional | Passed to the viewport's `scroll-snap-type`, for example "x mandatory". Children set their own `scroll-snap-align`. |
| `label` | `string` | optional | Accessible name. The viewport becomes a labelled, focusable region that arrow and page keys scroll. |
| `wheelToHorizontal` | `boolean` | optional | Turns vertical wheel movement into horizontal scrolling for horizontal areas. Defaults to true. |
| `viewportClassName` | `string` | optional | Optional configuration value. |
| `viewportStyle` | `CSSProperties` | optional | Optional configuration value. |
| `viewportRef` | `Ref<HTMLDivElement>` | optional | Optional configuration value. |
| `onScroll` | `(event: UIEvent<HTMLDivElement>) => void` | optional | Optional configuration value. |
| `onEdgeChange` | `(edges: ScrollAreaEdges) => void` | optional | Called when content starts or stops extending past an edge. |

## Keyboard interactions

- Follows native HTML and ARIA keyboard behavior for its interactive elements; focus states use the shared focus token.
- Tab moves focus through interactive controls in document order and Enter or Space activates the focused control where applicable.

## Accessibility

- Uses semantic HTML and ARIA attributes where the interaction requires them.
- Respects the shared focus ring tokens and remains legible across light, dark, and all eight accent presets.

## Motion

- Uses CSS transitions that are disabled or minimized under `prefers-reduced-motion: reduce`.

## Responsive & RTL

- Built with logical utilities and logical CSS properties, so spacing, alignment, and directional motion mirror automatically under `dir="rtl"`.
- Uses fluid widths and container-aware layout so the item composes cleanly inside desktop, tablet, and mobile containers.

## Notes for AI agents

- Import ScrollArea from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
