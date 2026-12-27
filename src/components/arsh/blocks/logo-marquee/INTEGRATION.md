# Logo Marquee

> An auto-scrolling logo marquee with seamless looping, color or monochrome marks, and edge fades.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `tailwind-merge`
- Registry dependencies: `button`

## When to use

- Use Logo Marquee when you need an auto-scrolling logo marquee with seamless looping, color or monochrome marks, and edge fades.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Logo Marquee when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/logo-marquee
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { LogoMarquee, type LogoMarqueeBrand } from "@/components/arsh/blocks/logo-marquee";

const svg = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">${body}</svg>`)}`;

const brands: LogoMarqueeBrand[] = [
  { name: "Northwind", icon: svg('<circle cx="12" cy="12" r="9"/>'), color: "#0f766e" },
  { name: "Acme", icon: svg('<rect x="4" y="4" width="16" height="16" rx="4"/>'), color: "#b45309" },
  { name: "Globex", icon: svg('<path d="M12 3l9 18H3z"/>'), color: "#4338ca" },
  { name: "Initech", icon: svg('<path d="M4 4h16v6H4zm0 10h16v6H4z"/>'), color: "#be123c" },
  { name: "Umbrella", icon: svg('<path d="M12 3a9 9 0 019 9H3a9 9 0 019-9zm-1 9h2v8a1 1 0 11-2 0z"/>'), color: "#1d4ed8" },
  { name: "Soylent", icon: svg('<polygon points="12,2 22,8 22,16 12,22 2,16 2,8"/>'), color: "#15803d" },
  { name: "Hooli", icon: svg('<path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/>'), color: "#7e22ce" },
];

export function Example() {
  return (
    <div className="flex h-full w-full items-start justify-center overflow-auto bg-background p-6">
      <div className="w-full max-w-4xl rounded-panel border border-border bg-surface">
        <LogoMarquee brands={brands} />
      </div>
    </div>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `brands` | `LogoMarqueeBrand[]` | optional | Optional configuration value. |
| `tone` | `LogoMarqueeTone` | optional | `color` shows each mark in its official colors; `mono` draws every mark in the text color. |
| `className` | `string` | optional | Optional configuration value. |

## Keyboard interactions

- Follows native HTML and ARIA keyboard behavior for its interactive elements; focus states use the shared focus token.
- Tab moves focus through interactive controls in document order and Enter or Space activates the focused control where applicable.

## Accessibility

- Uses semantic HTML and ARIA attributes where the interaction requires them.
- Respects the shared focus ring tokens and remains legible across light, dark, and all eight accent presets.

## Motion

- Uses CSS transitions that are disabled or minimized under `prefers-reduced-motion: reduce`.

## Responsive & RTL

- Built with logical utilities and logical CSS properties, so spacing, alignment, and directional motion mirror automatically under `dir="rtl"`.
- Uses fluid widths and container-aware layout so the item composes cleanly inside desktop, tablet, and mobile containers.

## Notes for AI agents

- Import LogoMarquee from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
