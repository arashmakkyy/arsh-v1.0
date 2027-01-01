# Kanban board

## When to use

Use this screen as the main issue board of a project tracker: several projects
share one board surface, work is planned in cycles, and every issue carries a
priority, labels, an estimate and a due date. It fits products that need
project, cycle and personal views over the same cards, with WIP limits per
column and an assignee swimlane grouping.

## When not to use

Do not use it for a simple read-only status list, a calendar-first planner, or
boards without people and projects — a lighter column list reads better there.
It is also not a substitute for a full issue page when issues need long-form
documents, attachments or threaded discussion beyond comments.

## Installation

```bash
npx shadcn@latest add @arsh-pro/kanban-board
```

The item installs its source files plus the `arsh-motion-tokens` and
`arsh-brand-icons` registry dependencies, and expects `motion`,
`@radix-ui/react-dropdown-menu` and `tailwind-merge` in the project.

## Usage

```tsx
import { KanbanBoard } from "@/components/arsh/screens/kanban-board";

export function BoardPage() {
  return (
    <div className="h-dvh">
      <KanbanBoard onCardsChange={(cards) => save(cards)} />
    </div>
  );
}
```

With no props the screen renders the bundled sample workspace (four projects,
one running cycle, 36 issues). Pass `cards` for a controlled board, or
`defaultCards` plus `onCardsChange` to own persistence yourself. The board
fills its container; give the parent a definite height.

## API reference

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `columns` | `KanbanColumn[]` | sample columns | `kind` drives the status glyph; `limit` sets the WIP limit. |
| `people` | `KanbanPerson[]` | sample team | Assignees, swimlanes and the account row. |
| `cards` | `KanbanCard[]` | — | Controlled cards. |
| `defaultCards` | `KanbanCard[]` | sample cards | Initial cards when uncontrolled. |
| `onCardsChange` | `(cards) => void` | — | Fires on drag, keyboard move, create and every details edit. |
| `defaultGroupBy` | `"status" \| "assignee"` | `"status"` | Initial grouping. |
| `currentUser` | `string` | first person | Person id for My issues and new comments. |
| `projects` | `KanbanProject[]` | sample projects | `pinned` projects sit under Pinned, the rest under Boards. |
| `labels` | `KanbanLabel[]` | sample labels | Label definitions with tone and glyph. |
| `defaultProject` | `string` | first project | Initially open project view. |
| `workspace` | `string` | `"Larkspur"` | Workspace name in the sidebar and trail. |
| `today` | `string` | `"Nov 12"` | Reference date for due-soon/overdue and cycle progress. |
| `cycle` | `KanbanCycle` | Cycle 24, Nov 9–22 | Name and `"Nov 9"`-style start/end dates. |
| `activity` | `Record<string, KanbanActivity[]>` | sample history | Events and comments per card id. |
| `uiLabels` | `Partial<KanbanBoardLabels>` | English | Override any UI string for localisation. |
| `className` | `string` | — | Extra classes on the root. |

Cards reference columns, people, projects and labels by id. `due` uses the
`"Nov 13"` form; `inCycle` puts a card in the cycle view; `links` render
GitHub pull requests and Figma files on the card and in details.

## Keyboard interactions

Arrow keys move between cards. `Enter` opens the focused card. `Space` lifts
a card, arrows move it between columns, `Shift` + `↑`/`↓` moves it to the next
lane, and `Space` drops it. In the details panel `J`/`K` step to the next and
previous issue. `/` focuses the filter, `C` starts a new issue in Todo, `?`
opens the shortcuts dialog, and `Esc` closes details or cancels a drag.
`Ctrl`/`Cmd` + `Enter` sends a comment.

## Accessibility

Cards are focusable buttons with a roving tabindex and an `aria-label` of id
plus title; lifted cards expose `aria-grabbed`. Menus are Radix dropdowns with
checked states, the details panel is a labelled dialog, sub-issue checkboxes
are native inputs, and the share result is announced through a status toast.
Focus rings stay visible on cards and controls.

## Motion

Cards glide between slots with layout animation while dragging; the dragged
card lifts, scales slightly and tilts with pointer velocity. The grouping pill,
filter count slots, details panel, navigation sheet and toast animate with the
shared Arsh motion tokens, and everything settles instantly under
`prefers-reduced-motion`.

## Responsive & RTL

Below 900px the sidebar becomes an overlay sheet behind a hamburger button and
the details panel covers the board. Below 600px columns take most of the
viewport width and snap while scrolling. The layout mirrors cleanly in RTL
with logical properties; Latin ids, dates and counts stay bidi-isolated.

## Notes for AI agents

Keep ids stable and unique across cards, and keep `column`, `assignee`,
`project` and `labels` pointing at defined entries or the card disappears from
filtered views. Dates must stay in the `"Nov 13"` form so due-soon, overdue
and cycle math keep working. When wiring persistence, treat `onCardsChange`
as the single source of truth — it fires for drags, keyboard moves, creates
and details edits alike. Do not rename the sample workspace strings in place;
pass `workspace`, `projects`, `people` and `uiLabels` instead.
