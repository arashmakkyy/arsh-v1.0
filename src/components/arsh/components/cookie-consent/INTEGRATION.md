# Cookie Consent

> A consent bar that morphs into a preferences panel and, once a choice is saved, folds into a small floating button that reopens it. One surface springs between all three shapes.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `button`, `switch`, `arsh-motion-tokens`

## When to use

- Use Cookie Consent when you need a consent bar that morphs into a preferences panel and, once a choice is saved, folds into a small floating button that reopens it. One surface springs between all three shapes.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Cookie Consent when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/cookie-consent
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { CookieConsent } from "@/components/arsh/components/cookie-consent";

export function Example() {
  return (
    <>
      <div className="relative h-[420px] overflow-hidden rounded-surface border border-border bg-surface">
        <div className="grid h-full place-items-center p-6 text-center">
          <div>
            <h3 className="font-display text-xl font-medium text-foreground">Your workspace</h3>
            <p className="mt-1 max-w-sm text-sm text-secondary">A consent bar appears inside this preview container.</p>
          </div>
        </div>
        <CookieConsent strategy="absolute" position="bottom" value={null} onChange={() => {}} showReopenButton={false} />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `categories` | `CookieCategory[]` | optional | Optional configuration value. |
| `value` | `CookieConsentValue \| null` | optional | The saved choice. `null` means the visitor has not decided yet. Leave it out to let the component manage it. |
| `defaultValue` | `CookieConsentValue \| null` | optional | Optional configuration value. |
| `onChange` | `(value: CookieConsentValue \| null, detail: { action: CookieConsentAction; updatedAt: Date }) => void` | optional | Optional configuration value. |
| `storageKey` | `string` | optional | Remembers the choice in `localStorage` under this key. Read it elsewhere with `readCookieConsent`. |
| `version` | `string` | optional | Bump when your categories or policy change to ask again. |
| `preferencesOpen` | `boolean` | optional | Whether the preferences panel is open. |
| `defaultPreferencesOpen` | `boolean` | optional | Optional configuration value. |
| `onPreferencesOpenChange` | `(open: boolean) => void` | optional | Optional configuration value. |
| `policy` | `{ label: string; href?: string; onClick?: () => void }` | optional | Link to the full policy, shown in the bar and panel. |
| `position` | `"bottom" \| "bottom-left" \| "bottom-right"` | optional | Optional configuration value. |
| `strategy` | `"fixed" \| "absolute"` | optional | `fixed` pins to the viewport; `absolute` fills the nearest positioned ancestor, useful for previews. |
| `showReopenButton` | `boolean` | optional | Keep a small button after a choice so visitors can change their mind. Defaults to true. |
| `reopenSide` | `"left" \| "right"` | optional | Corner for the reopen button. Defaults to the bar's side, or left when the bar is centered. |
| `labels` | `Partial<CookieConsentLabels>` | optional | Optional configuration value. |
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

- Import CookieConsent from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
