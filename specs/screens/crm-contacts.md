# CRM contacts

> A full CRM screen with a dense people table. It has saved views, status and owner filters, sortable and resizable columns, and bulk actions. Each person's record opens in a side panel with a timeline, deals and notes, and Companies, Deals and Tasks pages are built from the same records.

- Type: Screen (a complete app view, installed as a block)
- Page: https://uiarc.dev/components/screens/crm-contacts
- Markdown: https://uiarc.dev/components/screens/crm-contacts/markdown

- Access: Arc Pro
- Registry id: `crm-contacts`
- Source file: `registry/blocks/crm-contacts/crm-contacts.tsx`
- Built from: Search field, Avatar, Tabs, Textarea, Animated counter
- Keywords: crm, contacts, people, records, table, properties, filters, saved views, bulk actions, activity timeline, deals pipeline, tasks, app screen, sales

Use this as the contacts screen of a CRM or customer tool. Load contacts from your API, persist calls, notes and deal moves through onContactsChange, and keep the selection in your URL with selectedId.

## When to use

- The people screen of a CRM, a customer success tool or an account list, where people scan a table and work one record at a time.
- Internal tools that combine record properties, recent activity, deals and follow up tasks in one app.

## When not to use

- A plain spreadsheet of accounts without a record view; use customers-table.
- A company directory without deals or activity; use team-directory.
- A shared team feed across records; use activity-feed.

## Installation

CRM contacts is part of Arc Pro. The live preview is public; the source and install command need Pro.

### CLI with a Pro token

1. Create a token in your account and set it in the environment (or `.env.local`). Never commit it.

```bash
export ARC_PRO_TOKEN=arc_pro_...
```

2. Add the Pro registry to `components.json`:

```json
{
  "registries": {
    "@uiarc": "https://uiarc.dev/r/{name}.json",
    "@uiarc-pro": {
      "url": "https://uiarc.dev/r/pro/{name}.json",
      "headers": {
        "Authorization": "Bearer ${ARC_PRO_TOKEN}"
      }
    }
  }
}
```

3. Install:

```bash
npx shadcn@latest add @uiarc-pro/crm-contacts
```

### Manual

Signed-in Pro members can copy the source from the Manual tab on the docs page.

- Plans: https://uiarc.dev/pricing
- Create a Pro token: https://uiarc.dev/account#pro-access
- Setup guide: https://uiarc.dev/docs/ai#pro-access

## Usage

```tsx
import { CrmContacts } from "@/components/arc/blocks/crm-contacts/crm-contacts";

export function ContactsScreen({ contacts, owners }) {
  return (
    <div style={{ height: "100dvh" }}>
      <CrmContacts
        defaultContacts={contacts}
        owners={owners}
        currentUser="Ryan Sullivan"
        onContactsChange={next => saveContacts(next)}
      />
    </div>
  );
}
```

## API reference

### CrmContacts

A full CRM screen inside the Arc screen shell. People sit in a dense table with properties, saved views, status and owner filters, sortable and resizable columns, and row checks with bulk actions. Opening a person shows the record in the side panel: quick actions, editable status and owner, and a timeline grouped by day, with deals and notes. Companies, Deals and Tasks are real pages built from the same records.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `contacts` | `CrmContact[]` | – | Controlled contacts. Pair with onContactsChange. |
| `defaultContacts` | `CrmContact[]` | `sample contacts` | Initial contacts when uncontrolled. |
| `onContactsChange` | `(contacts: CrmContact[]) => void` | – | Called with the full list after any change: a call, a note, a star, a status or owner change, a deal moving stage, a new person, or a delete. |
| `stages` | `string[]` | `["Qualified", "Proposal", "Negotiation", "Won"]` | Deal stages in order. The last one counts as won and fills in the success colour. |
| `selectedId` | `string` | – | Controlled id of the person shown in the record panel. |
| `defaultSelectedId` | `string` | `first contact` | Initial selection when uncontrolled. |
| `onSelectedChange` | `(id: string) => void` | – | Called when a row is clicked, opened from a sidebar follow up, or reached with the arrow keys. |
| `currentUser` | `string` | `"Ryan Sullivan"` | The signed in user: author of notes and calls, owner behind My contacts, and the account in the sidebar. |
| `currentUserEmail` | `string` | `"ryan@vela.so"` | Second line of the account row. |
| `owners` | `CrmOwner[]` | `three sample owners` | { name, avatar? } for the owner filter, owner menus and avatars. |
| `defaultTasks` | `CrmTask[]` | `sample tasks` | { id, title, contactId, due, done? } for the Tasks page and the sidebar Follow ups, which lists the next open tasks, overdue first, and opens the person on a click. |
| `onTasksChange` | `(tasks: CrmTask[]) => void` | – | Called when a task is added or checked off. |
| `today` | `string` | `"2026-11-12"` | ISO day that relative dates, timeline groups, Going cold and overdue tasks are measured from. |
| `workspace` | `string` | `"Vela"` | Workspace name in the sidebar and breadcrumbs. |
| `monthlyTarget` | `number` | `250000` | Closed won target, shown on the Deals page against the deals won this month. |
| `defaultView` | `"all" \| "mine" \| "starred" \| "cold"` | `"all"` | Saved view the people table opens on. |
| `defaultPage` | `"people" \| "companies" \| "deals" \| "tasks"` | `"people"` | Page the screen opens on. |
| `currency` | `string` | `"USD"` | ISO currency for deal amounts and totals. |
| `locale` | `string` | `"en-US"` | Locale for number formatting. |
| `title` | `string` | `"People"` | Name of the people page and its nav item. |
| `className` | `string` | – | Extra class on the root. |

### CrmContact

