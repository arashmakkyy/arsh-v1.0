# Gantt Timeline

A roadmap app screen where you drag gantt bars to reschedule, follow dependency arrows past a today line, zoom by day, week or month, and group by phase, team or owner. Selecting a task opens a details panel for owner, dates and progress, and the same plan also shows as a sortable list and an updates feed.

## When to use

- A product or project roadmap page where tasks span weeks and depend on each other.
- Plans that people reschedule by dragging, with undo, conflict warnings, and per task details.
- Teams that need the same plan as a timeline, a sortable list, and a feed of changes.

## When not to use

- Use kanban-board or project-board for status columns without dates.
- Use week-calendar for time slots within days.
- Use a timeline component for a read-only list of dated events.

## Installation

```bash
npx shadcn@latest add @arsh/gantt-timeline
```

The item installs into `components/arsh/screens/gantt-timeline/` and depends on the shared Arsh foundation tokens, `arsh-motion-tokens`, and `arsh-brand-icons` (real GitHub/Figma/Stripe/Apple/Google marks in task links and the list view).

## Usage

```tsx
"use client";

import { useState } from "react";
import { GanttTimeline } from "@/components/arsh/screens/gantt-timeline";
import type { GanttTask } from "@/components/arsh/screens/gantt-timeline";

export function RoadmapPage() {
  const [tasks, setTasks] = useState<GanttTask[]>(initial);
  return (
    <div style={{ height: "100dvh" }}>
      <GanttTimeline
        title="Q4 roadmap"
        workspace="Acme"
        defaultTasks={initial}
        tasks={tasks}
        today="2026-11-12"
        onTasksChange={(next, change) => {
          setTasks(next);
          if (change.kind === "move" || change.kind === "resize") {
            void fetch("/api/tasks/" + change.id, {
              method: "PATCH",
              body: JSON.stringify({ start: change.start, end: change.end }),
            });
          }
        }}
      />
    </div>
  );
}
```

## API reference

### GanttTimeline

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Atlas 4.0"` | Project name in the breadcrumbs and the overview panel. |
| `groups` | `GanttGroup[]` | sample phases | Phases in display order. |
| `teams` | `GanttTeam[]` | sample teams | Teams with a tone and optional lucide icon; tone colours list progress. |
| `tasks` | `GanttTask[]` | – | Controlled tasks. Pair with `onTasksChange`. |
| `defaultTasks` | `GanttTask[]` | sample plan | Starting tasks when uncontrolled; also sets the calendar range and what Reset restores. |
| `onTasksChange` | `(tasks, change) => void` | – | Called after move, resize, edit, add, delete, undo, or reset. |
| `today` | `string` | `"2026-11-12"` | ISO date for the today line, initial scroll, and statuses. |
| `zoom` / `defaultZoom` / `onZoomChange` | `GanttZoom` | `"week"` | `"day"`, `"week"`, or `"month"`. |
| `collapsed` / `defaultCollapsed` / `onCollapsedChange` | `string[]` | discovery/design/launch folded | Folded lane ids (`team:<id>`, `owner:<id>` when regrouped). |
| `defaultGrouping` | `GanttGrouping` | `"phase"` | `"phase"`, `"team"`, or `"owner"`. |
| `updates` | `GanttUpdate[]` | sample feed | Seed entries for the updates feed, newest first. |
| `workspace` | `string` | `"Waypoint"` | Workspace name in the sidebar switcher. |
| `labels` | `Partial<GanttLabels>` | English | Override UI strings. |
| `className` | `string` | – | Extra class on the root. |

`GanttTask`: `{ id, name, group, start, end, progress?, assignee?, dependsOn?, milestone?, team?, links? }`. Dates are ISO days, `end` inclusive; milestones use `start` only; `progress` runs 0–1.
`GanttTeam`: `{ id, name, tone, icon? }`, tone one of teal, sky, orchid, violet, rose, amber, green.
`GanttLink`: `{ kind: "github" | "figma" | "stripe" | "apple" | "google", label, detail?, url }` — selecting a link copies the URL.
`GanttChange`: `{ id, start, end, kind: "move" | "resize" | "undo" | "reset" | "edit" | "add" | "delete" }`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the sidebar, toolbar, and chart bars. |
| Enter / Space | Opens the focused bar or milestone in the details panel. |
| / | Focuses the task filter. |
| Escape | Closes an open menu or the sidebar sheet. |

## Accessibility

- Bars are `role="button"` with `aria-roledescription` "Task bar" or "Milestone", `aria-pressed` for selection, and a label with name, dates, percent done, and a dependency-conflict warning.
- Lane toggles carry `aria-expanded`; zoom is an `aria-pressed` segmented control; grouping is a listbox; the owner filter is a group of labelled checkboxes.
- Sidebar milestones are buttons labelled with name and date.
- The footer status is `role="status"` and reports each change.
- The list view is a real table with `aria-sort` on sortable headers.
- Status is never colour alone: every status has a distinct icon shape and a text badge; milestones are diamonds.

## Motion

- The details panel slides in on the shared gentle spring and crossfades under reduced motion.
- Dragging a bar snaps to whole days on release; dependency arrows re-route from the committed dates.
- Reduced motion removes the panel slide.

## Responsive & RTL

- From 1080px the details panel sits beside the timeline; below that it overlays as a sheet.
- Below 900px the sidebar becomes a sheet; below 600px the page goes edge to edge, header actions become icons, and toolbar controls stack.
- When the chart is narrow the sticky task column narrows to 136px and hides avatars and dates.
- The list view drops the owner column at 900px, start at 760px, and progress at 600px.
- Logical properties throughout; the time axis itself always runs left-to-right.

## Notes for AI agents

- Use as a whole roadmap page: it renders the app shell (sidebar, header, details panel) itself, so give it a parent with a definite height.
- The calendar range is computed once on mount from `defaultTasks` and `today`, starting on a Monday a week before the earliest task. In controlled mode pass `defaultTasks` as well.
- Statuses are derived: done at 100%, conflict when a task starts before one it depends on ends, behind when progress trails the elapsed share by more than 15 points, not started before the start date.
- `onTasksChange` reports every edit; for moves and resizes persist `change.id` with the ISO dates. Undo keeps the last 30 changes.
- Owners are person ids rendered as seeded gradient avatars. Brand marks in links come from `arsh-brand-icons`.
- Dependency conflicts are shown, not prevented. Validate on the server if a violation must be blocked.
