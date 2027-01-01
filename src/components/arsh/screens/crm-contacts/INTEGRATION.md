# CRM Contacts

A full CRM screen: a dense people table with saved views, status/owner filters,
sortable and resizable columns and bulk actions; a record side panel with an
activity timeline, deal stages and notes; and Companies, Deals and Tasks pages
derived from the same contact records.

## When to use

- Sales or success workspaces that need people, companies, pipeline and
  follow-up tasks in one screen.
- Admin tools where a record's deals, notes and activity sit beside the list.

## When not to use

- A simple address book or team directory with no pipeline — use a lighter
  table or directory block.
- Marketing automation or email sequencing flows.

## Installation

```bash
npx shadcn@latest add @arsh-pro/crm-contacts
```

Requires the Arsh foundation tokens, `arsh-motion-tokens` and
`arsh-brand-icons` (installed automatically as registry dependencies), plus
`@radix-ui/react-dropdown-menu`, `motion` and `tailwind-merge`.

## Usage

```tsx
import { CrmContacts } from "@/components/arsh/screens/crm-contacts";

export function CrmPage() {
  return (
    <div className="h-dvh">
      <CrmContacts workspace="Vela" currentUser="Ryan Sullivan" />
    </div>
  );
}
```

The screen fills its parent (`h-full w-full min-h-0`); give it a sized
container. With no props it renders the built-in sample workspace.

Controlled contacts:

```tsx
<CrmContacts
  contacts={contacts}
  onContactsChange={setContacts}
  selectedId={selectedId}
  onSelectedChange={setSelectedId}
/>
```

## API reference

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `contacts` | `CrmContact[]` | — | Controlled records. |
| `defaultContacts` | `CrmContact[]` | sample data | Uncontrolled initial records. |
| `onContactsChange` | `(contacts) => void` | — | Fires on create/edit/delete/star/status/owner/note/log-call. |
| `stages` | `string[]` | `["Qualified","Proposal","Negotiation","Won"]` | Last stage is the won stage (success color). |
| `selectedId` / `defaultSelectedId` | `string` | first contact | Selected record. |
| `onSelectedChange` | `(id) => void` | — | Selection changes. |
| `currentUser` | `string` | `"Ryan Sullivan"` | Drives "My contacts" and new notes/calls. |
| `currentUserEmail` | `string` | `"ryan@vela.so"` | Sidebar account row. |
| `owners` | `CrmOwner[]` | 3 sample owners | Owner filter and assignment menus. |
| `defaultTasks` | `CrmTask[]` | sample tasks | Follow-up tasks. |
| `onTasksChange` | `(tasks) => void` | — | Task add/toggle. |
| `today` | `string` (ISO date) | `"2026-11-12"` | Reference day for cold/overdue math. |
| `workspace` | `string` | `"Vela"` | Sidebar workspace name. |
| `monthlyTarget` | `number` | `250000` | Deals footer won-this-month target. |
| `defaultView` | `"all" \| "mine" \| "starred" \| "cold"` | `"all"` | Initial saved view. |
| `defaultPage` | `"people" \| "companies" \| "deals" \| "tasks"` | `"people"` | Initial page. |
| `currency` / `locale` | `string` | `"USD"` / `"en-US"` | Money and date formatting. |
| `title` | `string` | `"Contacts"` | People page breadcrumb title. |
| `labels` | `Partial<CrmContactsLabels>` | English | Every visible string. |
| `className` | `string` | — | Root element. |

`CrmContact`: `id`, `name`, `role`, `company`, `email`, `phone`, `location`,
`owner`, `tag` (`Customer`/`Lead`/`Partner`/`At risk`), `lastContact`,
optional `lastContactAt` (ISO, drives "Going cold" at 14+ days), `starred`,
`hue` (avatar gradient seed), `avatar` (image URL override), `brand`
(real logo key), `domain`, `source`, `deals[]` (`id`, `name`, `amount`,
`stage` index, `closeDate`) and `activity[]` (`id`, `kind`, `title`, `body`,
`at`, `author`, `date`, `via`).

## Keyboard interactions

- `↑`/`↓` or `J`/`K` move the active row; `Home`/`End` jump to ends.
- `Enter` opens the record panel; `Space`/`X` checks the row; `S` stars it.
- `Cmd/Ctrl+K` focuses search; `Escape` clears search or closes the sheet.
- `Cmd/Ctrl+Enter` saves a note in the record panel.
- Column resize handles are focusable; arrow keys resize.

## Accessibility

- Table uses row/columnheader roles with `aria-sort`; checkboxes expose
  checked/mixed states; menus are Radix dropdowns with labelled triggers.
- A polite live region announces copy, delete and create outcomes.
- Focus rings use the Arsh focus token on every interactive element.

## Motion

- Filter/bulk bars crossfade in the same slot; menus fade with a 4px lift.
- Buttons press to 0.97 scale; totals use tabular numerals.
- `prefers-reduced-motion` makes transitions instant.

## Responsive & RTL

- ≥1080px: record panel sits beside the table. Below that it becomes a sheet.
- <900px: the sidebar becomes an overlay sheet; the table scrolls
  horizontally with a sticky person column.
- <600px: two-line people rows, view chips and a horizontally scrolling
  toolbar; New contact collapses to an icon button.
- Fully logical RTL: layout, menus and the sheet mirror; Latin names, emails
  and amounts stay LTR-isolated.

## Notes for AI agents

- Companies, Deals and Tasks are derived from `contacts`/`defaultTasks` —
  do not pass separate company or deal lists.
- `deals[].stage` is an index into `stages`; the last index means won and is
  excluded from open pipeline.
- Keep `today` pinned in tests/screenshots for deterministic cold/overdue
  states.
- Sample brand names in the default data are illustrative; replace
  `defaultContacts` with real records for production.
