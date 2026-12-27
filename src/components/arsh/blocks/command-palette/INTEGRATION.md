# Command Palette

> A keyboard-first command palette with grouped search results, recent history, and nested pages.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Command Palette when you need a keyboard-first command palette with grouped search results, recent history, and nested pages.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Command Palette when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/command-palette
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { BookOpen, History, LayoutTemplate, Palette, Route, Settings, Sparkles } from "lucide-react";
import { CommandPalette, type CommandItem } from "@/components/arsh/blocks/command-palette";

const items: CommandItem[] = [
  { id: "new-project", label: "New project", description: "Start a blank project", group: "Create", icon: <Sparkles className="size-4" />, shortcut: "N" },
  { id: "new-template", label: "New from template", description: "Pick a starter layout", group: "Create", icon: <LayoutTemplate className="size-4" />, keywords: ["starter", "boilerplate"] },
  { id: "open-docs", label: "Open documentation", group: "Navigate", icon: <BookOpen className="size-4" /> },
  { id: "recent", label: "Go to recent project", group: "Navigate", icon: <History className="size-4" />, keywords: ["history"] },
  { id: "theme", label: "Change accent color", group: "Preferences", icon: <Palette className="size-4" /> },
  { id: "routes", label: "Manage routes", description: "Inspect and edit app routes", group: "Preferences", icon: <Route className="size-4" /> },
  { id: "settings", label: "Open settings", group: "Preferences", icon: <Settings className="size-4" />, shortcut: "," },
];

export function Example() {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="flex h-full w-full flex-col items-start gap-3 bg-background p-6">
      <CommandPalette items={items} autoFocus onSelect={(item) => setLast(item.label)} />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {last ? `Selected: ${last}` : "Try searching for a command."}
      </p>
    </div>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `CommandItem[]` | required | Required value. |
| `placeholder` | `string` | optional | Optional configuration value. |
| `onSelect` | `(item: CommandItem) => void` | optional | Optional configuration value. |
| `onClose` | `() => void` | optional | Optional configuration value. |
| `label` | `string` | optional | Optional configuration value. |
| `autoFocus` | `boolean` | optional | Optional configuration value. |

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

- Import CommandPalette from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
