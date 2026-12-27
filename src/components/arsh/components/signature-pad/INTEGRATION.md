# Signature Pad

> A signature drawing pad with pointer and touch support, undo and clear controls, and a signer label.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Signature Pad when you need a signature drawing pad with pointer and touch support, undo and clear controls, and a signer label.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Signature Pad when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/signature-pad
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { SignaturePad } from "@/components/arsh/components/signature-pad";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <SignaturePad signer="Emma Collins" hint="Sign here" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `signer` | `string` | optional | Printed under the baseline, such as the signer's name. |
| `hint` | `string` | optional | Resting hint on the baseline before the first stroke. |
| `defaultColor` | `InkColor` | optional | Optional configuration value. |
| `defaultWidth` | `InkWidth` | optional | Optional configuration value. |
| `onChange` | `(strokes: InkStroke[]) => void` | optional | Receives the strokes after every change. |
| `fileName` | `string` | optional | File name for exports, without extension. |
| `label` | `string` | optional | Accessible name of the drawing surface. |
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

- Import SignaturePad from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
