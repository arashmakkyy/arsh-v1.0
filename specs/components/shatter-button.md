# Shatter button

> A delete button that breaks its row into falling glass shards, closes the gap, and reassembles on undo.

- Type: Component (special)
- Access: Arc Pro
- Page: https://uiarc.dev/components/shatter-button
- Markdown: https://uiarc.dev/components/shatter-button/markdown
- Source file: `registry/components/shatter-button/shatter-button.tsx`
- Dependencies: motion
- Keywords: special, motion, new, shatter button, glass break delete, delete animation, destructive button, shatter effect react, break apart animation, undo delete animation, voronoi shatter

## When to use

- Deleting a single row or card where a satisfying, clearly final moment helps people trust the action happened.
- Launch pages and product demos that want a memorable destructive interaction.
- Lists with undo, where the reverse animation makes recovery feel just as physical.

## When not to use

- Use hold-to-confirm when the action is irreversible and needs deliberate intent.
- Use a plain button with a dialog for bulk or permanent deletes that need a written warning.
- Avoid it in dense admin tables where people delete many rows in a row; the drama wears thin.

## Installation

Shatter button is part of Arc Pro. The live preview is public; the source and install command need Pro.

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
npx shadcn@latest add @uiarc-pro/shatter-button
```

### Manual

Signed-in Pro members can copy the source from the Manual tab on the docs page.

- Plans: https://uiarc.dev/pricing
- Create a Pro token: https://uiarc.dev/account#pro-access
- Setup guide: https://uiarc.dev/docs/ai#pro-access

## Usage

```tsx
import { Shatter, ShatterButton } from "@/components/arc/shatter-button/shatter-button";

export function MemberRow({ member, removed, onRemove }) {
  return (
    <Shatter shattered={removed} onShatteredChange={gone => gone && onRemove(member.id)}>
      <div className="row">
        <span>{member.name}</span>
        <ShatterButton aria-label={`Remove ${member.name}`} confirmLabel="Confirm">Remove</ShatterButton>
      </div>
    </Shatter>
  );
}
```

## API reference

### Shatter

Wraps a row, card, or any block that can be deleted. On shatter, cracks run out from the point of impact, the content breaks into glass shards cut along those cracks, the shards tumble away under gravity and fade, and the gap closes. Restoring plays the fall in reverse.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` (required) | `ReactNode` | – | The content that breaks. Shards are clipped copies of it, so text, images, and controls all break as they look. |
| `shattered` | `boolean` | – | Controlled state. Set it back to false to reassemble (undo). |
| `defaultShattered` | `boolean` | `false` | Initial state when uncontrolled. |
| `onShatteredChange` | `(shattered: boolean) => void` | – | Called with true when a ShatterButton inside confirms. |
| `pieces` | `number` | `16` | Number of shards. Seeds cluster near the impact, so shards are small there and large at the edges. |
| `collapse` | `boolean` | `true` | Close the gap after breaking, and reopen it on restore. |
| `onShatterEnd` | `() => void` | – | Called once the shards have fallen and the gap has closed. |
| `onRestoreEnd` | `() => void` | – | Called once the content is whole and interactive again. |
| `className` | `string` | – | Extra class on the root. |
| `style` | `CSSProperties` | – | Inline styles on the root. |

### ShatterButton

A destructive button that asks once, then breaks the surrounding Shatter from the exact point where it was pressed. Outside a Shatter it is a plain two step confirm button. Accepts all native button props.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | `"Delete"` | Resting label. |
| `confirmLabel` | `ReactNode` | `"Confirm"` | Label while waiting for the second press. Both labels share one grid cell, so the width never jumps. |
| `confirm` | `boolean` | `true` | Ask for a second press first. Set false to break on the first press. |
| `timeout` | `number` | `3000` | Milliseconds before an unconfirmed press resets. |
| `onConfirm` | `() => void` | – | Called when the action is confirmed, just before the content breaks. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space | First press arms the button, second press breaks the content from the middle of the button. |
| Escape | Disarms the button before confirming. |

## Accessibility

- ShatterButton is a native button; arming announces "Press again to confirm." through a polite live region.
- Moving focus away or waiting three seconds disarms it, so a stray first press never deletes.
- Once shattered, the content is inert and aria-hidden, so it leaves the tab order and the accessibility tree.
- Shards and cracks are decorative copies and are aria-hidden. Move focus somewhere useful after a delete, such as an undo button.

## Motion

