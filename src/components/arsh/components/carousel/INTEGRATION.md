# Carousel

> A row of slides people browse by dragging, flicking, a trackpad swipe, the arrow keys, or the controls below it.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Carousel when you need a row of slides people browse by dragging, flicking, a trackpad swipe, the arrow keys, or the controls below it.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Carousel when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/carousel
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Carousel } from "@/components/arsh/components/carousel";

export function Example() {
  return (
    <>
      <Carousel label="Featured stays" slideSize="72%">
        {["Harbour suite", "Garden studio", "Rooftop loft"].map((title, index) => (
          <div key={title} className="flex h-56 flex-col justify-end rounded-surface border border-border bg-surface-raised p-5 shadow-resting">
            <span className="text-xs font-medium text-muted">0{index + 1}</span>
            <h3 className="font-display text-xl font-medium text-foreground">{title}</h3>
          </div>
        ))}
      </Carousel>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the carousel for assistive technology, for example "From the Harbour suites". |
| `children` | `ReactNode` | required | One child per slide. |
| `index` | `number` | optional | Controlled active slide. Pair with `onIndexChange`. |
| `defaultIndex` | `number` | optional | Optional configuration value. |
| `onIndexChange` | `(index: number) => void` | optional | Optional configuration value. |
| `slideSize` | `string` | optional | Width of one slide as a CSS length. Use `cqw` for a share of the carousel width. |
| `slideLabel` | `(index: number, count: number) => string` | optional | Names each slide and its indicator. Defaults to "2 of 5". |
| `interval` | `number` | optional | Milliseconds per slide. Adds a play control that rotates through the slides; rotation pauses on hover, keyboard focus, and drag, and is unavailable with reduced motion. |
| `autoplay` | `boolean` | optional | Starts rotating on mount. Off by default, so motion begins with the viewer. |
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

- Import Carousel from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
