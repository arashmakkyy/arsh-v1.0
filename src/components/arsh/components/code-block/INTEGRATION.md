# Code Block

> A syntax-highlighted code block with a filename header, line numbers, and a copy button.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `copy-button`, `arsh-motion-tokens`

## When to use

- Use Code Block when you need a syntax-highlighted code block with a filename header, line numbers, and a copy button.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Code Block when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/code-block
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { CodeBlock } from "@/components/arsh/components/code-block";

export function Example() {
  const code = [
    "export function greet(name: string) {",
    '  return "Hello, " + name + "!";',
    "}",
  ].join("\n");

  return (
    <>
      <CodeBlock code={code} filename="greet.ts" language="ts" />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `code` | `string` | required | Source shown in the block and copied by the action. |
| `filename` | `string` | optional | File name displayed in the header. |
| `language` | `string` | optional | Used for the header label and lightweight syntax highlighting. |
| `maxLines` | `number` | optional | Collapse longer sources to this many lines, with a toggle that expands the rest in place. |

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

- Import CodeBlock from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
