# Shatter button

A delete button that breaks its row into falling glass shards, closes the
gap, and reassembles on undo. Wrap each deletable row in its own `Shatter`
and put a `ShatterButton` inside it; the button finds the wrapper through
context and breaks the content from the exact press point.

## When to use

- Deleting a single row or card where a satisfying, clearly final moment
  helps people trust the action happened.
- Lists with undo, where the reverse animation makes recovery feel
  physical.

## When not to use

- Irreversible actions that need deliberate intent (use hold-to-confirm).
- Bulk or permanent deletes that need a written warning (plain button
  with a dialog), and dense admin tables with many deletes in a row.

## Install

```bash
npx shadcn@latest add @arsh/shatter-button
```

Requires the Arsh foundation tokens (`foundation.css`) and the
`arsh-motion-tokens` bootstrap item. npm dependency: `motion`.

## Usage

```tsx
import { Shatter, ShatterButton } from "@/components/arsh/shatter-button";

export function MemberRow({ member, removed, onRemove }) {
  return (
    <Shatter shattered={removed} onShatteredChange={(gone) => gone && onRemove(member.id)}>
      <div className="row">
        <span>{member.name}</span>
        <ShatterButton aria-label={`Remove ${member.name}`} confirmLabel="Confirm">
          Remove
        </ShatterButton>
      </div>
    </Shatter>
  );
}
```

Keep the item in the list with `shattered` true until the undo window
ends, or remove it after `onShatterEnd`. Always pair it with an undo:
set `shattered` back to false and the row reassembles. Move focus
somewhere useful after a delete, such as an undo button.

## API reference

### Shatter props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` (required) | `ReactNode` | – | The content that breaks. Shards are clipped copies of it. |
| `shattered` | `boolean` | – | Controlled state. Set false to reassemble. |
| `defaultShattered` | `boolean` | `false` | Initial state when uncontrolled. |
| `onShatteredChange` | `(shattered: boolean) => void` | – | Called with true when a button inside confirms. |
| `pieces` | `number` | `16` | Number of shards, clustered near the impact. |
| `collapse` | `boolean` | `true` | Close the gap after breaking; reopen on restore. |
| `onShatterEnd` | `() => void` | – | Shards have fallen and the gap has closed. |
| `onRestoreEnd` | `() => void` | – | Content is whole and interactive again. |
| `className` / `style` | `string` / `CSSProperties` | – | Root element. |

### ShatterButton props

Accepts all native button props. Outside a `Shatter` it is a plain
two-step confirm button.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | `"Delete"` | Resting label. |
| `confirmLabel` | `ReactNode` | `"Confirm"` | Label while armed; both share one grid cell. |
| `confirm` | `boolean` | `true` | Ask for a second press first. |
| `timeout` | `number` | `3000` | Milliseconds before an unconfirmed press resets. |
| `onConfirm` | `() => void` | – | Called when confirmed, just before the break. |

## Notes for AI agents

- Keyboard: Enter/Space arms, second press breaks from the button centre;
  Escape or blur disarms. Arming announces "Press again to confirm."
  through a polite live region.
- Once shattered, content is inert and `aria-hidden`; shards and cracks
  are decorative copies.
- Cracks draw outward for 140ms while the content shivers, then shards
  tumble in 3D under gravity with a flickering sheen and fade; the row
  height closes on a critically damped spring. Restore replays the same
  trajectories backwards and is interruptible from either direction.
- Reduced motion drops the shards: content fades and the gap closes.
- Each shard clones the content DOM once, so keep `pieces` around 12–24
  and the content light. Shards overflow the row on purpose and fall
  over content below.
- RTL: layout is fully logical; the break follows the physical press
  point in either direction. Dark mode lightens the armed accent fill
  while keeping a white label.
