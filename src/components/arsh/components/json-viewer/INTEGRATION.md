# Json Viewer

> A collapsible JSON tree viewer with syntax coloring, search, expand and collapse controls, and copy.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Json Viewer when you need a collapsible JSON tree viewer with syntax coloring, search, expand and collapse controls, and copy.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Json Viewer when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/json-viewer
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { JsonViewer } from "@/components/arsh/components/json-viewer";

export function Example() {
  const data = {
    release: "2.0.0",
    published: true,
    counts: { components: 126, blocks: 22, screens: 0 },
    themes: ["light", "dark"],
    maintainers: [
      { name: "Emma Collins", role: "Design" },
      { name: "Marcus Johnson", role: "Engineering" },
    ],
  };

  return (
    <>
      <div className="overflow-hidden rounded-surface border border-border shadow-resting">
        <JsonViewer data={data} rootName="release" defaultExpandDepth={2} searchable copyable />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `unknown` | required | Required value. |
| `rootName` | `string` | optional | Name of the root in paths, as in `root.users[0].name`. Defaults to "root". |
| `defaultExpandDepth` | `number` | optional | Levels open on first render when `defaultExpanded` is not set. Defaults to 1, which opens the root. |
| `expanded` | `string[]` | optional | Paths of open branches. |
| `defaultExpanded` | `string[]` | optional | Optional configuration value. |
| `onExpandedChange` | `(paths: string[]) => void` | optional | Optional configuration value. |
| `searchable` | `boolean` | optional | Show the search field. Defaults to true. |
| `query` | `string` | optional | Optional configuration value. |
| `defaultQuery` | `string` | optional | Optional configuration value. |
| `onQueryChange` | `(query: string) => void` | optional | Optional configuration value. |
| `pageSize` | `number` | optional | Children shown per page in a long array or object. Defaults to 50. |
| `copyable` | `boolean` | optional | Show copy value and copy path actions. Defaults to true. |
| `onCopy` | `(detail: JsonViewerCopyDetail) => void` | optional | Optional configuration value. |
| `onSelect` | `(detail: { path: string; value: unknown; type: JsonValueType }) => void` | optional | Called when a row becomes the current one. |
| `showPath` | `boolean` | optional | Show the path of the current row under the tree. Defaults to true. |
| `maxHeight` | `number \| string` | optional | Height of the scrolling tree area. Defaults to 420px. |
| `label` | `string` | optional | Accessible name of the tree. |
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

- Import JsonViewer from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
