# Project Board

A complete project-management screen: a portfolio sidebar (My tasks, Inbox,
projects with completion rings), an Overview tab with live stats and a
milestone task list, a Tasks tab grouped by stage with filters and drag to
reorder, an Activity log, and a details panel showing the team and links — or
the selected task with editable fields, subtasks and comments.

## When to use

- A project workspace home: several projects, each with milestones, tasks,
  a team and external links, where progress must stay live as tasks move.
- Task triage across projects (My tasks, Inbox) next to per-project views.
- In-place task editing without leaving the board.

## When not to use

- A pure kanban column board — use `kanban-board`.
- A schedule/Gantt view of dependencies — use `gantt-timeline`.
- A single list or table of records — use a table component instead.

## Installation

```bash
npx shadcn@latest add @arsh/project-board
```

## Usage

The screen fills its parent's height. Give it a full-height container:

```tsx
import { ProjectBoard } from "@/components/arsh/screens/project-board";

export function ProjectsPage() {
  return (
    <div className="h-dvh">
      <ProjectBoard
        defaultProject="checkout"
        onTaskMove={({ id, title, stage }) => saveStage(id, stage)}
      />
    </div>
  );
}
```

Seed data lives in `data.ts` (`PROJECTS`, `TASKS`, `ACTIVITY`, `INBOX`,
`PEOPLE`). Replace it with your API payloads keeping the shapes in `types.ts`;
progress, open counts, workload and sidebar rings are derived from the task
list, so they stay live as tasks change stage. All edits other than stage
changes are local state — persist them by lifting state or wiring the panel
callbacks in `panel.tsx`.

## API reference

### ProjectBoard props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `defaultProject` | `string` | `"checkout"` | Initially open project: `"checkout"`, `"mobile"`, `"api"` or `"brand"`. |
| `onTaskMove` | `(task: { id: string; title: string; stage: Stage }) => void` | — | Fired when a task changes stage (ring toggle, X key, status picker). |
| `labels` | `Partial<ProjectBoardLabels>` | English | Override any UI string for localisation. |
| `className` | `string` | — | Extra classes on the root element. |

`Stage` is `"Planned" | "In progress" | "Review" | "Done"`. Types for
projects, tasks, milestones, people, activity and inbox items are exported
from the entry point.

## Keyboard interactions

- Tabs, menus and pickers follow Radix behaviour (arrows, Enter, Escape).
- On a focused task row: Enter opens it, X completes/reopens it,
  Alt + ↑/↓ reorders within its stage.
- C creates a new task when focus is outside text fields.
- ⌘/Ctrl + Enter sends a comment in the task panel.

## Accessibility

- Stage rings are toggle buttons labelled "Complete/Reopen <task>" with
  `aria-pressed`; overdue dates announce "Overdue".
- Sidebar projects expose completion and health in their accessible name;
  the open project carries `aria-current`.
- Stage changes, reorders and copied links are announced through visually
  hidden `role="status"` regions. Unread inbox items say "Unread".
- Subtasks are native checkboxes; pickers are listbox-style menus.

## Motion

Page and panel changes crossfade with the shared Arsh motion tokens; stat
counters roll and progress/workload bars grow on the smooth spring. Reduced
motion makes changes instant while keeping states and focus.

## Responsive & RTL

Below 1080px the details panel becomes an end sheet; below 900px the sidebar
becomes a start sheet behind the menu button; below 680px row metadata hides
and stats stay three-across with wrapped labels. The desktop sidebar
collapses to an icon rail. Layout is fully logical RTL: it mirrors, and Latin
codes, dates and counts stay LTR-isolated.

## Notes for AI agents

- Do not hardcode progress or counts: they are derived from `TASKS` in
  `data.ts`; add tasks there and every surface updates.
- Brand marks (Figma, GitHub, Stripe) come from the shared `brand-icons`
  library via the local `brand-icons.ts` bridge; declare
  `arsh-brand-icons` if you copy the item manually.
- Motion imports go through the local `motion.ts` bridge so the item stays
  path-portable inside the registry.
- Keep every file at or under 250 lines; split new surfaces into sibling
  files instead of growing `project-board.tsx`.
