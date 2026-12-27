# Icon Morph

> A family of icons that morph between two states instead of swapping.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Icon Morph when you need a family of icons that morph between two states instead of swapping.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Icon Morph when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/icon-morph
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { IconMorph } from "@/components/arsh/components/icon-morph";

export function Example() {
  const [active, setActive] = useState(false);
  const names = ["menu", "play", "plus", "copy", "theme", "chevron", "bell", "heart"] as const;

  return (
    <>
      <div className="grid justify-items-center gap-4 rounded-surface border border-border bg-surface p-6 shadow-resting">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {names.map((name) => (
            <IconMorph key={name} name={name} state={active} size={24} />
          ))}
        </div>
        <button type="button" onClick={() => setActive((value) => !value)} className="rounded-control border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground">
          Toggle state
        </button>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `state` | `boolean` | optional | The second state of the icon. menu: close, play: pause, plus: check, copy: check, theme: moon, chevron: turned, bell: notifications on, heart: liked. |
| `size` | `number` | optional | Rendered size in px. Defaults to 24. |
| `strokeWidth` | `number` | optional | Stroke width in the 24 unit grid. Defaults to 1.75. |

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

- Import IconMorph from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
