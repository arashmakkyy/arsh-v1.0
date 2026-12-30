# Domain Verify

Custom domain setup in one card. The customer enters a domain, copies the DNS records (type, name, value with copy buttons), and a live checker polls resolvers: each record shows not checked, checking, valid, not found or misconfigured with a one-line fix, the footer reports progress, and the card finishes with the domain verified and the SSL certificate issued. With no props it plays a simulated flow, a Cloudflare proxied CNAME that gets fixed, and no DNS is queried.

## When to use

- Letting customers serve an app, docs site, status page or storefront from their own domain.
- Verifying a sending domain for email (SPF, DKIM, DMARC) before turning on delivery.
- Any setup step where a person must copy values into a third party and wait for propagation.

## When not to use

- Buying or searching domains: use a search field with results instead.
- Managing many domains at once: use a table with one row per domain and open this card per domain.
- One-off copy of a single value: a copy button next to the value is enough.

## Installation

```bash
npx shadcn@latest add @arsh/domain-verify
```

## Usage

```tsx
import { DomainVerify } from "@/components/arsh/blocks/domain-verify";

export function DomainSettings({ projectId }: { projectId: string }) {
  return (
    <DomainVerify
      defaultDomain=""
      provider={null}
      getRecords={(domain, signal) =>
        fetch(`/api/projects/${projectId}/domains`, {
          method: "POST",
          body: JSON.stringify({ domain }),
          signal,
        }).then((r) => r.json())
      }
      verify={(domain, _records, { signal }) =>
        fetch(`/api/projects/${projectId}/domains/${domain}/verify`, { signal }).then((r) => r.json())
      }
      issueCertificate={(domain, signal) =>
        fetch(`/api/projects/${projectId}/domains/${domain}/certificate`, {
          method: "POST",
          signal,
        }).then((r) => r.json())
      }
      onVerified={(domain) => console.log(`${domain} is live`)}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultDomain` | `string` | `"app.acme.com"` | Prefilled domain. Pasted protocols, paths, ports and trailing dots are stripped before validation. |
| `title` | `string` | `"Custom domain"` | Card title. |
| `description` | `string` | `"Connect a domain to your workspace."` | One muted line under the title. |
| `provider` | `{ name: string; mark?: ReactNode } \| null` | Cloudflare | Detected DNS host, shown as "DNS hosted at {name}" with a 14px mark. Pass null to hide it. |
| `getRecords` | `(domain, signal) => Promise<DnsRecord[]>` | – | Returns the records to create: `{ id, type, name, value, purpose? }`. Defaults to a CNAME (an A record on an apex), an ownership TXT and a CAA for Let's Encrypt. |
| `verify` | `(domain, records, { signal, attempt, run }) => Promise<VerifyResult>` | – | One DNS check. Return `{ records: RecordCheck[], regions: { propagated, total } }`. The card polls while any record is missing and stops on all valid or any invalid, showing `found` and `fix` under that row. |
| `issueCertificate` | `(domain, signal) => Promise<{ issuer, renews }>` | – | Called once every record is valid. The domain row shows "Issuing SSL" until it resolves. |
| `pollInterval` | `number` | `800` simulated, `5000` with `verify` | Milliseconds between checks. |
| `autoPlay` | `boolean` | `true` when no handlers are passed | Plays add, verify, fix and verified by itself, pausing off screen. Any pointer or key press inside the card hands control to the person. |
| `labels` | `Partial<DomainVerifyLabels>` | – | Override any UI string for i18n. |
| `onPhaseChange` | `(phase) => void` | – | Called on every phase change: `enter`, `adding`, `records`, `checking`, `invalid`, `verified`. |
| `onVerified` | `(domain, certificate) => void` | – | Called after the certificate is issued. |
| `onRemove` | `(domain) => void` | – | Called when the domain is removed or Add another starts over. |
| `className` | `string` | – | Extra class on the card. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter | In the domain field, adds the domain. |
| Tab | Moves through the remove button, each record's copy button and the footer action. |
| Space / Enter | Activates the focused copy, remove or footer button. |

## Accessibility

- The card is a labelled section; the records are a list labelled DNS records.
- A polite live region announces each step and adds "Simulated, no DNS was queried" when no verify handler is passed.
- Status is never color alone: every record shows an icon with a short label.
- The domain field is labelled, marks itself `aria-invalid` on a bad domain and is described by the footer status.
- Placeholder rows behind the empty state are inert, skipped by keyboard and screen readers.
- Each copy button has its own label, such as "Copy TXT value", and announces the copy.

## Motion

- Text and icon swaps are single crossfades: out in 100ms, in over 160ms with a 2px rise.
- Rows fade in over 160ms with a 40ms stagger when the records arrive.
- Checking rows show a steady spinner; reduced motion swaps instantly and stops the spinner.
- The demo loop pauses off screen.

## Responsive & RTL

- Fills its container up to 680px and adapts with a container query, not the viewport.
- Below about 544px the header row hides and each record stacks: type and status on one line, name below, then the value with its copy button.
- On narrow cards the domain meta shortens ("DNS at Cloudflare", "SSL by Let's Encrypt").
- Long names and values truncate with an ellipsis and keep the full text in a title; copy always copies the full value.
- Layout uses logical properties throughout and mirrors cleanly in `dir="rtl"`; Latin domain and record values stay bidi-isolated.

## Notes for AI agents

- Wire `getRecords`, `verify` and `issueCertificate` to your backend; keep `verify` a single check, the card handles polling and aborts.
- Return `missing` while a record is still propagating and `invalid` only when a conflicting value is found, with `found` and a one-sentence `fix`.
- Pass `provider` from your DNS lookup (NS records); pass null when unknown.
- For email sending domains, return MX, SPF (TXT) and DKIM records from `getRecords` with a title like "Sending domain".
