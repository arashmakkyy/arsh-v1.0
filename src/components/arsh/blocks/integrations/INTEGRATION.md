# Integrations

An integrations directory where Connect morphs to Connected and the filters recount as you go.

## When to use

- Settings or marketplace pages for third party connections.
- Directories with search, category filters, and Connect buttons.
- Connections that need sync settings and a safe disconnect.

## When not to use

- Use webhooks for outgoing event endpoints.
- Use api-keys for developer credentials.

## Installation

```bash
npx shadcn@latest add @arsh/integrations
```

Requires the Arsh foundation tokens (`foundation.css`) installed once in the host app, plus the `arsh-brand-icons` and `arsh-motion-tokens` registry dependencies.

## Usage

```tsx
import { Integrations } from "@/components/arsh/blocks/integrations";

export default function IntegrationsPage() {
  return (
    <main>
      <Integrations />
    </main>
  );
}
```

Load integrations and connection state from your API, start each provider's OAuth flow from Connect, and save sync frequency and Disconnect through it; every connection in the preview is simulated.

## API reference

### Integrations

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `integrations` | `Integration[]` | sample data | Directory entries with logo node, category, description, access scopes, and connection state. |
| `labels` | `Partial<IntegrationsLabels>` | English defaults | Override any UI string, including status announcements. |
| `connectDelay` | `number` | `1200` | Simulated connect latency in milliseconds. |
| `onConnect` | `(integration) => void` | — | Called after a simulated connection completes. |
| `onDisconnect` | `(integration) => void` | — | Called after hold-to-disconnect confirms. |
| `onSyncChange` | `(integration, sync) => void` | — | Called when the sync frequency changes in the drawer. |
| `className` | `string` | — | Extra classes on the container wrapper. |

`Integration` fields: `id`, `name`, `category` (`Communication` | `Storage` | `Analytics`), `description`, `logo` (React node), `scopes` (`{ icon: "read" | "write" | "sync", text }[]`), and optional `connected`, `connectedBy`, `connectedOn`, `orb` (avatar hues), `sync` (`real-time` | `15-minutes` | `hourly` | `daily`).

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys, Home / End | Move between filter options. |
| Escape | Close the drawer or the sync-frequency menu. |
| Hold Space / Enter | Confirm disconnect on the hold button. |

## Accessibility

- Filters are a `role="radiogroup"` of `role="radio"` buttons with `aria-checked` and roving arrow keys.
- Filter results and connection changes are announced in a polite status region.
- Disconnect uses hold to confirm, so it cannot fire from a stray click.

## Motion

- Connect morphs into a Connected state and filter counts recount as you go.
- Cards reflow with layout animation when filtering.
- Reduced motion swaps morphs and reflow for instant changes.

## Responsive & RTL

- Below 720px container width the search goes full width under the title, rows keep the name and action only, and padding tightens.
- Filters wrap onto additional rows on narrow containers.
- Settings open in a drawer, which goes nearly full width on phones.
- Fully logical RTL: the drawer docks to the inline end, Latin copy is bidi-isolated, and arrow-key roving mirrors.

## Notes for AI agents

- Use on a settings or marketplace page for third party connections.
- Load integrations and connection state from your API, start each provider's OAuth flow from Connect, and save sync frequency and Disconnect through it.
- Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.
