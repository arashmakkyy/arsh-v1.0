# Notification preferences

> A notification routing matrix of events by channel with column ripple toggles, per-row mute, autosave ticks with undo, a project overrides drawer, and a live preview of every enabled channel.

- Type: Block
- Page: https://uiarc.dev/components/blocks/notification-preferences
- Markdown: https://uiarc.dev/components/blocks/notification-preferences/markdown

- Access: Arc Pro
- Registry id: `notification-preferences`
- Source file: `registry/blocks/notification-preferences/notification-preferences.tsx`
- Built from: Button, Drawer, Select, Avatar
- Keywords: notification preferences, notification settings, channels, email push slack, routing matrix, autosave, undo, project overrides, notification preview, mute

Render <NotificationPreferences /> for the demo, or pass categories, channels, routing, muted, projects and overrides with your own data. Pass an onChange that returns a promise to drive the Saving, saved tick and retry states.

## When to use

- A notifications settings page with more than a handful of events and more than two channels.
- Products where teams need per-project exceptions to a personal default.
- When people keep asking what a notification will look like before turning it on.

## When not to use

- Use settings-page for a few notification switches next to profile, security and billing, including quiet hours.
- Use roles-permissions for who can do what; it is a permission matrix with a review bar, not a delivery matrix.
- Use notification-center or notification-inbox to read notifications rather than configure them.

## Installation

Notification preferences is part of Arc Pro. The live preview is public; the source and install command need Pro.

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
npx shadcn@latest add @uiarc-pro/notification-preferences
```

### Manual

Signed-in Pro members can copy the source from the Manual tab on the docs page.

- Plans: https://uiarc.dev/pricing
- Create a Pro token: https://uiarc.dev/account#pro-access
- Setup guide: https://uiarc.dev/docs/ai#pro-access

## Usage

```tsx
import { NotificationPreferences } from "@/components/arc/blocks/notification-preferences/notification-preferences";

export function NotificationSettings() {
  return (
    <NotificationPreferences
      onChange={state => fetch("/api/notification-routing", { method: "PUT", body: JSON.stringify(state) }).then(response => {
        if (!response.ok) throw new Error("Save failed");
      })}
    />
  );
}
```

## API reference

### NotificationPreferences

A notification routing matrix. Events grouped by category are rows, channels are columns of compact checkboxes, and a live preview shows exactly what the selected event looks like in every enabled channel. Every change autosaves with a tick on the changed cell and an undo toast; project overrides open in a drawer that marks and resets each cell that differs from the default.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Notifications"` | Block heading. |
| `description` | `string` | `"Choose where each event reaches you. Changes save as you go."` | Line under the heading. Pass an empty string to hide it. |
| `categories` | `EventCategory[]` | `categories` | Event groups in display order. Each event has an id, a label, the preview copy for every channel (email subject and preheader, push title and body, Slack lead and detail, in-app text and context), an optional actor photo, optional locked channels with a reason, and an optional unmutable reason. |
| `channels` | `Channel[]` | `email, push, slack, inApp` | Columns, each with an id, a label and a short label for narrow layouts. Ids are email, push, slack and inApp. |
| `routing` | `Record<string, Record<ChannelId, boolean>>` | `defaultRouting` | Initial workspace default: which channels each event goes to. |
| `muted` | `string[]` | `["status"]` | Event ids that start muted. A muted event keeps its channel choices but sends nothing. |
| `projects` | `Project[]` | `projects` | Projects that can override the default, each with an id, name and lead. |
| `overrides` | `Record<string, Record<string, Partial<Record<ChannelId, boolean>>>>` | `defaultOverrides` | Initial per-project cells, keyed by project then event. Only cells that differ from the default count as overrides. |
| `recipient` | `{ name: string; email: string; workspace: string }` | `Emma Collins at Northwind` | Who the preview is addressed to: the email destination and the sender name on every channel. |
| `defaultEvent` | `string` | – | Event shown in the preview on first render. Defaults to the first event. |
| `onChange` | `(state: NotificationPreferencesState) => void \| Promise<void>` | – | Called once changes settle (debounced), with the full routing, muted list and overrides. Return a promise: while it runs the status reads Saving, when it resolves the changed cells show a saved tick, and a rejection shows Couldn't save with a retry. Without it, saving is simulated. |
| `className` | `string` | – | Class on the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | Move between event names, cells, mute buttons and column headers like a spreadsheet. Only one element in the table is a tab stop. |
| Home / End | Jump to the first or last element in the row. With Ctrl, the first or last in the table. |
| Space / Enter | On a cell, turn that channel on or off. On a column header, set the whole channel. On an event name, show it in the preview. On the bell, mute or unmute the event. |
| Cmd or Ctrl + Z | Undo the last change, from anywhere in the block or the drawer. Repeat to step further back. |
| Escape | Closes the overrides drawer and returns focus to its trigger. |

