# Server rack

> An infrastructure status view drawn as a rack of brushed metal servers whose activity lights blink with live load. Click or drag a unit and it slides out like a drawer on telescopic rails, showing live CPU, memory and network sparklines on its lid. A faulty unit pulses amber and restarts with a full power cycle, ending in a light sweep when it is back online.

- Type: Component (special)
- Access: Arc Pro
- Page: https://uiarc.dev/components/server-rack
- Markdown: https://uiarc.dev/components/server-rack/markdown
- Source file: `registry/components/server-rack/server-rack.tsx`
- Dependencies: lucide-react
- Keywords: special, data, status, infrastructure, monitoring, devops, drag, physics, sparkline, metal, new, server rack, rack, data center, server, host, health, restart, power cycle, cpu, memory, network, drawer, homelab, brushed metal, led

## When to use

- An infrastructure dashboard where operators think in racks and units and need to spot the failing host at a glance.
- An incident view that lets someone inspect a host's recent CPU, memory and network and restart it in place.
- A landing page or docs page for a monitoring, hosting or bare metal product that should feel tactile.

## When not to use

- Use a data grid or table for fleets of dozens or hundreds of hosts; the rack reads best with about four to twelve units.
- Use metric-card or sparkline for a single metric without the physical layout.
- Use a plain list with status badges for cloud instances that have no physical position.

## Installation

Server rack is part of Arc Pro. The live preview is public; the source and install command need Pro.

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
npx shadcn@latest add @uiarc-pro/server-rack
```

### Manual

Signed-in Pro members can copy the source from the Manual tab on the docs page.

- Plans: https://uiarc.dev/pricing
- Create a Pro token: https://uiarc.dev/account#pro-access
- Setup guide: https://uiarc.dev/docs/ai#pro-access

## Usage

```tsx
import { ServerRack, type ServerRackUnit } from "@/components/arc/server-rack/server-rack";

const units: ServerRackUnit[] = [
  { id: "edge-sw", name: "edge-sw", role: "Top of rack switch", kind: "switch", load: 0.3, network: 22 },
  { id: "app-1", name: "app-1", role: "Checkout API", load: 0.52, memory: 0.61, network: 1.8, uptimeDays: 12 },
  { id: "app-2", name: "app-2", role: "Checkout API", load: 0.49, memory: 0.58, network: 1.7, status: "error",
    issue: "Health check failing, 5xx rate at 22%" },
  { id: "pg-1", name: "pg-1", role: "Postgres primary", size: 2, load: 0.66, memory: 0.8, network: 3.2 },
  { id: "backup", name: "backup", role: "Backup storage", kind: "storage", size: 2, load: 0.12 },
];

