# Theme Switch Eclipse

> A light and dark theme switch variant that changes theme with an eclipse clip animation.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `button`, `arsh-motion-tokens`

## When to use

- Use Theme Switch Eclipse when you need a light and dark theme switch variant that changes theme with an eclipse clip animation.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Theme Switch Eclipse when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/theme-switch-eclipse
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { ThemeSwitch } from "@/components/arsh/components/theme-switch-eclipse";

export function Example() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  return (
    <>
      <div className="flex flex-col items-center gap-4 rounded-surface border border-border bg-surface p-8 shadow-resting">
        <ThemeSwitch theme={theme} variant="eclipse" onThemeChange={(next) => setTheme(next)} />
        <p className="text-sm text-secondary">Current theme: <span className="font-medium text-foreground">{theme}</span></p>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `theme` | `Theme` | required | Required value. |
| `variant` | `ThemeSwitchVariant` | optional | Optional configuration value. |
| `onThemeChange` | `(next: Theme, variant: ThemeSwitchVariant, trigger: HTMLElement) => void` | required | Required value. |
| `label` | `string` | optional | Optional configuration value. |
| `iconOnly` | `boolean` | optional | Optional configuration value. |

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

- Import ThemeSwitch from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