## Accessibility

- The matrix is role="grid" with row groups named by category, row headers for events and column headers for channels.
- Cells and column headers are role="checkbox"; a column header reports mixed when only some events use that channel. Locked cells state why they are always on.
- Mute buttons use aria-pressed with a name that includes the event.
- Every change, undo, and save failure is announced in a polite live region; the toast is also a status region.
- The overrides drawer is a modal dialog with focus trapped inside and returned to the trigger on close.
- Pointer focus draws no ring; keyboard focus shows Arc's shared focus ring. Keyboard position shows as a row fill and a tile behind the focused cell.

## Motion

- A column header toggle ripples down its column: each changed cell fills one row after the next on a no-overshoot spring, and a soft ring spreads from it.
- A saved tick pops beside each changed cell when its save resolves, holds, then fades.
- The selected-event bar glides between rows on the shared morph spring.
- In the preview, a channel that turns on grows in on a smooth spring and one that turns off collapses, so the stack closes its gap. Switching events crossfades the whole preview.
- The status label crossfades inside a cell sized to the longest label, so it never changes width.
- Reduced motion removes the ripple, glide, height and travel; state, ticks and toasts still update immediately.

## Responsive behavior

- From 880px the preview sits beside the matrix; below it drops under the matrix.
- Below 560px each event takes two lines: its name and mute button, then its four channel cells under full-width column headers.
- Every cell, mute button and column header is at least 44px square.
- The overrides drawer slides over the card on wide layouts and becomes a page-level bottom sheet on narrow ones, so it opens where the trigger is.

## Performance

- Per-frame work runs in Motion animations (ripple, ticks, fills); state changes only on user actions and save results.
- Saves are debounced (about 380ms), so a burst of toggles results in one onChange call.
- Designed for up to about 30 events and 4 to 5 channels. For more, split categories into separate sections.

## Notes for AI

- Choose it for a dedicated notifications screen where people route many event types across several channels and want to see the result before it happens.
- Keep preview copy real and specific per event; the preview is the reason the block exists. Use actor photos for events a person triggers and the app mark for system events.
- Lock channels that must stay on for security (sign-in alerts by email) with a short reason, and mark those events unmutable.
- Quiet hours, digests and delivery schedules do not belong here; put them in settings-page or a separate section.
- Slack uses its real brand mark; other channels use plain icons.

## Related

- [Settings page](https://uiarc.dev/components/blocks/settings-page/markdown): Account settings with a gliding section nav and a save bar that morphs in as you edit.
- [Roles and permissions](https://uiarc.dev/components/blocks/roles-permissions/markdown): A permissions matrix with group toggles that ripple, role duplication and a review bar.
- [Notification center](https://uiarc.dev/components/blocks/notification-center/markdown): A home for updates with read state, grouped information, and animated disclosure.
- [Settings command](https://uiarc.dev/components/blocks/settings-command/markdown): Workspace settings where a search field grows into a palette that flies you to any setting.

## Guidance for AI tools

Blocks are complete, self-contained screens with sample data. Replace the sample data and connect the callbacks described above. Follow the declared prop types and do not invent props. Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.

Full library index: https://uiarc.dev/llms.txt