export function RackOverview() {
  return (
    <ServerRack
      title="Rack A2"
      location="Amsterdam, hall 1"
      units={units}
      onPowerCycle={unit => api.restart(unit.id)}
      onStatusChange={(id, status) => status === "healthy" && api.ackIncident(id)}
    />
  );
}
```

## API reference

### ServerRack

An infrastructure status view drawn as a rack of brushed metal 1U and 2U units: servers with vents or fans behind hex grilles, a top of rack switch with port lights, and a storage shelf with drive lights. Every activity light blinks at a rate that follows its unit's live load and a faulty unit pulses amber. Click a unit or drag it down and it slides out like a drawer on telescopic rails, revealing live CPU, memory and network sparklines on a display set into its lid. The power button on each faceplate, or Power cycle on the lid, runs a full restart: lights die, fans coast down, a lamp test, boot, and a light sweep with a wave through the rack when the unit is back online.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `units` | `ServerRackUnit[]` | `SERVER_RACK_UNITS (eight units, api-03 in error)` | Devices from the top of the rack to the bottom. Each is { id, name, role?, kind?: "server" \| "switch" \| "storage", size?: 1 \| 2, load?, memory?, network?, status?: "healthy" \| "error", issue?, uptimeDays? }. load and memory are typical values from 0 to 1, network is typical throughput in Gb/s. |
| `title` | `string` | `"Rack B4"` | Rack name, shown as the heading. |
| `location` | `string` | `"Frankfurt, hall 2, row C"` | Site line under the title; the rack height in units is added after it. Pass an empty string to hide it. |
| `openId` | `string \| null` | – | Controlled open unit. Pair it with onOpenChange. |
| `defaultOpenId` | `string \| null` | `The first unit in error` | Unit that slides out on its own a moment after the rack first scrolls into view, when uncontrolled. Pass null to keep every unit in. |
| `onOpenChange` | `(id: string \| null) => void` | – | Called when a click, a drag release, a key or Escape asks to open or close a unit. |
| `onPowerCycle` | `(unit: ServerRackUnit) => void` | – | Called when a power cycle starts, from the faceplate button or the lid. Wire it to your restart API. |
| `onStatusChange` | `(id: string, status: "healthy" \| "error" \| "restarting") => void` | – | Called when a unit starts restarting and when it is back online. |
| `restartDuration` | `number` | `2800` | Length of the simulated power cycle in milliseconds: shutdown, off, lamp test and boot. |
| `speed` | `number` | `1` | Multiplies the simulated telemetry: blink rates, fans and the sparkline scroll. Drawers and restarts keep their own pace. |
| `paused` | `boolean` | `false` | Freezes the telemetry on its current frame. Drawers, drags and power cycles still work. |
| `accent` | `string` | – | Any CSS color for activity lights, readouts and sparklines. Defaults to the first chart series color, which follows the accent and falls back to blue for a neutral accent. |
| `label` | `string` | – | Accessible name of the rack. Defaults to the title. |
| `className` | `string` | – | Class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through each unit, its power button and, when the unit is out, the Power cycle button on its lid. |
| Arrow up / Arrow down | On a unit: moves to the unit above or below. The focused unit lifts slightly out of the rack. |
| Home / End | On a unit: the top or bottom unit. |
| Enter / Space | On a unit: slides it out, or back in when it is already out. On a power button: starts a power cycle. |
| Escape | Anywhere in the rack: slides the open unit back in and returns focus to it. |

## Accessibility

- The rack is a labelled group with a real heading. Units are a list; each unit is a button named with its hostname, role and status (for example "api-03, API server, fault"), with aria-expanded and aria-controls pointing at its lid. The drag hint is linked with aria-describedby.
- Each lid is a region named after its unit, such as "api-03 live metrics". CPU, memory and network are plain text with their names; the sparklines are hidden from assistive technology. A closed lid is inert.
- Power buttons are named per unit ("Power cycle api-03") and use aria-disabled while a restart runs, so focus is never lost.
- Faults raised through props, restarts and recoveries are announced in a polite live region, including the rack total such as "api-03 is back online. All 8 healthy."
- Status never relies on color: the header pairs an icon with a count, faceplate readouts say Fault or Boot, and the lid pairs an icon with the issue text.
- Pointer focus draws no ring; keyboard focus shows Arc's shared focus ring. The focused unit lifts out of the rack instead.

## Motion

- One requestAnimationFrame loop runs every spring, light and chart and writes transforms, opacity and text straight to the DOM through a cache, so still values are never rewritten. React renders only when a status or the open unit changes.
- Drawers are springs with hard stops. The spring aims slightly past the latch, so a drawer arrives with speed, bounces off the stop and settles, while the rack takes a little of the hit as a small sway and bump and the latch flashes. Retargeting mid-flight keeps the current velocity.
- Dragging is 1:1 with the pointer, rubber bands past the open and closed stops, and on release the throw decides: a flick opens or closes and the spring starts from the release velocity.
- Opening is layered: the faceplate comes toward the viewer and grows slightly, its shadow lengthens and softens over the units below, the middle rail telescopes at half speed, the thumbscrews back out a beat behind, the rest of the rack dims, the display on the lid wakes and its three charts draw in from left to right before their live dots pop on. When a low drawer would run past the stage, the whole rack glides up to frame it.
- Light reacts to everything: a soft vertical highlight on the brushed metal follows the pointer (and drifts slowly when idle), shifts per row and brightens as a drawer comes out, and a band on the lid glides across it as it slides.
- Telemetry is live: activity lights blink as a random process whose rate follows each unit's CPU, fans turn at a speed that follows load, and sparklines scroll continuously with the head value counting on tabular numerals.
- A power cycle fades the lights, coasts the fans down, runs a staggered lamp test, blinks through boot, then celebrates recovery with a bloom from the health light, a light sweep across the faceplate, a green wave through the other units and a pop of the header status.
- The loop pauses offscreen and in background tabs. With reduced motion there is no travel or looping: drawers open and close with a short fade, lights hold steady, fans stop and charts appear drawn; values still update.

## Responsive behavior

- Rack unit height, ear width, lid depth and frame all scale with the component width through container units, from phones up to a 640px rack.
- Below 480px the role line on 1U units and some padding drop, readouts narrow and the lid tightens; switch ports that no longer fit wrap into a hidden row, and below 380px the 1U vents give way to the labels.
- On touch, the faceplate keeps vertical page scroll: tap to open, or drag by the ears, which are real pull handles. An open drawer and its lid can be dragged anywhere.
- The stage clips and fades its edges, so the camera move that frames a low drawer never shifts the page layout.

## Performance

- Continuous motion is transform and opacity only: drawers, lids, rails, sheens, fans and chart tracks. Drawers and lids get will-change only while moving, so text re-rasters crisp at rest.
- Sparkline paths are rewritten only when a new sample lands (twice a second) and only for the open unit; between samples the chart scrolls by transform.
- Layout is measured once per resize with a ResizeObserver; the loop never reads layout. A frame updates about sixty cached values for an eight unit rack.
- The brushed metal and powder coat textures are small inline SVG turbulence images, rasterized once and shared by every faceplate.

## Notes for AI

- Use it for data center, homelab, edge site or on-premise dashboards where the physical rack layout matters, or on a product page that shows how your monitoring surfaces a failing host.
- Keep hostnames short (up to about ten characters) and put the job in role. Put the failure mode in issue; it is shown on the lid while the unit is in error.
- status is the reported state: set a unit to "error" to raise a fault. The power cycle is simulated locally; call your restart API from onPowerCycle and clear the fault in your data when onStatusChange reports "healthy", or drive status from your monitoring.
- Telemetry is simulated around load, memory and network. For real metrics, feed recent values into those fields and keep speed near 1, or say clearly that the charts are illustrative.

## Related

- [Metric card](https://uiarc.dev/components/metric-card/markdown): A compact summary for a number that needs context.
- [Sparkline](https://uiarc.dev/components/sparkline/markdown): Show a compact trend beside a value.

## Also in data

- [Booking pill](https://uiarc.dev/components/booking-pill/markdown): One pill that reshapes through party size, date, time, and a ticket.
- [Activity rings](https://uiarc.dev/components/activity-rings/markdown): Daily goals as tick rings that sweep, count up, and trace a second lap past 100%.
- [Time dial](https://uiarc.dev/components/time-dial/markdown): Spin a dial to pick an hour and see which team cities are at work.
- [Date reel](https://uiarc.dev/components/date-reel/markdown): A 3D wheel date and time picker (like iOS reels) with momentum scrolling, snapping, curved perspective, and full keyboard support.

## Guidance for AI tools

Server rack: An infrastructure status view drawn as a rack of brushed metal servers whose activity lights blink with live load. Click or drag a unit and it slides out like a drawer on telescopic rails, showing live CPU, memory and network sparklines on its lid. A faulty unit pulses amber and restarts with a full power cycle, ending in a light sweep when it is back online. Follow the declared prop types and do not invent props. Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.

Full library index: https://uiarc.dev/llms.txt
