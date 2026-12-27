# Kbd

> A keyboard key cap that renders shortcut combinations with platform-aware key names.

- Type: Component
- Access: Pro
- Dependencies: `tailwind-merge`
- Registry dependencies: None

## When to use

- Use Kbd when you need a keyboard key cap that renders shortcut combinations with platform-aware key names.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Kbd when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/kbd
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Kbd } from "@/components/arsh/components/kbd";

export function Example() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-4 rounded-surface border border-border bg-surface p-6 shadow-resting">
        <Kbd keys="mod+k" />
        <Kbd keys="mod+shift+p" size="md" />
        <Kbd keys={["mod", "enter"]} size="lg" />
        <Kbd>Esc</Kbd>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `keys` | `string \| readonly string[]` | optional | The shortcut, as "mod+shift+p" or ["mod", "enter"]. mod reads ⌘ on Apple platforms and Ctrl elsewhere. |
| `children` | `ReactNode` | optional | A single custom key cap, used when keys is not set. A plain string also works with listen. |
| `size` | `KbdSize` | optional | Optional configuration value. |
| `platform` | `KbdPlatform` | optional | Which symbols to draw. auto reads the platform after hydration. |
| `listen` | `boolean` | optional | Press each cap while its key is held anywhere on the page. |
| `pressed` | `boolean` | optional | Press every cap, for example for a moment after the action runs from a click. |
| `onTrigger` | `(event: KeyboardEvent) => void` | optional | Called on keydown when the whole shortcut matches while listen is on. The browser default is prevented. |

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

- Import Kbd from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
