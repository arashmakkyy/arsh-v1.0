# Padlock toggle

A privacy switch drawn as a polished steel padlock. Push the shackle down or tap it: the shackle snaps into the body, the body bounces, the keyhole lights up in the accent and the label rolls from Public to Private. Unlocking pops the shackle against its collar and swivels it open.

## When to use

- A share dialog or project header where Public and Private is the one decision that matters.
- Turning on end to end encryption for a vault, a chat or a folder.
- A product page that shows off how your app handles privacy.

## When not to use

- Use switch for ordinary settings in a list or a form.
- Use arming-switch for a destructive action that needs a guarded confirmation.
- Use a radio group or segmented control when there are more than two visibility levels.

## Installation

```bash
npx shadcn@latest add @arsh/padlock-toggle
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` in the host app.

## Usage

```tsx
import { PadlockToggle } from "@/components/arsh/components/padlock-toggle";

export function VaultPrivacy() {
  const [locked, setLocked] = useState(false);
  return (
    <PadlockToggle
      label="End to end encryption"
      checked={locked}
      onCheckedChange={setLocked}
      onLabel="Encrypted"
      offLabel="Not encrypted"
      onDescription="Only devices you approve can read these files"
      offDescription="Files are readable by workspace admins"
    />
  );
}
```

## API reference

### PadlockToggle

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` | `boolean` | – | Controlled locked state. Leave it out for uncontrolled use. |
| `defaultChecked` | `boolean` | `false` | Initial locked state when uncontrolled. |
| `onCheckedChange` | `(locked: boolean) => void` | – | Called when a click, key press, push or pull asks to lock or unlock. |
| `onSnap` | `(locked: boolean) => void` | – | Called at the physical moment the shackle lands or hits its collar. Use it for a click sound. |
| `onLabel` | `string` | `"Private"` | State word shown while locked. |
| `offLabel` | `string` | `"Public"` | State word shown while unlocked. |
| `onDescription` | `string` | `"Only you and invited members can open it"` | Line under the state word while locked. Empty string hides it. |
| `offDescription` | `string` | `"Anyone with the link can view"` | Line under the state word while unlocked. Empty string hides it. |
| `label` | `string` | – | Accessible name. Defaults to `onLabel`, reading as "Private, switch, on". |
| `size` | `number` | `132` | Width of the padlock in pixels. Shrinks to fit narrow containers. |
| `name` | `string` | – | Submits `"on"` with a form under this name while locked. |
| `haptics` | `boolean` | `true` | Short vibration on the snap and the pop, where supported. |
| `disabled` | `boolean` | `false` | Dims the padlock and locks it in its current state. |
| `accent` | `string` | – | Any CSS color for the keyhole light. Defaults to the accent. |
| `className` | `string` | – | Class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves focus to the padlock; the light streak brightens across the metal. |
| Space | Presses the padlock down while held and toggles it on release. |
| Enter | Toggles the padlock. |

## Accessibility

- Native button with `role="switch"` and `aria-checked`, named by `label` or the locked state word.
- The current description is linked with `aria-describedby`; the drawing is hidden from assistive technology.
- State never relies on keyhole color: the word and description change with it.
- Drag is an extra: every action is also a tap, click or key press. Disabled uses the native attribute.
- Keyboard focus shows the shared focus outline plus the brightened light streak.

## Motion

- Locking springs the swivelled shackle back into line and slams it into the body; the body dips and bounces, the keyhole ignites in the accent, a ring runs out from the keyhole and the label rolls to Private.
- Unlocking pops the shackle up against its collar and swivels it open while the body kicks back.
- Push the open shackle down and it follows the finger, snapping shut past the latch point; pull a locked shackle up and it gives a little, then pops free. A flick toward the body locks on release.
- The lit keyhole breathes gently and a streak of light follows the pointer across the brushed body.
- With reduced motion the shackle and label crossfade without travel, bounce or pulse.

## Responsive & RTL

- The padlock follows the `size` prop and shrinks to 56% of the container width, keeping its proportions.
- Both state words and descriptions share one grid cell, so the caption never changes size; long descriptions wrap.
- The drawing is symmetric, captions are bidi-isolated, and drag is vertical, so RTL mirrors cleanly.
- Touch uses the same push and pull; the padlock sets `touch-action: none` so dragging it does not scroll the page.

## Notes for AI agents

- Use it for one prominent privacy, sharing or encryption setting where the moment of locking deserves weight.
- Keep `onLabel` and `offLabel` to one or two words and put the consequence in the descriptions.
- In controlled mode update `checked` optimistically and revert on failure; the shackle springs back when `checked` does not follow a request.
- Use `onSnap`, not `onCheckedChange`, to play sounds so the click lands with the metal.
- It is a showpiece: use one per view. For lists of settings use switch.
