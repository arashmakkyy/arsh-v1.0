# Faq Section

> A searchable FAQ section with categorized questions, animated disclosure panels, and keyboard navigation.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `search-field`, `arsh-motion-tokens`

## When to use

- Use Faq Section when you need a searchable FAQ section with categorized questions, animated disclosure panels, and keyboard navigation.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Faq Section when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/faq-section
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { FaqSection, type FaqItem } from "@/components/arsh/blocks/faq-section";

const items: FaqItem[] = [
  {
    question: "Does it work with my design system?",
    answer: "Yes. Components read semantic tokens such as surface, border, and accent, so mapping them to your palette takes one stylesheet.",
    category: "General",
  },
  {
    question: "How do I install a component?",
    answer: "Run the shadcn CLI with the component name, or copy the files by hand. Each page lists the packages it needs.",
    category: "Technical",
  },
  {
    question: "Can I use Arsh in client projects?",
    answer: "Yes. A Pro license covers commercial work for you or your team.",
    category: "Licensing",
  },
];

export function Example() {
  return (
    <FaqSection
      variant="search"
      items={items}
      contact={{
        label: "Still have a question?",
        description: "Our team replies within a day.",
        onClick: () => console.log("Contact support"),
      }}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `FaqSectionVariant` | optional | `accordion` is one centered list, `columns` groups questions beside a category rail, `search` filters as you type. |
| `title` | `string` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `items` | `FaqItem[]` | optional | Optional configuration value. |
| `multiple` | `boolean` | optional | Allow several answers open at once. Defaults to false. |
| `value` | `string[]` | optional | Open item ids (controlled). |
| `defaultValue` | `string[]` | optional | Initially open item ids when uncontrolled. |
| `onValueChange` | `(value: string[]) => void` | optional | Optional configuration value. |
| `category` | `string` | optional | Active category in the columns variant (controlled). |
| `onCategoryChange` | `(category: string) => void` | optional | Optional configuration value. |
| `query` | `string` | optional | Search text in the search variant (controlled). |
| `onQueryChange` | `(query: string) => void` | optional | Optional configuration value. |
| `contact` | `{ label: string; description?: string; href?: string; onClick?: () => void } \| null` | optional | A way to reach a person when the answer isn't here. Pass null to hide it. |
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

- Import FaqSection from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