- Cracks draw outward from the press point for 140ms while the content shivers, then the pieces separate.
- Shards near the impact fly first and fastest; each tumbles in 3D under gravity with a flat sheen that flickers as it turns, and fades.
- The row height closes on a critically damped spring while shards are still falling over the rows below.
- Restore replays the same trajectories backwards on an ease out, so the pieces seem to find each other. It is interruptible from either direction.
- Reduced motion drops the shards: the content fades and the gap closes, and restore fades it back.

## Responsive behavior

- Shards are measured from the rendered content, so any width works, including 320px rows.
- Touch presses break from the tap point; keyboard presses break from the middle of the button.
- Shards overflow the row on purpose and fall over content below; give the list a stable height if the page re-centres.

## Performance

- Only runs work while breaking or restoring: one motion value drives every shard through transforms and opacity.
- Each shard clones the content DOM once, so keep pieces around 12 to 24 and the content light (no video).
- Voronoi cells are computed with half plane clipping in a few microseconds per shard.

## Notes for AI

- Wrap each deletable row in its own Shatter and put a ShatterButton inside it; the button finds the Shatter through context.
- Keep the item in the list with shattered true until the undo window ends, or remove it after onShatterEnd.
- Always pair it with an undo: set shattered back to false and the row reassembles.
- Use it for moments that deserve weight: removing a member, deleting a project, clearing a draft. Not for bulk deletes.

## Related

- [Hold to confirm](https://uiarc.dev/components/hold-to-confirm/markdown): Confirm a destructive action by holding, not tapping.
- [Swipe actions](https://uiarc.dev/components/swipe-actions/markdown): Reveal row actions with a swipe, or from the same actions in a menu.
- [Confirm morph](https://uiarc.dev/components/confirm-morph/markdown): A destructive button that morphs into an inline confirmation, a spinner, and a result with undo.
- [Action button](https://uiarc.dev/components/action-button/markdown): A compact button for frequent toolbar actions.

## Also in loaders

- [Stretch refresh](https://uiarc.dev/components/stretch-refresh/markdown): Pull a feed down and a line stretches to tell you when to let go.
- [Feedback morph](https://uiarc.dev/components/feedback-morph/markdown): A feedback button that becomes a form, then a thank-you, in one shape.
- [Morph loader](https://uiarc.dev/components/morph-loader/markdown): Tiny loaders that morph between shapes and fold into a check or a cross when done.
- [Skeleton morph](https://uiarc.dev/components/skeleton-morph/markdown): Loading skeletons that grow into the real content, block by block, instead of swapping.
- [Celebrate button](https://uiarc.dev/components/celebrate-button/markdown): A button that bursts confetti from its own edges on success while the label morphs to done.
- [Black hole](https://uiarc.dev/components/black-hole/markdown): A delete transition that pulls the chosen items into a tiny singularity while the rest of the list bends around it; undo spins them back out.
- [Slide to confirm](https://uiarc.dev/components/slide-to-confirm/markdown): A slide-to-confirm control. The thumb pulls a liquid fill behind it and makes the track swell. It snaps back on a spring if released early. Past the threshold, the track draws into the thumb and the chevron morphs into a success check, with pending and error states.
- [Charge session](https://uiarc.dev/components/charge-session/markdown): An EV or device charging card. Energy packets flow from a charger along the cable into the battery pack, which fills toward a draggable charge limit. The charge curve tapers near full, and power, energy, time to limit and cost update live. Stop charging drains the flow.
- [Arming switch](https://uiarc.dev/components/arming-switch/markdown): An aircraft style guarded switch for dangerous actions such as a production deploy. Lift the translucent red cover on its hinge, throw the chrome bat toggle until it snaps over center and the lamp flickers on, then press and hold the lamp to run the action. Closing the cover throws an armed switch back to safe.
- [Padlock toggle](https://uiarc.dev/components/padlock-toggle/markdown): A privacy switch drawn as a polished steel padlock. Push the shackle down or tap it: the shackle snaps into the body, the body bounces, the keyhole lights up in the accent and the label rolls from Public to Private. Unlocking pops the shackle against its collar and swivels it open.
- [Dot matrix loader](https://uiarc.dev/components/dot-matrix-loader/markdown): Six dot grid loaders that play a pattern while waiting, fill in their own order as progress arrives and resolve into a check or cross drawn in dots.

## Guidance for AI tools

Shatter button: A delete button that breaks its row into falling glass shards, closes the gap, and reassembles on undo. Follow the declared prop types and do not invent props. Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.

Full library index: https://uiarc.dev/llms.txt
