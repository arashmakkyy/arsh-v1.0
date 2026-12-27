# Site Header

> A responsive website header in mega-menu, simple, and centered layouts with sticky scroll behavior and mobile navigation.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Site Header when you need a responsive website header in mega-menu, simple, and centered layouts with sticky scroll behavior and mobile navigation.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Site Header when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/site-header
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { SiteHeader, type SiteHeaderItem } from "@/components/arsh/blocks/site-header";

const items: SiteHeaderItem[] = [
  { value: "product", label: "Product" },
  { value: "pricing", label: "Pricing" },
  { value: "customers", label: "Customers" },
];

export function Example() {
  return (
    <SiteHeader
      variant="simple"
      brand={{ name: "Northwind", href: "/" }}
      items={items}
      defaultCurrent="product"
      secondaryAction={{ label: "Sign in", href: "/sign-in" }}
      primaryAction={{ label: "Get started", href: "/signup" }}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `SiteHeaderVariant` | optional | `simple` puts links beside the brand, `centered` centers them in a quiet capsule, `mega` opens panels for items with links. |
| `brand` | `{ name: string; href?: string; mark?: ReactNode }` | optional | Optional configuration value. |
| `items` | `SiteHeaderItem[]` | optional | Optional configuration value. |
| `current` | `string` | optional | Value of the item that holds the current page (controlled). |
| `defaultCurrent` | `string` | optional | Initial current item when uncontrolled. |
| `onCurrentChange` | `(value: string) => void` | optional | Called when a destination inside an item is chosen, with that item's value. |
| `onNavigate` | `(destination: SiteHeaderDestination) => void` | optional | Called for every destination: items, panel links, the brand, and actions with an href. |
| `secondaryAction` | `SiteHeaderAction \| null` | optional | A quiet action before the primary one, such as Sign in. Pass null to hide it. |
| `primaryAction` | `SiteHeaderAction \| null` | optional | The one primary action at the end of the bar. Pass null to hide it. |
| `sticky` | `boolean` | optional | Sticks to the top of its scroll container. Defaults to true. |
| `scrollContainer` | `RefObject<HTMLElement \| null>` | optional | The element that scrolls, when it is not the window. The header turns solid once it scrolls. |
| `scrollThreshold` | `number` | optional | Pixels of scroll before the background turns solid. Defaults to 8. |
| `label` | `string` | optional | Accessible name of the navigation landmark. |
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

- Import SiteHeader from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
