# Site Footer

> A website footer in three layouts: link columns with a newsletter signup, a single quiet row, and a closing variant where the Arsh arch rises in, oversized and cropped by the bottom edge, fading into the page.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `button`, `arsh-motion-tokens`

## When to use

- Use Site Footer when you need a website footer in three layouts: link columns with a newsletter signup, a single quiet row, and a closing variant where the Arsh arch rises in, oversized and cropped by the bottom edge, fading into the page.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Site Footer when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/site-footer
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import {
  SiteFooter,
  type SiteFooterColumn,
  type SiteFooterLink,
} from "@/components/arsh/blocks/site-footer";

const columns: SiteFooterColumn[] = [
  { title: "Product", links: [{ label: "Components", href: "/components" }, { label: "Blocks", href: "/blocks" }, { label: "Pricing", href: "/pricing" }] },
  { title: "Resources", links: [{ label: "Documentation", href: "/docs" }, { label: "Changelog", href: "/changelog" }, { label: "Figma kit", href: "/figma", external: true }] },
  { title: "Company", links: [{ label: "About", href: "/about" }, { label: "Customers", href: "/customers" }, { label: "Contact", href: "/contact" }] },
];

const legal: SiteFooterLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export function Example() {
  return (
    <SiteFooter
      variant="columns"
      columns={columns}
      legal={legal}
      newsletter={{
        title: "Get the monthly release notes",
        description: "One email a month. Unsubscribe anytime.",
        onSubscribe: async (email) => {
          await fetch("/api/subscribe", { method: "POST", body: JSON.stringify({ email }) });
        },
      }}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `SiteFooterVariant` | optional | `columns` pairs a newsletter with link columns, `minimal` is one quiet row, `logo` ends in a large fading Arsh mark. |
| `brand` | `{ name: string; href?: string; mark?: ReactNode }` | optional | Optional configuration value. |
| `tagline` | `string` | optional | One short line under the brand. |
| `columns` | `SiteFooterColumn[]` | optional | Optional configuration value. |
| `links` | `SiteFooterLink[]` | optional | Links for the minimal variant. Defaults to the first link of each column. |
| `legal` | `SiteFooterLink[]` | optional | Small links beside the copyright, such as Privacy and Terms. |
| `socials` | `SiteFooterLink[]` | optional | Optional configuration value. |
| `newsletter` | `SiteFooterNewsletter \| null` | optional | Newsletter signup. Pass null to hide it. |
| `status` | `{ label: string; tone?: "success" \| "warning" \| "danger"; href?: string } \| null` | optional | A system status link. Pass null to hide it. |
| `year` | `number` | optional | Year in the copyright line. |
| `onNavigate` | `(link: SiteFooterLink) => void` | optional | Called for every link that is pressed. Links without an href render as buttons and only call this. |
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

- Import SiteFooter from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
