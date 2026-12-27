# Tabs

> Animated tabs with a sliding active indicator, directional panel transitions, and keyboard navigation.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-tabs`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Tabs when you need animated tabs with a sliding active indicator, directional panel transitions, and keyboard navigation.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Tabs when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/tabs
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/arsh/components/tabs";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <Tabs defaultValue="overview">
          <TabsList aria-label="Project sections">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <p className="text-sm text-secondary">Arsh UI is a source-owned registry of accessible, motion-forward components and blocks.</p>
          </TabsContent>
          <TabsContent value="activity">
            <p className="text-sm text-secondary">Emma published a release, Marcus merged a refactor, and Jasmine updated the design tokens.</p>
          </TabsContent>
          <TabsContent value="settings">
            <p className="text-sm text-secondary">Manage workspace visibility, notifications, and member permissions.</p>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
```

## API reference

Tabs is a compound component built on `@radix-ui/react-tabs`.

| Component | Props | Description |
| --- | --- | --- |
| `Tabs` | `value`, `defaultValue`, `onValueChange`, `className`, plus Radix Root props | Root with a shared layout group so the active highlight glides between triggers. |
| `TabsList` | Radix List props (`aria-label`, `className`, `loop`) | Tab list with overflow scrolling and edge scroll buttons. |
| `TabsTrigger` | Radix Trigger props (`value`, `disabled`, `className`) | Tab button with an animated selection highlight. |
| `TabsContent` | Radix Content props (`value`, `forceMount`, `className`) | Panel with directional enter and exit transitions and height morphing. |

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

- Import Tabs from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
