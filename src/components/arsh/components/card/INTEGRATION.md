# Card

> A surface card with a title, description, metadata row, status, and an expandable details section.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-dialog`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Card when you need a surface card with a title, description, metadata row, status, and an expandable details section.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Card when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/card
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Card } from "@/components/arsh/components/card";

export function Example() {
  return (
    <>
      <div className="flex justify-center">
        <Card
          title="Design systems at scale"
          description="How shared tokens and motion presets keep 146 components consistent."
          meta="Emma Collins"
          status="Updated 2 hours ago"
          details={<p>Every item consumes the same OKLCH foundation, logical utilities, and Motion tokens, so themes and RTL work everywhere.</p>}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | required | Required value. |
| `description` | `string` | optional | Optional configuration value. |
| `media` | `ReactNode` | optional | Optional configuration value. |
| `action` | `ReactNode` | optional | Optional configuration value. |
| `avatar` | `ReactNode` | optional | A small leading visual for the footer, such as the owner's avatar. |
| `meta` | `ReactNode` | optional | Who the card belongs to, such as the owner's name. |
| `status` | `string` | optional | A short status under the meta, such as "Updated 2 hours ago". Changed words rise in and are announced politely. |
| `details` | `ReactNode` | optional | Content for a quick look. When set, the whole card opens and grows into a larger view; Escape or the close control morphs it back. |
| `open` | `boolean` | optional | Optional configuration value. |
| `defaultOpen` | `boolean` | optional | Optional configuration value. |
| `onOpenChange` | `(open: boolean) => void` | optional | Optional configuration value. |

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

- Import Card from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
