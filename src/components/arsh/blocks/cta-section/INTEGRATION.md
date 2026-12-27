# Cta Section

> A call-to-action section in centered, split, and dismissible banner layouts with buttons that confirm in place.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `button`, `arsh-motion-tokens`

## When to use

- Use Cta Section when you need a call-to-action section in centered, split, and dismissible banner layouts with buttons that confirm in place.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Cta Section when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/cta-section
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { CtaSection } from "@/components/arsh/blocks/cta-section";

export function Example() {
  return (
    <CtaSection
      variant="centered"
      title="Start building in minutes"
      description="Set up a workspace, invite your team, and ship the first project this week."
      primaryAction={{ label: "Start free trial", confirmedLabel: "Trial started" }}
      secondaryAction={{ label: "Talk to sales", confirmedLabel: "We will email you" }}
      note="No credit card required"
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `CtaVariant` | optional | `centered` is a closing section, `split` sits beside a product visual, `banner` is one dismissible line. |
| `title` | `string` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `primaryAction` | `CtaAction` | optional | Optional configuration value. |
| `secondaryAction` | `CtaAction \| null` | optional | Not shown in the banner variant. Pass null to hide it. |
| `note` | `string` | optional | Small print under the actions in the centered variant, such as "No credit card required". |
| `faces` | `string[]` | optional | Faces beside the note in the centered variant. Pass an empty array to hide them. |
| `points` | `string[]` | optional | Short benefit lines in the split variant. |
| `setup` | `Omit<SetupVisualProps, "reduced">` | optional | Content for the split variant's default setup card. |
| `visual` | `ReactNode` | optional | Replaces the split variant's setup card. |
| `onDismiss` | `() => void` | optional | Banner only: shows a dismiss button and calls this after it closes. |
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

- Import CtaSection from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
