# Charge session

An EV or device charging card. Energy packets flow from a charger along the cable into the battery pack, which fills toward a draggable charge limit. The charge curve tapers near full, and power, energy, time to limit and cost update live. Stop charging drains the flow.

## When to use

- An EV or fleet app that shows a live charging session with a charge limit.
- A charge point operator console where staff watch power, energy and cost for one bay.
- A product page that demonstrates how your charging network reports time to full and cost.

## When not to use

- Use usage-meter or progress for a static quota or a simple percentage.
- Use gauge for a single live reading without a session, curve or cost.
- Use a table or a chart block to compare many sessions at once.

## Installation

```bash
npx shadcn@latest add @arsh/charge-session
```

Requires the Arsh foundation tokens in the host app.

## Usage

```tsx
import { ChargeSession } from "@/components/arsh/charge-session";

export function DepotCharger() {
  return (
    <ChargeSession
      title="Bay 12, depot charger"
      location="North yard, 350 kW"
      capacity={98}
      maxPower={350}
      startCharge={22}
      defaultLimit={85}
      rate={0.38}
      currency="EUR"
      locale="de-DE"
      onLimitChange={(limit) => api.setChargeLimit("bay-12", limit)}
      onStateChange={(state, detail) => state === "stopped" && api.stopSession("bay-12", detail)}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Fast charger 4"` | Name of the charger or device, shown as the card heading. |
| `location` | `string` | `"Harbor Street hub, 150 kW"` | Secondary line under the title. Pass an empty string to hide it. |
| `capacity` | `number` | `77` | Usable battery capacity in kWh. |
| `maxPower` | `number` | `150` | Peak charging power in kW, reached on the flat part of the curve. |
| `startCharge` | `number` | `34` | State of charge in percent when the session starts, and where Start new session returns to. |
| `defaultLimit` | `number` | `80` | Charge limit in percent to start with. The component owns it after mount; read it with `onLimitChange`. |
| `minLimit` | `number` | `50` | Lowest limit the marker can be set to, in percent. |
| `taperAt` | `number` | `50` | State of charge in percent where the power starts to taper toward full. |
| `rate` | `number` | `0.42` | Price per kWh in the session currency. |
| `currency` | `string` | `"USD"` | ISO 4217 currency code for the cost. |
| `locale` | `string` | `"en-US"` | Locale used to format the cost. |
| `speed` | `number` | `1` | Multiplies simulated time. At 1, one second on screen is forty seconds of charging. 0 holds the session still while the flow keeps moving. |
| `paused` | `boolean` | `false` | Holds the session and the flow on their current frame. The limit and the button still work. |
| `accent` | `string` | – | Any CSS color for the energy, the fill and the traveled curve. Defaults to the accent. |
| `onStateChange` | `(state, detail) => void` | – | Called when charging stops, resumes, reaches the limit or a new session starts, with the charge, energy, cost and limit at that moment. |
| `onLimitChange` | `(limit: number) => void` | – | Called with the new limit in percent when a drag or key press settles. |
| `label` | `string` | – | Accessible name of the card. Defaults to the title. |
| `labels` | `Partial<ChargeSessionLabels>` | – | Override any UI string. |
| `className` | `string` | – | Class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Keyboard interactions

- The limit marker is a focusable slider. Arrows move it by 1%, Shift with an arrow or Page Up and Page Down by 10%, Home and End jump to the minimum and to 100%.
- The action button is a native button: Tab to reach it, Enter or Space to stop, resume or start a new session.

## Accessibility

- The card is a labelled group with a real heading. Power, energy added, time to limit and cost are a description list, so each value is read with its name.
- The limit slider is named Charge limit, with value text such as "Charge limit 80%, about 23 minutes to go". The drag hint is linked with `aria-describedby`.
- Stopping, resuming, reaching the limit, starting a new session and a settled limit change are announced in a polite live region with the charge, energy and cost at that moment.
- The action button keeps one accessible label at a time and its width never changes.
- The scene and the curve plot are hidden from assistive technology; every value they show is also in the stats, the header or the slider.
- State never relies on color: the header pairs an icon with Charging, Stopped or Charged to limit, and time to limit reads Paused or Done.

## Motion

- One requestAnimationFrame loop advances the session and writes SVG attributes, positions and text directly; React renders only when the session state changes.
- Packets move along an arc-length table of the cable curve at an even pace, glide through the nub and slow as they meet the fill front, where each landing briefly brightens the front.
- Power follows the charge curve times an availability level that ramps up on start and drains exponentially on stop, so the numbers, the LED, the cable core, the packet pace and the live point on the curve all fall away together.
- Dragging the limit is one to one with the pointer; the pill lifts slightly while held. Raising the limit after the pack is full resumes charging, lowering it below the charge completes the session.
- The loop stops offscreen, in background tabs, when paused, and once the flow has fully drained.
- With reduced motion the session holds still: packets sit at even spacing along the path to show direction, values are current, and stop, resume and the limit all update at once.

## Responsive & RTL

- The scene is one SVG with a fixed aspect ratio that scales to any width; the limit pill is HTML placed in container units, so its text and 44px touch target keep their real size.
- The curve stretches to its container with non-scaling strokes; its labels and live point are HTML so they stay crisp and round.
- Above 640px container width the curve sits beside a two-by-two stats grid. Below 420px padding tightens and the action button spans the card.
- Dragging uses `touch-action: pan-y` on the scene, so vertical page scroll still works on phones.
- In RTL the scene and curve mirror, the pill and live point track from the inline start, and arrow keys follow the visual direction.

## Notes for AI agents

- Use it for EV charging apps, fleet and depot dashboards, charge point operator consoles, or any device charging flow where time to full and cost matter.
- The session is simulated from `capacity`, `maxPower`, `taperAt` and `rate`. For a real session, map your live state of charge onto `startCharge` and keep `speed` low, or say clearly that the view is an estimate.
- Keep the title to the charger or vehicle name and put the site and peak power in `location`.
- Stopping is local; wire `onStateChange` to your backend before calling it a real stop.
