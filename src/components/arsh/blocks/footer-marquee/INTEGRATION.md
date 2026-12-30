# Footer Marquee

A footer with a giant wordmark marquee that speeds up and leans with scroll, scrubs and throws under a drag, and slows to a crawl on hover.

## When to use

- Brand-led marketing sites that want the footer to feel alive.
- Product sites with a short, distinctive name (5 to 10 letters reads best at display size).

## When not to use

- Calm documentation or app footers — use a plain site footer instead.
- Pages that already have a moving logo or text marquee.

## Installation

```bash
npx shadcn@latest add @arsh/footer-marquee
```

Requires the Arsh foundation tokens in the host app. The item pulls in `arsh-brand-icons` (real social marks) and `arsh-motion-tokens` as registry dependencies.

## Usage

```tsx
import { FooterMarquee } from "@/components/arsh/blocks/footer-marquee";

export function SiteFooter() {
  return (
    <FooterMarquee
      wordmark="Northwind"
      location={{ city: "Zurich", timeZone: "Europe/Zurich" }}
      onNavigate={(link) => router.push(link.href ?? "/")}
    />
  );
}
```

Pass `scrollContainer` when the page scrolls inside an element instead of the window, and route links through `onNavigate` or real `href`s.

## API reference

### FooterMarquee

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `wordmark` | `string` | `"Northwind"` | The word in the marquee and beside the small brand star. |
| `tagline` | `string` | `"Operations software for teams that move physical things."` | One short line under the brand. |
| `columns` | `FooterMarqueeColumn[]` | `footerMarqueeColumns` | Link columns: a title and links with label, optional href, and external. |
| `legal` | `FooterMarqueeLink[]` | `footerMarqueeLegal` | Small links beside the copyright. |
| `company` | `string` | `"Northwind Labs"` | Company name in the copyright line. |
| `location` | `{ city: string; timeZone: string } \| null` | Zurich | Headquarters with a live local time. Pass null to hide it. |
| `speed` | `number` | `56` | Resting speed in pixels per second. Scroll and drag add to it. |
| `scrollContainer` | `RefObject<HTMLElement \| null>` | – | Element whose scroll drives the marquee. Defaults to the window. |
| `onNavigate` | `(link: FooterMarqueeLink) => void` | – | Called for every link. Links without an href render as buttons and only call this. |
| `onBackToTop` | `() => void` | – | Replaces the default smooth scroll to the top. |
| `year` | `number` | current year | Year in the copyright line. |
| `className` | `string` | – | Class on the root. |

Social links labelled X, GitHub, LinkedIn, or YouTube automatically show the real brand mark from `arsh-brand-icons`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the link columns, legal links, the motion toggle, and Back to top. |
| Enter / Space on the pause button | Pauses or resumes the marquee. |

## Accessibility

- The marquee is decorative and hidden from assistive technology; the brand name is read from the heading area.
- A pause button with `aria-pressed` stops the continuous motion (pause, stop, hide for moving content).
- Links with `external` set open in a new tab and show an outward arrow.

## Motion

- One animation frame loop moves the track; scroll velocity passes through a spring before it adds speed, so bursts feel smooth.
- The track leans with its speed through a skew spring and flips direction with the scroll direction.
- Dragging follows the pointer 1:1, and release hands the measured velocity to an exponentially decaying fling.
- Hovering slows the marquee to a crawl; the separator stars rotate with the distance travelled.
- Reduced motion shows the word once, still and fitted to the width, and removes the pause button.

## Responsive & RTL

- Brand and four link columns sit side by side above 880px container width; below that they stack, and below 560px the columns become two.
- The marquee type scales with the container width (17cqw, 26cqw on phones).
- The legal row wraps; the pause and Back to top buttons move to their own line on phones.
- Logical properties throughout: the chrome mirrors cleanly in RTL while the decorative marquee keeps its physical left-to-right travel; Latin labels are bidi-isolated.

## Notes for AI agents

- Pick a wordmark of 5 to 10 letters; it is set at display size.
- Pass `scrollContainer` when the page scrolls inside a container rather than the window.
- The marquee captures horizontal drags only; vertical page scrolling on touch still works (`touch-pan-y`).
- Do not wrap the footer in a card frame; it fills its parent width and clips its own marquee overflow.
