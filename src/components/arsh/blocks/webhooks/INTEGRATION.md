# Webhooks

## When to use

- The developer settings page of an API product, where customers register
  endpoints for event delivery.
- Inspecting a failed delivery: payload, headers, signature and response.
- Retrying failed deliveries and sending a test event to a new endpoint.

## When not to use

- Use api-keys for API key management and one-time secret reveals.
- Use integrations for OAuth connections to other apps.
- Use activity-feed for a general event timeline without payloads.

## Installation

```bash
npx shadcn@latest add @arsh-pro/webhooks
```

Installs the block plus the shared `arsh-motion-tokens` registry dependency.
The Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { Webhooks } from "@/components/arsh/blocks/webhooks";

export default function DeveloperSettings() {
  return (
    <main>
      <Webhooks
        onAddEndpoint={(endpoint) => registerOnServer(endpoint)}
        onRetryDelivery={(endpoint, delivery) => retryOnServer(endpoint.id, delivery.id)}
        onSendTestEvent={(endpoint) => sendTestOnServer(endpoint.id)}
      />
    </main>
  );
}
```

Create endpoints and signing secrets on your server and pass the one-time
secret through `generateSecret`; never store it client side. The default
sample endpoints, deliveries and payloads are simulated.

## API reference

### Webhooks

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `initialEndpoints` | `WebhookEndpoint[]` | sample endpoints | Endpoints shown on first render. |
| `eventOptions` | `WebhookEventOption[]` | sample events | Events offered in the add form. |
| `labels` | `Partial<WebhooksLabels>` | English defaults | Override any UI string for i18n. |
| `currentUser` | `string` | `"Sofia Ramirez"` | Creator stamped on new endpoints. |
| `todayLabel` | `string` | `"Sep 22, 2026"` | Date label stamped on new endpoints. |
| `generateSecret` | `() => string` | simulated secret | Return the one-time signing secret. |
| `onAddEndpoint` | `(endpoint: WebhookEndpoint) => void` | — | Called after an endpoint is added. |
| `onRetryDelivery` | `(endpoint, delivery) => void` | — | Called when a retry starts. |
| `onSendTestEvent` | `(endpoint: WebhookEndpoint) => void` | — | Called when a test event is sent. |
| `className` | `string` | `""` | Extra classes on the root section. |

`WebhookEndpoint` carries `id`, `name`, `host`, `path`, `events`, `addedBy`,
`addedOn`, `secretMasked`, `apiVersion`, `volume` and `volumeFailed` (48
half-hour buckets over 24 hours) and `deliveries`. `WebhookDelivery` carries
`id`, `event`, `status`, `latencyLabel`, `timeLabel`, `attempt`,
`responseBody`, `payload`, and optional `test` / `resolved` flags. The
delivery rate is derived from the volume buckets.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow up / Arrow down | Move focus and selection through endpoints or deliveries. |
| Home / End | Jump to the first or last endpoint, delivery, or inspector tab. |
| Arrow left / Arrow right | Switch between the Payload and Headers tabs. |
| Escape | Close the add endpoint panel and return focus to its button. |

## Accessibility

- The payload/headers tablist uses roving tabindex; the code panel is a
  focusable tabpanel.
- Endpoint and delivery rows mark the current item with `aria-current` and
  point at the detail region with `aria-controls`.
- Form errors render with `role="alert"`; the add toggle exposes
  `aria-expanded`.
- Retries, test events, creation and copy results are announced in a polite
  status region. URLs, event names and code stay left-to-right in RTL.

## Motion

- Selection highlights and the active tab slide with shared layout springs;
  new rows grow in and flash once.
- A successful retry swaps to Resolved and the delivery rate rolls to its
  new value; counts and rates roll digit by digit.
- Reduced motion replaces growth and rolls with instant or opacity-only
  changes.

## Notes for AI agents

- Use on the developer settings page of an API product.
- Create endpoints and signing secrets on your server and pass the one-time
  secret through `generateSecret`; never store it client side.
- Connect `onRetryDelivery` and `onSendTestEvent` to your delivery endpoints.
- Replace the sample data via `initialEndpoints` / `eventOptions`; do not
  edit the sample file in place for production data.
