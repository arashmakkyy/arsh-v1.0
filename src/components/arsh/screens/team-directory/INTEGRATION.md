# Team Directory

A complete people directory screen: office clocks, pinned people and
departments in the sidebar; a searchable People page with team and status
pickers over a card grid or a sortable table; an org chart with
drag-to-reassign reporting lines; a Time off page with approvals and a
four-week calendar; and a profile panel with working-hours overlap,
reporting line, contact details, direct reports, skills and profiles.

## When to use

- Company or studio directories where people search, team structure and
  time-off approvals live in one place.
- Multi-office teams that need local times and "working now" counts.
- HR/people-ops surfaces that need an org chart beside the directory.

## When not to use

- A simple contact list with no teams, offices or reporting lines — use a
  list or table block instead.
- Public-facing team marketing pages — use a team showcase block.

## Installation

```bash
npx shadcn@latest add @arsh/team-directory
```

The item depends on `arsh-motion-tokens` and `arsh-brand-icons` from the
registry, plus `lucide-react`, `motion` and `tailwind-merge` from npm.
The screen fills its container (`h-full w-full min-h-0`); scrolling happens
inside the page, the profile panel and the sidebar sections only.

## Usage

```tsx
import { TeamDirectory } from "@/components/arsh/screens/team-directory";

export function DirectoryPage() {
  return (
    <div className="h-dvh">
      <TeamDirectory
        onPersonSelect={(person) => console.log(person)}
        onInvite={({ email, team }) => console.log(email, team)}
        onManagerChange={(personId, managerId) => console.log(personId, managerId)}
        onTimeOffDecision={(requestId, decision) => console.log(requestId, decision)}
      />
    </div>
  );
}
```

Replace the sample studio by passing `people`, `timeOff`, `viewerId` and
`workspaceName`. The sample clock is fixed (Thursday 12 November 2026,
14:32 in Zürich) so office clocks and statuses stay deterministic; derive
statuses from each person's UTC offset, working hours and optional
`statusOverride` (`out`, `meeting`, `starting`).

## API reference

| Prop | Type | Default |
| --- | --- | --- |
| `people` | `DirectoryPerson[]` | sample studio (16 people) |
| `timeOff` | `TimeOffRequest[]` | sample requests |
| `viewerId` | `string` | `"diane-foster"` |
| `workspaceName` | `string` | `"Saltmarsh"` |
| `defaultView` | `"grid" \| "list"` | `"grid"` |
| `defaultPage` | `"people" \| "org" \| "timeoff"` | `"people"` |
| `defaultSelectedId` | `string` | `"marcus-johnson"` |
| `defaultProfileOpen` | `boolean` | `false` |
| `labels` | `Partial<TeamDirectoryLabels>` | English labels |
| `onPersonSelect` | `(person: { id, name, team }) => void` | — |
| `onInvite` | `({ email, team }) => void` | — |
| `onManagerChange` | `(personId, managerId) => void` | — |
| `onTimeOffDecision` | `(requestId, "approve" \| "decline") => void` | — |
| `className` | `string` | — |

`DirectoryPerson` carries role, team, office, UTC offset, working hours,
manager, contact details, start date, avatar, bio, skills and
GitHub/LinkedIn handles. Invites also appear under Pending invites;
manager changes, approvals and invites are announced with Undo.

## Keyboard interactions

- People cards form a listbox grouped by team with one tab stop; arrow
  keys move by row and column, Home/End jump, Enter opens the profile.
- Table rows move with up/down; sortable columns expose `aria-sort`.
- `/` and Cmd/Ctrl-K focus people search; Escape clears it.
- Office clocks are buttons with `aria-pressed` and a full spoken label.
- Team, status and manager pickers are listboxes: highlight follows the
  arrows instantly, Escape closes and focus returns to the trigger.
- The org chart's keyboard path is the Reports to field in the profile.

## Accessibility

- Status is always a word plus its own glyph (check, calendar clock,
  plane, moon, hourglass), never colour alone.
- Changes, approvals and invites are announced in a polite live region
  with Undo; copy-email and message results use `role="status"`.
- The Grid/List switch is a segmented control with `aria-pressed`.
- Focus rings use the foundation focus tokens in both themes.

## Motion

- The profile crossfades once when the person changes; the message
  composer expands on a spring.
- Pickers and the invite popover fade and settle from their trigger,
  leaving faster than they arrive; highlights are instant.
- The Grid/List thumb morphs on the shared smooth spring; card, row and
  office selection fills are instant and calm.
- Approved or declined requests leave and the list closes the gap;
  header notices fade in place. Buttons squeeze to 0.97 on press.
- Reduced motion removes movement and keeps final states.

## Responsive & RTL

- Below 900px the sidebar (with office clocks) becomes a sheet; below
  1080px the profile panel becomes a sheet; below 760px the org chart
  folds to two columns and the table drops Reports to and Started; below
  600px search takes its own row and cards go one column.
- Layout is 100% logical: the sidebar, panel, cards and table mirror in
  RTL, Latin names, times and counts are bidi-isolated, and chevrons
  flip with direction.

## Notes for AI agents

- Keep sample data in `data.ts`; do not hardcode people in components.
- GitHub and LinkedIn marks come from the shared brand-icons library —
  never draw approximate logos.
- Do not add CSS files or physical direction utilities; use Arsh tokens
  and logical properties only.
- Messages are simulated and say so in the composer.
