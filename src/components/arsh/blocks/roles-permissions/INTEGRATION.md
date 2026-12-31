# Roles and Permissions

A permissions matrix with group toggles that ripple, role duplication and a review bar.

## When to use

- Workspace settings where admins edit what each role can do.
- Permission matrices with grouped permissions and a review step before saving.

## When not to use

- Use team-members to assign roles to people.
- Use switch rows in settings-page for a few on and off settings.
- Use security-settings for personal account security.

## Installation

```bash
npx shadcn@latest add @arsh/roles-permissions
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed as a registry dependency).

## Usage

```tsx
import { RolesPermissions } from "@/components/arsh/blocks/roles-permissions";

export default function WorkspaceRoles() {
  return (
    <section>
      <RolesPermissions />
    </section>
  );
}
```

Use this on a workspace settings page to edit what each role can do. Load roles, permission groups and grants from your authorization API and connect Save to it; saving in the preview is simulated.

## API reference

### RolesPermissions

A permissions matrix with role columns, collapsible permission groups, group toggles, role duplication and a review bar for unsaved changes. Roles, groups, grants and members are inline constants (`ROLES`, `GROUPS`, `GRANTED`, `MEMBERS`) in `data.ts`, and saving is simulated. Also the default export.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Extra classes merged onto the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | Moves focus across the matrix, snapping to the nearest cell in the next row. |
| Home / End | Jumps to the first or last cell in the row. |
| Ctrl + Home / Ctrl + End | Jumps to the first or last cell in the grid. |

## Accessibility

- The matrix uses grid, row, rowheader and columnheader roles with a single tab stop.
- Cells are checkbox buttons, group toggles report `aria-checked="mixed"`, and locked owner cells use `aria-disabled`.
- A polite status region announces toggles and save progress.

## Motion

- Group toggles ripple across their permissions and a column band follows the hovered role.
- Unsaved dots pop in and the review bar slides up while changes exist.
- Reduced motion removes the ripple and springs.

## Responsive behavior

- The matrix scrolls sideways with sticky permission labels, so role columns stay aligned on narrow screens.
- Below a 540px container the label and role columns shrink proportionally and group counts hide.
- The review bar stays within the card while there are unsaved changes.

## Notes for AI agents

- Use on a workspace settings page for editing what each role can do.
- Replace `ROLES`, `GROUPS`, `GRANTED` and `MEMBERS` in `data.ts` with data from your authorization API.
- Connect Save changes to your API; it only shows a simulated saved state.
