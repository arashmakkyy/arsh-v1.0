# Color Picker

> A color field whose swatch grows into a full picker. Pick saturation and brightness on the area, hue and opacity on the sliders, or type a value in hex, RGB, HSL, or OKLCH; the format button morphs the text between them.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `text-morph`, `arsh-motion-tokens`

## When to use

- Use Color Picker when you need a color field whose swatch grows into a full picker. Pick saturation and brightness on the area, hue and opacity on the sliders, or type a value in hex, RGB, HSL, or OKLCH; the format button morphs the text between them.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Color Picker when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/color-picker
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ColorPicker } from "@/components/arsh/components/color-picker";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <ColorPicker defaultValue="#6366f1" label="Accent" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | optional | Any color the picker can read: hex, rgb(), hsl(), or oklch(). |
| `defaultValue` | `string` | optional | Optional configuration value. |
| `onValueChange` | `(hex: string) => void` | optional | Receives the color as hex, with two alpha digits when it is not opaque. |
| `background` | `string` | optional | The background the color will sit on, for the contrast readout. |
| `label` | `string` | optional | Name shown on the swatch, such as "Accent". |
| `swatches` | `ColorSwatch[]` | optional | Optional configuration value. |
| `defaultSwatches` | `ColorSwatch[]` | optional | Optional configuration value. |
| `onSwatchesChange` | `(swatches: ColorSwatch[]) => void` | optional | Optional configuration value. |
| `maxSwatches` | `number` | optional | Most saved swatches. Saving past it drops the oldest. |
| `defaultFormat` | `ColorFormat` | optional | Optional configuration value. |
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

- Import ColorPicker from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
