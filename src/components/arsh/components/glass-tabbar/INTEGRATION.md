# Glass Tab Bar

A floating Liquid Glass tab bar that refracts what scrolls beneath it, with a glass lens that glides, magnifies and can be dragged between tabs, and an optional search bubble; it compacts on scroll down.

## When to use

- Mobile web apps and PWAs with three to five top level sections and one global action such as search.
- Content feeds where the bar should step aside while reading and come back on scroll up.

## When not to use

- Desktop layouts with many sections; use a sidebar or morph-nav.
- Switching views inside a card; use segmented-control or tabs.

## Installation

```bash
npx shadcn@latest add @arsh/glass-tabbar
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed automatically as a registry dependency), plus the `motion` package. Icons are passed in as React nodes; `lucide-react` icons are sized automatically to 22px.

## Usage

```tsx
import { GlassTabBar } from "@/components/arsh/components/glass-tabbar";
import { Bookmark, Compass, House, Search, UserRound } from "lucide-react";

export function AppShell() {
  const [tab, setTab] = useState("home");
  return (
    <GlassTabBar
      className="fixed inset-x-0 bottom-5"
      value={tab}
      onValueChange={setTab}
      items={[
        { value: "home", label: "Home", icon: <House /> },
        { value: "explore", label: "Explore", icon: <Compass /> },
        { value: "saved", label: "Saved", icon: <Bookmark />, badge: 3 },
        { value: "profile", label: "Profile", icon: <UserRound /> },
      ]}
      action={{ value: "search", label: "Search", icon: <Search /> }}
    />
  );
}
```

## API reference

### GlassTabBar

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` (required) | `GlassTabBarItem[]` | – | Tabs with value, label, icon, and an optional badge. |
| `value` | `string` | – | Controlled active tab. A value that matches no tab, or the action, hides the lens. |
| `defaultValue` | `string` | – | Initial active tab when uncontrolled. Defaults to the first item. |
| `onValueChange` | `(value: string) => void` | – | Called when a tab or the action is chosen by tap, drag, or keyboard. |
| `action` | `GlassTabBarItem` | – | A separate round glass tab beside the bar, such as search. It takes part in selection and keyboard order like any tab. |
| `compact` | `boolean` | – | Controlled compact state. |
| `defaultCompact` | `boolean` | `false` | Initial compact state when uncontrolled. |
| `onCompactChange` | `(compact: boolean) => void` | – | Called when the bar shrinks or grows. |
| `scrollRef` | `RefObject<HTMLElement \| null>` | – | Scroll container to watch. Leave it out to watch the window. |
| `collapseOnScroll` | `boolean` | `true` | Shrink on scroll down and grow on scroll up. |
| `label` | `string` | `"Tabs"` | Accessible name of the navigation and its tab list. |
| `className` | `string` | – | Extra class on the nav. Position the bar here, usually fixed or absolute at the bottom. |
| `style` | `CSSProperties` | – | Inline style on the nav. |

### GlassTabBarItem

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` (required) | `string` | – | Unique value. |
| `label` (required) | `string` | – | Visible label and accessible name. The action shows only its icon and uses the label as its name. |
| `icon` (required) | `ReactNode` | – | Icon at 22px; lucide icons are sized automatically. |
| `badge` | `number \| string` | – | Count shown as an accent badge on the icon. 0 or empty hides it. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves focus to the selected tab; the tab list is one stop. |
| Arrow left / Arrow right | Moves to and selects the previous or next tab, including the action, wrapping around. Mirrored in RTL. |
| Home / End | Selects the first tab or the last one. |
| Enter / Space | Selects the focused tab and grows the bar if it is compact. |

## Accessibility

- Renders a nav landmark around a tablist; every tab, including the action, has role="tab" and aria-selected, with a roving tabindex.
- Labels stay in the accessibility tree when the bar is compact, so each tab keeps its name.
- Badges carry hidden text such as "3 new" for screen readers.
- Selection is carried by the lens, the accent tint, and aria-selected, never by color alone.
- Reduced transparency swaps the glass for a solid raised surface; increased contrast strengthens the border and ink.
- Pointer focus draws no ring; keyboard focus shows the shared Arsh focus ring.

## Motion

- The lens glides on a critically damped spring, which never overshoots. Its speed lifts it off the bar: it grows and stretches along the direction of travel and magnifies the icons under it, then settles back into a soft fill.
- Each tab's tint and icon scale follow the lens position, so the accent glides with it instead of switching.
- Press the selected tab and the lens lifts; drag past a few pixels and it follows the pointer across the bar; release snaps it to the nearest tab and selects it.
- One spring drives the compact morph: slot width, bar height, icon lift, and label fade all read from it, so the lens stays on its tab mid morph.
- Reduced motion moves the lens and the size instantly, with no lift, stretch, or magnification.

## Responsive & RTL

- Tabs share the available width, from 78px down as the container narrows, so five tabs and an action fit a 390px screen. Compact tabs are 48px.
- The bar and lens take touch with pan-y, so vertical scrolling that starts on the bar still works.
- Layout, lens travel, drag direction, badge placement, and arrow keys all mirror under `dir="rtl"` using logical properties only.
- Dark mode (`.dark` or `[data-theme="dark"]`) deepens the glass, lightens the accent tint and badge, and keeps labels readable; all eight accent presets apply.

## Notes for AI agents

- Use it as the primary navigation of a mobile web app. Keep it to three to five tabs with short labels, plus at most one action.
- Pass the page's scroll container as `scrollRef` when the app scrolls inside an element instead of the window.
- Place it with position fixed or absolute at the bottom; the component centers itself and only the glass takes pointer events.
- Put photos or colorful content behind it; the material is designed to be seen over real content, not a flat page.
- Leave content room at the bottom (about 110px) so the last item is not hidden behind the bar.
- Follow the declared prop types and do not invent props.
