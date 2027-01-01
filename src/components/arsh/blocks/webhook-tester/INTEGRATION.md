# Webhook Tester

A developer webhook tester in one card: endpoint, event select, signing secret with reveal and copy, and a JSON payload editor with syntax tint, line numbers, validation and Format. Sending signs the body with real HMAC SHA-256, runs a signed → sent → response timeline, and shows the response body, headers and exact request in tabs. Recent deliveries list every attempt; failed ones can be retried.

## When to use

- A developer settings page where customers test a webhook endpoint before going live.
- Integration onboarding that asks people to prove their handler returns 2xx and verifies signatures.
- Internal tools for replaying failed deliveries with a retry.

## When not to use

- Managing many endpoints, filters and event subscriptions: use the webhooks block and link here for testing one.
- A general HTTP client for arbitrary methods and headers: this always sends a signed POST with a JSON body.
- Live event logs with thousands of rows: the list is for a few recent attempts, not a paginated log.

## Installation

```bash
npx shadcn@latest add @arsh/webhook-tester
```

Installs the block plus `arsh-brand-icons` and `arsh-motion-tokens`. Requires the Arsh foundation tokens in the host app.

## Usage

```tsx
import { WebhookTester } from "@/components/arsh/blocks/webhook-tester";

export function EndpointTest({ endpointId }: { endpointId: string }) {
  return (
    <WebhookTester
      defaultEndpoint="https://api.acme.com/webhooks/billing"
      secret={signingSecret}
      onSend={async (request, signal) => {
        const res = await fetch(`/api/endpoints/${endpointId}/test`, {
          method: "POST",
          body: JSON.stringify(request),
          signal,
        });
        return res.json(); // { status, durationMs, headers, body }
      }}
    />
  );
}
```

With no props it simulates the endpoint (sample Stripe events and deliveries) and sends one sample event when it scrolls into view.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultEndpoint` | `string` | `"https://api.northwind.dev/webhooks/stripe"` | Endpoint the test events go to. https is required, except http on localhost. |
| `onEndpointChange` | `(url: string) => void` | – | Called as the endpoint field is edited. |
| `events` | `{ type: string; payload: unknown }[]` | five Stripe events | Choosing one loads its payload (object pretty printed, or a JSON string kept as is) into the editor. |
| `defaultEvent` | `string` | first event | Event selected on first render. |
| `secret` | `string` | sample `whsec_` secret | Shown masked with the prefix visible; the body is signed in the browser as HMAC SHA-256 of `${timestamp}.${body}`. |
| `defaultDeliveries` | `WebhookDelivery[]` | five sample deliveries, two failed | Newest first; the first is selected. Each has id, event, time, request and response. |
| `onSend` | `(request, signal) => Promise<WebhookTestResponse>` | – | Sends via your backend. Resolve `{ status, durationMs, headers?, body? }`, or status 0 with `error`/`timedOut`. Without it deliveries are simulated. |
| `onRetry` | `(delivery, signal) => Promise<WebhookTestResponse>` | falls back to `onSend` | Re-sends a failed delivery with a fresh timestamp and signature. |
| `source` | `{ name: string; mark: ReactNode }` | Stripe | Shown in the header as a 16px mark and "{name} events". |
| `signatureHeader` | `string` | `"stripe-signature"` | Header carrying `t=…,v1=…`. |
| `autoPlay` | `boolean` | `true` without `onSend` | Sends one event about a second after the card first scrolls half into view, unless interacted with. |
| `labels` | `Partial<WebhookTesterLabels>` | English | Every visible string, for localization. |
| `className` | `string` | – | Class on the card. |

## Keyboard interactions

- Mod+Enter sends from the payload editor or endpoint field (Enter also works in the endpoint field).
- Enter in the payload editor keeps indentation and indents after `{` or `[`.
- ArrowLeft / ArrowRight, Home / End move between Body, Headers and Request tabs.
- Tab moves through endpoint, event, reveal, copy, payload, Format, Send, tabs, copy, the response panel and each delivery with its Retry.

## Accessibility

- Every field has a visible label; the payload textarea is labelled with the event type and reports `aria-invalid` when the JSON does not parse.
- The signing secret is hidden from assistive technology until revealed; the reveal button is a toggle with `aria-pressed`.
- Response tabs follow the tabs pattern with roving tabindex; the panel is focusable for keyboard scrolling.
- Delivery rows are buttons labelled with event, status and time, marking the selected one with `aria-current`. Status chips pair an icon with a code or word, never color alone.
- A polite live region announces each send and its outcome, adding "Simulated, nothing was sent" when no `onSend` is wired.

## Motion

- The timeline runs signed, sent, response: the connector fills and node icons swap to checks; a spinner marks the in-flight leg.
- A new delivery fades in at the top while rows below glide with a bounce-free spring; the response panel crossfades between tabs and deliveries; the tab underline glides.
- Reduced motion keeps every end state and status change and drops the glides and fills.

## Responsive & RTL

- Two columns from 680px of container width (card is 760px max), stacked below; the payload editor stretches to match the response column when side by side.
- At small widths field rows and targets grow, the delivery time hides and long event names truncate; nothing scrolls horizontally except a long payload line inside the editor.
- Layout uses logical properties throughout and mirrors cleanly in `dir="rtl"`; URLs, payloads, signatures and times stay LTR via bidi isolation.

## Notes for AI agents

- Pass your own `events`, the endpoint's `secret`, and an `onSend` that calls your backend, which performs the real POST and returns status, timing, headers and body. Never send the request from the browser to a customer endpoint.
- For a non-Stripe product pass `source` (name and mark) and `signatureHeader`, e.g. `"webhook-signature"`.
- Signing uses WebCrypto (`crypto.subtle`) and falls back to a placeholder signature where it is unavailable, such as a non-secure context.
