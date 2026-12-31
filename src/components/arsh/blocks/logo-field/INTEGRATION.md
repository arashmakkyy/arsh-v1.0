# Logo Field

A customer logo wall in real brand colors that behaves like a field: logos part around the pointer and spring back, the logo you point at offers its case study, and opening one shows a panel with the result and a quote while the field dims.

## When to use

- A customers or landing page section where logos should invite a click into proof.
- Replacing a static logo grid with something people play with.

## When not to use

- A slim trust strip under a hero; use a logo marquee instead.
- Long lists of partners without stories; a plain grid reads faster.

## Installation

```bash
npx shadcn@latest add @arsh/logo-field
```

Requires the Arsh foundation tokens and the `arsh-brand-icons` / `arsh-motion-tokens` registry items (installed automatically as registry dependencies).

## Usage

```tsx
import { LogoField } from "@/components/arsh/blocks/logo-field";

export function Customers() {
  return (
    <LogoField
      count={1200}
      title="Used by {count} teams"
      brands={[
        {
          id: "acme",
          name: "Acme",
          src: "/logos/acme.svg",
          caseStudy: {
            stat: "3x",
            statLabel: "faster releases",
            quote: "We ship on Fridays now.",
            person: { name: "Ana Ruiz", role: "CTO", photo: "/people/ana.jpg" },
            href: "/customers/acme",
          },
        },
      ]}
    />
  );
}
```

Replace `sampleBrands` in `sample-data.tsx` with your customers' marks, results and quotes, add an `href` to link each full story, and pass `onOpenCaseStudy` to route instead of opening the panel.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `brands` | `LogoFieldBrand[]` | `sampleBrands` | Logos with `id`, `name`, and a mark: `logo` (a real brand-icon node, preferred), `src` (color SVG/PNG URL) or `mask` (monochrome SVG URL drawn in the text color). Optional `caseStudy` with `stat`, `statLabel`, `quote`, `person` and `href`. |
| `count` | `number` | `24000` | Customer count that rolls up in the heading when it comes into view. |
| `title` | `string` | `"Loved by {count} teams"` | Heading. `{count}` is replaced by the rolling number. |
| `description` | `string` | `"Explore customer stories."` | Line under the heading. |
| `onOpenCaseStudy` | `(brand: LogoFieldBrand) => boolean \| void` | – | Called when a case study opens. Return `false` to handle it yourself, such as routing, instead of opening the panel. |
| `labels` | `Partial<LogoFieldLabels>` | – | Override the story caption, close label, button naming and full-story link text. |
| `className` | `string` | – | Extra class on the section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves into the grid on one logo; the field parts around it. |
| Arrow keys | Moves between logos across rows and columns (mirrored in RTL). |
| Home / End | Jumps to the first or last logo. |
| Enter / Space | Opens the case study. |
| Escape | Closes the case study and returns focus to its logo. |

## Accessibility

- Logos with a case study are buttons named "Brand: read case study" with `aria-haspopup="dialog"`; others are plain list items.
- The case study is a labelled dialog; focus moves to its close button and returns to the logo on close.
- The rolling count keeps a hidden full value for screen readers and reserves its final width so the heading never reflows.
- Brand marks are decorative next to their visible names.

## Motion

- Each logo is a spring body pushed away from the pointer within about 230px and pulled home when it leaves, with a small overshoot; neighbours shrink slightly while the pointed logo keeps its size and swaps its caption for the story offer.
- Faster pointer movement pushes up to twice as hard, so a quick swipe scatters the field.
- Only the inner layer moves; hit areas stay on the grid, so hover never flickers.
- Opening a case study dims and blurs the field while the panel springs in.
- Reduced motion turns off the field physics; captions and the panel crossfade, and the count is shown in full.

## Responsive & RTL

- Six columns on wide containers (≥760px), four below 760px, three below 480px; padding tightens on small containers.
- On touch, a tap opens the case study directly and dragging across the field parts it while vertical scroll stays available.
- Fully logical RTL: the grid mirrors, arrow keys flip, Latin brand names and stats stay bidi-isolated, and wordmark glyph crops stay physically anchored.

## Notes for AI agents

- Use real color marks for brands that have them (the shared `arsh-brand-icons` library) and `mask` for black or white marks so they follow the theme. Never approximate a brand logo geometrically.
- Only brands with a `caseStudy` become buttons; keep the rest as plain logos rather than dead links.
- Brand marks are sample content and must not imply endorsements; use your own customers.
