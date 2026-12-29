# Glass Segmented

A glass segmented control whose liquid indicator stretches between segments and can be dragged and flung.

## When to use

- Switching the view of a photo, map, or media surface.
- A compact filter over imagery, such as day, week, month on a hero chart.

## When not to use

- Plain forms on neutral surfaces. Use a plain segmented control instead.
- More than five options or long labels. Use tabs or a select.

## Installation

```bash
npx shadcn@latest add @arsh/glass-segmented
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` in the host app, plus the `motion` package.

## Usage

```tsx
import { useState } from "react";
import { GlassSegmented } from "@/components/arsh/components/glass-segmented";

export function MapMode() {
  const [mode, setMode] = useState("explore");
  return (
    <GlassSegmented
      label="Map mode"
      value={mode}
      onValueChange={setMode}
      options={[
        { value: "explore", label: "Explore" },
        { value: "drive", label: "Drive" },
        { value: "transit", label: "Transit" },
      ]}
    />
  );
}
```

## API reference

### GlassSegmented

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` (required) | `GlassSegmentedOption[]` | – | Segments: `{ value, label, icon?, badge?, disabled? }`. `badge` shows a small count in the accent color. |
| `label` (required) | `string` | – | Accessible name of the group. |
| `value` | `string` | – | Controlled value. |
| `defaultValue` | `string` | – | Initial value when uncontrolled. Defaults to the first enabled option. |
| `onValueChange` | `(value: string) => void` | – | Called when a segment is chosen by click, keys, or a drag. |
| `size` | `"sm" \| "md"` | `"md"` | 36px or 44px tall. |
| `fullWidth` | `boolean` | `false` | Stretches to the container width with equal segments. |
| `className` | `string` | – | Extra class on the root. |
| `style` | `CSSProperties` | – | Inline styles on the root. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Focus the selected segment. |
| Arrow keys | Select the previous or next segment, wrapping at the ends. |
| Home / End | Select the first or last segment. |

## Accessibility

- The control is a `radiogroup` with a roving tab stop; each segment is a `radio` with `aria-checked`.
- The indicator is decorative SVG and hidden from assistive tech.
- Selection is also shown by label color, not only by the indicator.

## Motion

- Each edge of the indicator has its own spring: the edge facing the travel is quick, the other lags, so the drop stretches and then settles.
- The drop thins as it stretches, like liquid keeping its volume.
- Drag the selected segment and the drop follows with the same liquid lag; on release, velocity is projected to pick where it lands.
- With reduced motion the indicator jumps and dragging tracks directly.

## Responsive & RTL

- `fullWidth` gives equal segments that fill the container at 320px.
- Touch drag uses `touch-action: pan-y`, so vertical scroll still works over the control.
- Layout, arrow keys, and drag direction mirror under `dir="rtl"`; Latin labels are bidi-isolated.

## Notes for AI agents

- Use for two to five short, mutually exclusive views on top of imagery or maps, where the glass reads against the content.
- Use `fullWidth` on mobile or inside a card; keep labels to one or two words.
- Drag only starts on the selected segment, so taps elsewhere stay plain clicks.
