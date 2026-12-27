# Popover

> A popover panel anchored to a trigger with spring open and close animation and focus management.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-popover`, `tailwind-merge`
- Registry dependencies: None

## When to use

- Use Popover when you need a popover panel anchored to a trigger with spring open and close animation and focus management.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Popover when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/popover
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from "@/components/arsh/components/popover";

export function Example() {
  return (
    <>
      <div className="flex justify-center">
        <Popover>
          <PopoverTrigger asChild>
            <button type="button" className="rounded-control border border-border bg-surface-raised px-4 py-2 text-sm font-medium text-foreground shadow-resting">
              Notification settings
            </button>
          </PopoverTrigger>
          <PopoverContent>
            <div className="grid w-72 gap-3">
              <div>
                <h3 className="text-sm font-medium text-foreground">Notifications</h3>
                <p className="mt-0.5 text-xs text-secondary">Choose what lands in your inbox.</p>
              </div>
              <label className="flex items-center justify-between gap-3 text-sm text-foreground">
                Weekly digest
                <input type="checkbox" defaultChecked className="size-4 accent-accent" />
              </label>
              <label className="flex items-center justify-between gap-3 text-sm text-foreground">
                Mentions
                <input type="checkbox" defaultChecked className="size-4 accent-accent" />
              </label>
              <PopoverClose asChild>
                <button type="button" className="rounded-control bg-accent px-3 py-1.5 text-sm font-medium text-on-accent">
                  Done
                </button>
              </PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </>
  );
}
```

## API reference

Popover is a compound component built on `@radix-ui/react-popover`.

| Component | Props | Description |
| --- | --- | --- |
| `Popover` | Radix Root props (`open`, `defaultOpen`, `onOpenChange`, `modal`) | Root that owns the open state. |
| `PopoverTrigger` | Radix Trigger props (`asChild`, `className`) | Button that anchors and toggles the panel. |
| `PopoverContent` | Radix Content props plus `align` (default `"start"`), `sideOffset` (default `6`), `collisionPadding` (default `10`) | Portaled panel with spring open and close animation. |
| `PopoverClose` | Radix Close props (`asChild`) | Button that closes the popover. |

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

- Import Popover from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