One record. Activity is newest first. The fields added for the screen are optional, so older records still work.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id, name, role, company` (required) | `string` | – | Identity shown in the table and the record header. An empty company reads as Not added. |
| `avatar` | `string` | – | Portrait URL. Initials show without it. |
| `email, phone, location, owner` (required) | `string` | – | Record properties. Copy email writes the address to the clipboard. |
| `tag` (required) | `"Customer" \| "Lead" \| "Partner" \| "At risk"` | – | Status, changed from the table cell, the record, or in bulk. Each status pairs a tone with its label. |
| `lastContact` (required) | `string` | – | Display fallback for the last touch when lastContactAt is missing. |
| `lastContactAt` | `string` | – | ISO day of the last interaction. Sorts the table and marks people untouched for 14 days as Going cold. |
| `starred` | `boolean` | – | Favorites get a star in the table and fill the Favorites view. |
| `brand` | `CrmBrand` | – | A real brand to draw as the company logo (Stripe, Spotify, GitHub, Netflix, Coinbase, NVIDIA, Substack). Without it the company gets a seeded mark. |
| `domain, source` | `string` | – | Company domain and lead source. LinkedIn sources show the LinkedIn mark. |
| `deals` (required) | `CrmDeal[]` | – | { id, name, amount, stage, closeDate? } where stage indexes stages. |
| `activity` (required) | `CrmActivity[]` | – | { id, kind, title, body?, at, author?, date?, via? }. kind picks the icon, date groups the timeline, via draws the source tool's mark. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab to the table, then Arrow up / Arrow down (or J / K) | Move through people. On wide frames the record panel follows instantly. |
| Home / End | Jump to the first or last person. |
| Enter | Open the record. Below 1080px this slides the record sheet in. |
| Space or X | Check or uncheck the row for bulk actions. |
| S | Add or remove the focused person from favorites. |
| Arrow left / Arrow right | Switch saved views in the header and sections in the record. |
| Cmd or Ctrl + K | Focus the sidebar search. |
| Cmd or Ctrl + Enter | Save the note being written. |
| Escape | Close a menu (focus returns to its trigger), clear the search, or close the record sheet. |

## Accessibility

- The table is a grid with one tab stop and aria-activedescendant; rows expose checked state with aria-selected and the open record with aria-current.
- Sortable headers report aria-sort, and column resize handles are separators with their width as a value and arrow key support.
- Filters, properties, status and owner pickers are menus with checkbox or radio items, arrow keys, and focus returned to the trigger.
- Views, record sections and the create form pickers are Arc segmented controls with arrow keys; statuses pair an icon with their label. Copy, call, note, create, delete and restore are announced through a polite live region.
- Statuses pair a tone with a text label, Going cold and overdue add words to their colour, and deal stages expose their name on the track.

## Motion

- View and section underlines are shared highlights on the morph spring for the pointer and land instantly from the keyboard.
- Row fills, hover and selection are instant. Filtering and sorting update the rows in place without moving every row.
- The filter bar and the bulk bar crossfade in one slot, so checking a row never shifts the table.
- Menus fade and lift 4px from their trigger in 200ms and leave faster. The record crossfades when another person opens.
- New timeline entries and completed tasks open and close their space on the smooth spring. Totals and counts roll digit by digit; deal tracks fill segment by segment.
- Buttons press to 0.97. Menu triggers answer with colour only. Reduced motion removes travel and updates numbers at once.

## Responsive behavior

- From 1080px the record panel sits beside the table and can be resized from its edge; below that it is a sheet opened from a row or the header.
- Below 900px the sidebar becomes a sheet behind the menu button, and the table scrolls sideways with a sticky person column.
- Below 600px rows become two line entries with name, company and status, the toolbar scrolls sideways with an edge fade, and New person becomes an icon button.
- In the preview frame and full screen the screen fills the viewport; inline it is up to 820px tall.

## Performance

- Only transform, opacity and height animate. Hover and selection fills are plain CSS with no animation.
- Filtering and sorting are one pass over the records per change; page or virtualize the table past a few thousand rows.
- Menus render in one layer outside the scrollers, and edge fades update through attributes without React renders.

## Notes for AI

- Give the screen a parent with a definite height: it fills it and never scrolls the page; the table, record and tasks scroll inside with hidden scrollbars and edge fades.
- Persist every change from onContactsChange. Records are immutable, so diff the previous list to find what changed.
- Map your pipeline to stages. Deals store an index, so reordering stages means migrating stage values.
- Copy email, Log call and Copy CSV are local actions. Wire a real dialer, mail composer or export by replacing those handlers.
- Brand marks are sample content drawn inline from Simple Icons (CC0). Replace brand with your own logos and never imply an endorsement.

## Related

- [Team directory](https://uiarc.dev/components/screens/team-directory/markdown): A complete people directory for a company. Filter by office, each shown with its local time, then browse team-grouped cards or a sortable table. It also has an org chart you rearrange by dragging, time off approvals, and a profile panel showing the hours each person shares with you.
- [Activity feed](https://uiarc.dev/components/blocks/activity-feed/markdown): A team activity feed grouped by day on a quiet avatar timeline, with a type filter, a live new updates button, expandable details, and a mark all read sweep.
- [Inbox triage](https://uiarc.dev/components/screens/inbox-triage/markdown): A support inbox where a team assigns, snoozes, resolves and replies to customer conversations, with views, channels and tags in the sidebar and the customer's billing, tags and linked issue beside the thread. Bulk select rows, triage from the keyboard with J, K, E and H, and undo any move.

## Guidance for AI tools

Blocks are complete, self-contained screens with sample data. Replace the sample data and connect the callbacks described above. Follow the declared prop types and do not invent props. Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.

Full library index: https://uiarc.dev/llms.txt
