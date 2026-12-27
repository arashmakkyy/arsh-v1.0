# User Menu

> The account menu behind a person's photo in an app's top bar. It holds a compact identity header, a short group of account destinations, an inline theme switch, and sign out.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use User Menu when you need the account menu behind a person's photo in an app's top bar. It holds a compact identity header, a short group of account destinations, an inline theme switch, and sign out.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid User Menu when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/user-menu
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { CreditCard, Settings, User } from "lucide-react";
import { UserMenu } from "@/components/arsh/components/user-menu";

export function Example() {
  return (
    <>
      <div className="flex min-h-72 justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
        <UserMenu
          user={{ name: "Emma Collins", email: "emma@example.com", plan: "Pro plan", avatarSrc: "/media/people/emma-collins.svg" }}
          showName
          items={[
            { label: "Profile", icon: <User className="size-4" aria-hidden="true" /> },
            { label: "Billing", icon: <CreditCard className="size-4" aria-hidden="true" /> },
            { label: "Settings", icon: <Settings className="size-4" aria-hidden="true" /> },
          ]}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `user` | `UserMenuUser` | required | Required value. |
| `status` | `UserStatus` | optional | Presence status. Passing `status` or `onStatusChange` shows the presence dot and an inline status switch. |
| `defaultStatus` | `UserStatus` | optional | Optional configuration value. |
| `onStatusChange` | `(status: UserStatus) => void` | optional | Optional configuration value. |
| `theme` | `ThemePreference` | optional | Optional configuration value. |
| `defaultTheme` | `ThemePreference` | optional | Optional configuration value. |
| `onThemeChange` | `(theme: ThemePreference) => void` | optional | Reports the choice. Applying it to the page is up to the app. |
| `showTheme` | `boolean` | optional | Shows the inline light, dark, and system switch. |
| `items` | `UserMenuItem[]` | optional | Account destinations with optional shortcut hints, such as ["⌘", ","]. Keep it to three or four. |
| `onSignOut` | `() => void \| Promise<unknown>` | optional | Optional configuration value. |
| `signOutKeys` | `string[]` | optional | Optional configuration value. |
| `align` | `"start" \| "center" \| "end"` | optional | Optional configuration value. |
| `showName` | `boolean` | optional | Shows the name and a chevron beside the avatar from 640px up. |
| `open` | `boolean` | optional | Optional configuration value. |
| `defaultOpen` | `boolean` | optional | Optional configuration value. |
| `onOpenChange` | `(open: boolean) => void` | optional | Optional configuration value. |
| `portal` | `boolean` | optional | Renders the desktop panel in a portal on the body. Pass false to keep it inside the trigger's wrapper. |
| `ref` | `Ref<HTMLButtonElement>` | optional | The trigger button, for returning focus after the menu is swapped out. |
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

- Import UserMenu from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
