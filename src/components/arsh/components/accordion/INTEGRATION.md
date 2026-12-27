# Accordion

> A vertically stacked accordion with spring height transitions and optional large FAQ sizing.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-accordion`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Accordion when you need a vertically stacked accordion with spring height transitions and optional large FAQ sizing.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Accordion when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/accordion
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Accordion } from "@/components/arsh/components/accordion";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface px-5 shadow-resting">
        <Accordion
          defaultOpen={0}
          items={[
            { title: "What is Arsh UI?", content: "A source-owned React registry built on Tailwind v4, Motion, and accessible primitives." },
            { title: "Does it support RTL?", content: "Every item uses logical properties and utilities, so layouts mirror automatically under dir=\"rtl\"." },
            { title: "How do I theme it?", content: "Set data-accent on an ancestor and toggle the dark class or data-theme=\"dark\" for dark mode." },
          ]}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `AccordionItem[]` | required | Required value. |
| `defaultOpen` | `number` | optional | Optional configuration value. |
| `size` | `"md" \| "lg"` | optional | "lg" suits page-level FAQs: questions at the large text size, answers at body size. |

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

- Import Accordion from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
