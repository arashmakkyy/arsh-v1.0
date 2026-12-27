# Bottom Sheet

> A sheet that rises from the bottom edge and rests at one or more heights (detents). Use it for secondary tasks where a peek is useful before committing to the full view: trip details, share options, filters.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-dialog`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Bottom Sheet when you need a sheet that rises from the bottom edge and rests at one or more heights (detents). Use it for secondary tasks where a peek is useful before committing to the full view: trip details, share options, filters.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Bottom Sheet when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/bottom-sheet
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { BottomSheet } from "@/components/arsh/components/bottom-sheet";

export function Example() {
  return (
    <>
      <div className="flex justify-center">
        <BottomSheet
          title="Share workspace"
          description="Invite teammates to collaborate on this project."
          trigger={
            <button type="button" className="rounded-control border border-border bg-surface-raised px-4 py-2 text-sm font-medium text-foreground shadow-resting">
              Open bottom sheet
            </button>
          }
        >
          <div className="grid gap-3 text-sm text-secondary">
            <p>Anyone with the link can view this workspace. You can change access at any time.</p>
            <div className="flex items-center justify-between rounded-control border border-border bg-surface px-3 py-2">
              <span className="font-medium text-foreground">workspace/arsh-ui</span>
              <span className="text-xs text-muted">Can view</span>
            </div>
          </div>
        </BottomSheet>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `trigger` | `ReactNode` | optional | The control that opens the sheet, usually a button. Focus returns to it when the sheet closes. |
| `open` | `boolean` | optional | Optional configuration value. |
| `defaultOpen` | `boolean` | optional | Optional configuration value. |
| `onOpenChange` | `(open: boolean) => void` | optional | Optional configuration value. |
| `title` | `string` | required | Required value. |
| `description` | `string` | optional | Optional configuration value. |
| `detents` | `number[]` | optional | Resting heights as fractions of the viewport height. The sheet opens at `initialDetent` and never grows past the largest. |
| `initialDetent` | `number` | optional | Index into the sorted detents the sheet opens at. Defaults to the smallest. |
| `onDetentChange` | `(index: number) => void` | optional | Optional configuration value. |
| `closeLabel` | `string` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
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

- Import BottomSheet from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
