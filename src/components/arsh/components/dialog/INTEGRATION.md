# Dialog

> A modal dialog built on Radix with animated open and close transitions, focus trapping, and scroll locking.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-dialog`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Dialog when you need a modal dialog built on Radix with animated open and close transitions, focus trapping, and scroll locking.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Dialog when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/dialog
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Dialog, DialogTrigger, DialogClose, DialogContent } from "@/components/arsh/components/dialog";

export function Example() {
  return (
    <>
      <div className="flex justify-center">
        <Dialog>
          <DialogTrigger asChild>
            <button type="button" className="rounded-control border border-border bg-surface-raised px-4 py-2 text-sm font-medium text-foreground shadow-resting">
              Invite teammates
            </button>
          </DialogTrigger>
          <DialogContent title="Invite teammates" description="They will receive an email with a link to join this workspace.">
            <div className="grid gap-3 text-sm text-secondary">
              <label className="grid gap-1.5">
                <span className="text-xs font-medium text-foreground">Email address</span>
                <input type="email" placeholder="teammate@example.com" className="rounded-control border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-accent" />
              </label>
              <p>Invitations expire after seven days.</p>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <DialogClose asChild>
                <button type="button" className="rounded-control border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground">
                  Cancel
                </button>
              </DialogClose>
              <DialogClose asChild>
                <button type="button" className="rounded-control bg-accent px-3 py-1.5 text-sm font-medium text-on-accent">
                  Send invite
                </button>
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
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
| `children` | `ReactNode` | required | Required value. |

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

- Import Dialog from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
