# Hero Section

> A full screen landing page hero in three designs: a product screenshot in perspective over a drifting mesh, a live workflow graph that routes sample events, and editorial type over a mesh gradient.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `avatar`, `button`, `copy-button`, `line-chart`, `segmented-control`, `sparkline`, `arsh-motion-tokens`

## When to use

- Use Hero Section when you need a full screen landing page hero in three designs: a product screenshot in perspective over a drifting mesh, a live workflow graph that routes sample events, and editorial type over a mesh gradient.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Hero Section when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/hero-section
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { HeroSection } from "@/components/arsh/blocks/hero-section";

export function Example() {
  return (
    <HeroSection
      variant="minimal"
      title="Calm software for teams that ship"
      description="Every component is source-owned, accessible, and themed by your tokens."
      primaryAction={{ label: "Get started", href: "#start" }}
      secondaryAction={{ label: "Read the docs", href: "#docs" }}
      meta={["MIT licensed", "v2.0"]}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `HeroSectionVariant` | optional | `centered` is a headline over a drifting mesh with a live dashboard rising from the bottom edge, `split` sets the copy beside a live workflow graph that runs sample events node by node, and `minimal` is large type over a mesh gradient. Each design fills one full screen. |
| `animateIn` | `boolean` | optional | Plays the entrance once on mount. Defaults to true. |
| `primaryAction` | `HeroAction \| null` | optional | The main call to action. With `doneLabel` and no `href`, the button confirms in place. |
| `secondaryAction` | `HeroAction \| null` | optional | The second call to action. |
| `title` | `string` | optional | Your own headline. When set, the hero renders your content in the chosen layout (see `HeroContent`) instead of the designed sample, together with the props below. |
| `description` | `string` | optional | Optional configuration value. |
| `announcement` | `HeroAction \| null` | optional | Optional configuration value. |
| `install` | `HeroInstallCommand[] \| null` | optional | Install commands for your own content; the first one is shown with a copy button. |
| `media` | `ReactNode` | optional | A visual beside your own content in the split layout. |
| `meta` | `string[]` | optional | Small facts under your own content, such as the version and license. |
| `highlight` | `string` | optional | Kept for compatibility; highlighted phrases render as plain text. |
| `data` | `LumenData` | optional | Dashboard content for the centered (Lumen) variant. |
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

- Import HeroSection from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
