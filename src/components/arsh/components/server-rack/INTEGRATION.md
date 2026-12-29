# Server rack

An infrastructure status view drawn as a rack of brushed metal 1U and 2U units — servers with vents or fans behind hex grilles, a top-of-rack switch with port lights, and a storage shelf with drive lights. Activity lights blink with each unit's live load and a faulty unit pulses amber. Click a unit or drag it down and it slides out like a drawer on telescopic rails, revealing live CPU, memory and network sparklines on a display set into its lid. The faceplate power button, or Power cycle on the lid, runs a full simulated restart ending in a light sweep when the unit is back online.

## When to use

- An infrastructure dashboard where operators think in racks and units and need to spot the failing host at a glance.
- An incident view that lets someone inspect a host's recent CPU, memory and network and restart it in place.
- A landing page or docs page for a monitoring, hosting or bare-metal product that should feel tactile.

## When not to use

- Use a data grid or table for fleets of dozens or hundreds of hosts; the rack reads best with about four to twelve units.
- Use metric-card or sparkline for a single metric without the physical layout.
- Use a plain list with status badges for cloud instances that have no physical position.

## Usage

```tsx
import { ServerRack, type ServerRackUnit } from "@/components/arsh/server-rack";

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
      onPowerCycle={(unit) => api.restart(unit.id)}
      onStatusChange={(id, status) => status === "healthy" && api.ackIncident(id)}
    />
  );
}
```

With no props it renders the built-in sample rack (`SERVER_RACK_UNITS`, eight units with `api-03` in error) and slides the faulty unit out shortly after it first scrolls into view.

## API reference

### ServerRack

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `units` | `ServerRackUnit[]` | `SERVER_RACK_UNITS` | Devices from the top of the rack to the bottom: `{ id, name, role?, kind?: "server" \| "switch" \| "storage", size?: 1 \| 2, load?, memory?, network?, status?: "healthy" \| "error", issue?, uptimeDays? }`. `load`/`memory` are typical values 0–1, `network` is typical Gb/s. |
| `title` | `string` | `"Rack B4"` | Rack name, shown as the heading. |
| `location` | `string` | `"Frankfurt, hall 2, row C"` | Site line under the title; the rack height in units is appended. Pass `""` to hide it. |
| `openId` | `string \| null` | – | Controlled open unit. Pair with `onOpenChange`. |
| `defaultOpenId` | `string \| null` | first unit in error | Unit that slides out after the rack first scrolls into view (uncontrolled). Pass `null` to keep every unit in. |
| `onOpenChange` | `(id: string \| null) => void` | – | Called when a click, drag release, key or Escape asks to open or close a unit. |
| `onPowerCycle` | `(unit: ServerRackUnit) => void` | – | Called when a power cycle starts. Wire it to your restart API. |
| `onStatusChange` | `(id: string, status: "healthy" \| "error" \| "restarting") => void` | – | Called when a unit starts restarting and when it is back online. |
| `restartDuration` | `number` | `2800` | Length of the simulated power cycle in ms. |
| `speed` | `number` | `1` | Multiplies simulated telemetry: blink rates, fans and sparkline scroll. |
| `paused` | `boolean` | `false` | Freezes telemetry on its current frame. Drawers and power cycles still work. |
| `accent` | `string` | theme accent | Any CSS color for activity lights, readouts and sparklines. |
| `label` | `string` | title | Accessible name of the rack group. |
| `labels` | `ServerRackLabels` | English | Overrides for every visible/announced string (additive, for i18n). |
| `className` | `string` | – | Class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

### Keyboard

Tab moves through each unit, its power button and, when out, the lid Power cycle button. Arrow up/down move between units (the focused unit lifts slightly), Home/End jump to the ends, Enter/Space slide a unit out or in, and Escape slides the open unit back in and returns focus to it. Units covered by the open drawer lid are disabled and hidden from assistive tech until it closes; arrow navigation skips them.

### Accessibility

The rack is a labelled group with a real heading; units are a list of buttons named with hostname, role and status, with `aria-expanded`/`aria-controls` pointing at the lid region. Closed lids are inert. Faults, restarts and recoveries are announced in a polite live region. Status never relies on color alone: the header pairs an icon with a count and readouts say Fault or Boot.

## Notes for AI agents

- Keep hostnames short (up to about ten characters) and put the job in `role`. Put the failure mode in `issue`; it shows on the lid while the unit is in error.
- `status` is the reported state: set a unit to `"error"` to raise a fault. The power cycle is simulated locally; call your restart API from `onPowerCycle` and clear the fault in your data when `onStatusChange` reports `"healthy"`, or drive `status` from your monitoring.
- Telemetry is simulated around `load`, `memory` and `network`. For real metrics, feed recent values into those fields and keep `speed` near 1, or say clearly that the charts are illustrative.
- The component scales with its container width (rack up to 640px), is fully logical-RTL, supports light/dark themes and reduced motion (drawers fade, fans stop, lights hold steady).
- Dependencies: `lucide-react`, `motion`, and the `arsh-motion-tokens` registry item. No brand logos are used.
