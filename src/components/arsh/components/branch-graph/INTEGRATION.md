# Branch graph

A git commit graph where branches draw in as colored lanes, merge commits join lines, a rebase lifts commits and replays them onto main, a squash folds them into one, and hovering a commit shows its message, author and diff stats.

## When to use

- A merge strategy picker in a code review or pull request screen, showing exactly what main will look like afterwards.
- A commit history panel in a developer tool, with hover details and keyboard browsing.
- Docs and landing pages for version control or CI products that explain merge, rebase, and squash.

## When not to use

- Use a looping, non-interactive illustration for a branch, pull request, and release story.
- Use a timeline or changelog for releases people need to read rather than a commit graph.
- Use a virtualized table for long real histories; this graph is built for a focused slice of about five to fifteen commits.

## Installation

```bash
npx shadcn@latest add @arsh/branch-graph
```

Installs the component plus the shared `arsh-motion-tokens` bootstrap item. The host app provides the Arsh foundation tokens (`foundation.css`) once.

## Usage

```tsx
import { BranchGraph } from "@/components/arsh/components/branch-graph";

const ada = { name: "Ada Park", avatar: "/people/ada.jpg" };

const commits = [
  { id: "c3", hash: "b81f2e0", message: "Rank results by recency", branch: "feat/search", parents: ["c2"], author: ada, date: "1 hour ago", additions: 64, deletions: 9, files: 3 },
  { id: "m2", hash: "4a0c9d1", message: "Upgrade to Node 22", branch: "main", parents: ["m1"], author: ada, date: "3 hours ago", additions: 8, deletions: 8, files: 2 },
  { id: "c2", hash: "e27d4b3", message: "Index docs on publish", branch: "feat/search", parents: ["m1"], author: ada, date: "Yesterday", additions: 210, deletions: 12, files: 7 },
  { id: "m1", hash: "93c5a07", message: "Launch docs site", branch: "main", parents: [], author: ada, date: "2 days ago", additions: 540, deletions: 0, files: 31 },
];

export function MergePreview() {
  return (
    <BranchGraph
      commits={commits}
      branches={[{ name: "main" }, { name: "feat/search" }]}
      pullRequest={{ number: 1207, title: "Instant search", branch: "feat/search" }}
      autoplay={false}
    />
  );
}
```

With no props it renders the bundled sample: pull request #482 "Checkout redesign" from `feat/checkout`, with a merged `fix/rounding` branch in the history.

## API reference

### BranchGraph

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `commits` | `{ id; hash; message; body?; branch; parents?; author: { name; avatar? }; date; additions?; deletions?; files? }[]` | sample checkout history | Commits, newest first. `parents` lists parent ids; a second parent makes a merge commit. `date` is display text such as "2 hours ago". |
| `branches` | `{ name: string; color?: string }[]` | `main, feat/checkout, fix/rounding` | Branches in lane order. The first is the base branch the pull request merges into. Colors default to the chart series palette; the first lane follows the accent. |
| `pullRequest` | `{ number: number; title: string; branch: string }` | `{ number: 482, title: "Checkout redesign", branch: "feat/checkout" }` | The pull request being previewed. Its branch's commits merge, rebase, or squash; the title names the squashed commit. |
| `strategy` | `"open" \| "merge" \| "rebase" \| "squash"` | – | Controlled strategy. `open` is the history before merging. Pair with `onStrategyChange`. |
| `defaultStrategy` | `"open" \| "merge" \| "rebase" \| "squash"` | `"open"` | Starting strategy when uncontrolled. |
| `onStrategyChange` | `(strategy) => void` | – | Called when a strategy is picked. |
| `strategies` | `("open" \| "merge" \| "rebase" \| "squash")[]` | all four | Strategies offered in the control, in order. Pass one to hide the control. |
| `title` | `string` | the pull request title | Visible title with the pull request number. Pass an empty string to hide it. |
| `autoplay` | `boolean` | `true` | Cycles before, rebase, merge, and squash while nobody interacts. Hover holds it; the first pick, tap, or key press stops it for good. Only when uncontrolled. |
| `speed` | `number` | `1` | Multiplies the pace of every animation. `0` jumps straight to each state. |
| `paused` | `boolean` | `false` | Holds the autoplay where it is. Picks by the user still animate. |
| `accent` | `string` | – | Any CSS color for the base lane and hash rewrites. Defaults to the first chart series, which follows the accent. |
| `label` | `string` | – | Accessible name of the component. Built from the title and branch names when left out. |
| `labels` | `Partial<BranchGraphLabels>` | English | Override control and card strings for localization. |
| `className` | `string` | – | Class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Keyboard interactions

- The strategy control is a radiogroup with a roving tab stop; Arrow keys, Home, and End pick a strategy.
- The commit list is a listbox: Arrow Up/Down, Home, and End move through commits; Escape closes the commit card.

## Accessibility

- The root is a labelled section. Commits form a listbox in visual order, newest first, with `aria-activedescendant`; each option is named with its message, hash, author, date, diff stats, and the branches that point to it.
- A polite live region announces the result of every strategy picked by the user. Autoplay changes are not announced.
- The graph and commit card are `aria-hidden` because the listbox carries the same information. Branch color is always paired with a named tag, merge commits carry an icon and a hollow dot, and additions/deletions carry + and − signs, so nothing relies on color alone.
- Pointer focus draws no ring; keyboard focus shows the shared focus ring. The keyboard commit takes the hover fill and shows its card.

## Motion

- One rAF loop interpolates every commit's lane, row, and opacity toward the active strategy layout; edges are drawn from the live positions, so lines stretch and bend with the commits. A branch bends near its parent and a merge bends near its child, like a real git client.
- The entrance draws in from the oldest commit up. A rebase lifts the branch's rows into floating cards and replays them onto the base lane while their hashes rewrite; a merge makes room at the top before the merge commit lands; a squash flies the commits into one point. Every transition starts from wherever things are, so picking a new strategy mid-flight never jumps.
- With reduced motion the graph shows each state immediately, with no entrance, flights, or autoplay.

## Responsive & RTL

- The graph is drawn in real pixels in an SVG beside the rows, so hairlines and dots stay crisp at any width.
- Container width drops the date below 720px, the author below 560px, and the hash below 400px; full details stay in the hover card and each option's accessible name. The strategy control takes a full row on phones and the card frame drops away.
- Lanes, tags, and the commit card mirror with `dir="rtl"` using logical properties only. On touch, a tap on a commit pins its card and a tap elsewhere closes it.

## Notes for AI agents

- Use it where people choose how a pull request lands: a merge button, a code review tool, or docs that teach merge, rebase, and squash.
- Pass commits newest first with real parent ids. Keep the pull request branch to two to five commits and use two or three lanes; more lanes read as noise.
- Keep branch names short, like `feat/search`. The hover card holds the longer story in `body`.
- The merge, rebase, and squash states are previews computed from the data. Say so if the page could be read as the live state of a repository.
- Author avatars are optional; without one a deterministic gradient orb is rendered from the author name.
