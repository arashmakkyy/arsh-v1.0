# Toggle Group

> A row of toggle buttons. In single mode one pressed fill glides from option to option; in multiple mode each fill fades in on its own and neighbours that are both on join into one shape.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Toggle Group when you need a row of toggle buttons. In single mode one pressed fill glides from option to option; in multiple mode each fill fades in on its own and neighbours that are both on join into one shape.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Toggle Group when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/toggle-group
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Underline } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/arsh/components/toggle-group";

export function Example() {
  return (
    <>
      <div className="grid justify-items-center gap-5 rounded-surface border border-border bg-surface p-6 shadow-resting">
        <ToggleGroup label="Text alignment" defaultValue="start">
          <ToggleGroupItem value="start" label="Align start"><AlignLeft className="size-4" aria-hidden="true" /></ToggleGroupItem>
          <ToggleGroupItem value="center" label="Align center"><AlignCenter className="size-4" aria-hidden="true" /></ToggleGroupItem>
          <ToggleGroupItem value="end" label="Align end"><AlignRight className="size-4" aria-hidden="true" /></ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup type="multiple" label="Text formatting" defaultValue={["bold"]}>
          <ToggleGroupItem value="bold" label="Bold"><Bold className="size-4" aria-hidden="true" /></ToggleGroupItem>
          <ToggleGroupItem value="italic" label="Italic"><Italic className="size-4" aria-hidden="true" /></ToggleGroupItem>
          <ToggleGroupItem value="underline" label="Underline"><Underline className="size-4" aria-hidden="true" /></ToggleGroupItem>
        </ToggleGroup>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `"single"` | optional | One option at most is pressed. Choosing another moves the pressed state across; the pressed option stays pressed. |
| `value` | `string \| null` | optional | Optional configuration value. |
| `defaultValue` | `string \| null` | optional | Optional configuration value. |
| `onValueChange` | `(value: string) => void` | optional | Optional configuration value. |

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

- Import ToggleGroup from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
