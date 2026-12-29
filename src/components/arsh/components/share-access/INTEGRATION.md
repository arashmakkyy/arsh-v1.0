# Share Access

A share panel: invite people as validated email chips with suggestions, change roles from a compact menu, remove with undo, switch link access and copy the link, with every change landing in place.

## When to use

- A Share button on a document, board or project that controls who can open it and what they can do.
- Inviting teammates by email with suggestions from a workspace directory.
- Managing link sharing next to per person access in one place.

## When not to use

- Inviting people to a whole workspace with seats and plans.
- A lone public link with nothing else to manage (a copy button is enough).
- Organisations with hundreds of members and groups (use a full settings page with a data table).

## Installation

```bash
npx shadcn@latest add @arsh/share-access
```

The panel draws its own floating surface; when placing it inside a popover primitive, keep that popover's content unstyled.

## Usage

```tsx
import * as Popover from "@radix-ui/react-popover";
import { ShareAccess } from "@/components/arsh/share-access";

export function ShareButton({ doc }: { doc: Doc }) {
  const [open, setOpen] = useState(false);
  const { data: members, mutate } = useMembers(doc.id);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger>Share</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8}>
          <ShareAccess
            title={doc.title}
            members={members}
            onMembersChange={(next) => mutate(api.setMembers(doc.id, next), { optimisticData: next })}
            directory={workspace.people}
            link={doc.url}
            selfId={me.id}
            onInvite={(people, role) => api.invite(doc.id, people, role)}
            onDone={() => setOpen(false)}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Q3 launch plan"` | Name of what is being shared, used in the heading and the accessible name. |
| `members` | `readonly ShareAccessMember[]` | – | People with access: `{ id, email, name?, src?, role: "owner" \| "editor" \| "commenter" \| "viewer", pending? }`. Pass with `onMembersChange` to control the list. |
| `defaultMembers` | `readonly ShareAccessMember[]` | `[]` | Initial members when uncontrolled. |
| `onMembersChange` | `(members: ShareAccessMember[]) => void` | – | Called with the new list after an invite, a role change, a removal or an undo. |
| `access` | `"restricted" \| "link"` | – | Who can open it without an invite. Pass with `onAccessChange` to control it. |
| `defaultAccess` | `"restricted" \| "link"` | `"restricted"` | Initial general access when uncontrolled. |
| `onAccessChange` | `(access: ShareGeneralAccess) => void` | – | Called when general access changes. |
| `linkRole` | `"viewer" \| "commenter" \| "editor"` | – | What anyone with the link can do. Its menu slides in beside general access when the link is open. |
| `defaultLinkRole` | `ShareRole` | `"viewer"` | Initial link role when uncontrolled. |
| `onLinkRoleChange` | `(role: ShareRole) => void` | – | Called when the link role changes. |
| `directory` | `readonly ShareAccessContact[]` | `[]` | People to suggest while typing: `{ email, name?, src? }`. Matches the start of any name part or the email; people who already have access or are already chips are left out. Typing a directory name exactly also resolves to that person. |
| `link` | `string` | – | The link Copy link puts on the clipboard. Defaults to the current page URL. |
| `selfId` | `string` | – | Id of the member using the app, marked (you). |
| `defaultInviteRole` | `ShareRole` | `"editor"` | Role preselected for new invites. |
| `onInvite` | `(people: ShareAccessContact[], role: ShareRole) => void \| Promise<void>` | – | Called with the valid chips and role when Invite is pressed. Return a promise to show Sending; if it rejects, the chips stay and a message explains it. Once it resolves the people join the list as pending. |
| `onCopyLink` | `(link: string) => void` | – | Called after the link is on the clipboard. |
| `onDone` | `() => void` | – | Shows a Done button that calls this, for example to close the popover. |
| `labels` | `Partial<ShareAccessLabels>` | – | Overrides for every visible string, including role names and descriptions. |
| `className` | `string` | – | Class on the panel. |
| `style` | `CSSProperties` | – | Inline styles on the panel. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Type, then Enter | Adds the highlighted suggestion, or turns what you typed into a chip. With chips and nothing typed, Enter sends the invite. |
| Comma / Semicolon / Tab | Turns what you typed into a chip. Space does too once the text contains an @. |
| Arrow Down / Arrow Up | Moves through suggestions. |
| Backspace | In an empty field, the first press marks the last chip and the second removes it. |
| Escape | Clears the text and closes suggestions; in a menu, closes the menu and returns focus to its trigger. |
| Enter / Space on a role | Opens the role menu; arrows move, Enter picks, and typing a letter jumps to an option. |

## Accessibility

- The panel is a section named after the heading. The field is a combobox with a listbox of suggestions, `aria-activedescendant` for the highlighted one and `aria-expanded`.
- An invalid address sets `aria-invalid`, is marked with an icon as well as color, and its message is linked with `aria-describedby`.
- Each chip has a Remove button named with the person. Each role trigger is named with the person and the current role, such as "Role for Nathan Cole: Can edit".
- Role and access menus are dropdown menus with radio items, so the current choice is announced as checked and focus returns to the trigger.
- Adding and removing chips, invites, role changes, removals, undo, access changes and copying are announced in a polite live region.
- Copy link keeps its width across Copy link, Link copied and Couldn't copy, and the failure state pairs an icon with text.
- Pointer focus draws no ring; keyboard focus shows the shared focus ring. Hovered and focused triggers and rows take a muted background.

## Motion

- Chips pop in from 80 percent scale on the snappy spring and the field reflows around them with layout transforms, so the caret slides to its new spot.
- Suggestions open under the field with a short scale and fade, and the highlight slides between rows as a shared layout element.
- The error line and the invite row expand and collapse in height on the smooth spring, which never overshoots.
- New people expand into the list with a brief accent tint that fades over a second. A removed row folds its height to zero while the rows below slide up, and the undo bar slides in beneath.
- Role labels crossfade vertically while the trigger's width follows the new label on the morph spring, so the chevron glides instead of jumping. The count of people rolls.
- The lock turns into a globe with a small rotation, the description rolls to its new line and the link role menu slides in from the end without moving anything else.
- Copy link swaps to a check and Link copied in place, then back after 1.8 seconds.
- With reduced motion all of it applies at once: no pops, rolls, slides or height animation.

## Responsive & RTL

- The panel is up to 440px wide and fills narrower containers. At 420px and below padding tightens and the link role moves under the general access line.
- Long names and emails truncate with an ellipsis in rows and chips; the full value is in the accessible name.
- Chips wrap onto new lines inside the field as it grows; menus stay inside the viewport with collision padding.
- Layout uses logical properties throughout, so the panel mirrors under `dir="rtl"` while Latin names, emails and role labels keep their reading order.

## Notes for AI agents

- Use it as the content of a share popover or dialog for any object with per person access: documents, boards, projects, folders.
- Control members and persist every change; the component emits the whole next list. Use optimistic updates so rows land instantly.
- Return a promise from `onInvite` for the server call. Reject it to keep the chips so the person can retry.
- Pass `directory` from your workspace so people are suggested with photos. Anyone else can still be invited by email.
- Owner rows cannot be changed or removed. Map any other permission scheme to the three roles.
