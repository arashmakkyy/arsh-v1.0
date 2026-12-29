# Stretch refresh

Pull a feed down and a line stretches to tell you when to let go.

## When to use

- Timelines, inboxes, and activity feeds where new entries arrive at the top.
- Panels that should support pull to refresh by touch, mouse drag, and trackpad scroll.

## When not to use

- Use a plain list for static content that never refreshes.
- Use pagination for paging through older items.
- Use a timeline for a static history of events.

## Installation

```bash
npx shadcn@latest add @arsh/stretch-refresh
```

Installs the component files plus its registry dependency (`arsh-motion-tokens`). The shared foundation tokens must already be present in the host app.

## Usage

```tsx
import { StretchRefresh } from "@/components/arsh/components/stretch-refresh";

export function Inbox() {
  const [messages, setMessages] = useState(initial);
  return (
    <StretchRefresh
      title="Inbox"
      subtitle="Updated 14 min ago"
      items={messages}
      getKey={(m) => m.id}
      renderItem={(m) => <MessageRow message={m} />}
      onRefresh={async () => {
        const fresh = await fetchNew();
        setMessages((prev) => [...fresh, ...prev]);
        return `${fresh.length} new messages`;
      }}
    />
  );
}
```

Give it a sized parent (for example a sidebar with a fixed height); the feed scrolls inside the root.

## API reference

### StretchRefresh

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` (required) | `string` | – | Heading above the feed. |
| `subtitle` | `string` | – | Short status under the heading, such as "Updated 14 min ago". A change rises in. |
| `items` (required) | `readonly T[]` | – | Rows in the feed. |
| `getKey` (required) | `(item: T) => string` | – | Stable key for each row. |
| `renderItem` (required) | `(item: T) => ReactNode` | – | Renders one row. |
| `onRefresh` (required) | `() => Promise<string \| void>` | – | Runs after a pull past the threshold or a press of the refresh button. Update items before it resolves; resolve with a short result such as "3 new updates". |
| `threshold` | `number` | `72` | Pull distance in px, after resistance, that arms a refresh. |
| `doneLabel` | `string` | `"Up to date"` | Result shown when onRefresh resolves without one. |
| `errorLabel` | `string` | `"Couldn’t refresh"` | Result shown when onRefresh rejects. |
| `refreshLabel` | `string` | `"Refresh"` | Accessible name of the refresh button. |
| `labels` | `Partial<StretchRefreshLabels>` | – | Overrides for `pull`, `release`, and `refreshing` status text (localization). |
| `className` | `string` | – | Extra class on the root. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space | On the refresh button, runs a refresh without pulling. |
| Arrow keys | Scroll the focused feed region natively. |

## Accessibility

- A refresh button gives keyboard and switch users the same path as the pull gesture, with `aria-disabled` while busy.
- The feed is a labelled, focusable region and the list sets `aria-busy` while refreshing.
- "Refreshing" and the result are announced in a polite status region.
- The stretching line and its status text are decorative (`aria-hidden`); the same information reaches assistive tech through the status region.

## Motion

- The sheet rubber-bands with growing resistance while rows spread apart; scrolling up again at the top also pulls.
- A line in the gap reaches full length exactly at the threshold, runs while refreshing, then gives way to the result as new rows settle in from the top.
- Reduced motion keeps the same states and only fades: no sheet travel, no row spread, no spinning glyph.

## Responsive & RTL

- The root fills its parent as a flex column with `min-height: 0`; below a 480px viewport width the card chrome (border and radius) drops away for a full-bleed mobile feed.
- Touch pulls use native listeners and only take over once the feed is at the top, so normal scrolling is untouched.
- Layout uses logical properties throughout; in `dir="rtl"` the header, refresh button, and rows mirror while the vertical pull gesture is unchanged. Latin sample text should be bidi-isolated by the row renderer.

## Notes for AI agents

- Choose it for timelines, inboxes, and activity feeds where new entries arrive at the top. For static lists use a plain list, and for paging use pagination.
- Update items inside `onRefresh` before it resolves, and keep the call at least half a second so the running line reads as work.
- Rows are not virtualized and use layout position animation; keep the feed to what one panel shows plus a page or so.
- Do not invent props beyond the table above; localize through `labels`, `doneLabel`, `errorLabel`, and `refreshLabel`.
