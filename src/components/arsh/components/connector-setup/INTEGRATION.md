# Connector Setup

A "Connect your tools" card for an AI assistant. Each app connects inline: it redirects, authorizes and runs a first sync with a progress hairline, then lists the scopes it was granted and offers Disconnect with an inline confirm.

## When to use

- An assistant's settings or onboarding step where people connect workspace apps.
- A first-run checklist that needs to show the OAuth handshake and first sync inline, without leaving the page.
- Reviewing which scopes an assistant holds per app and revoking them.

## When not to use

- Browsing dozens of integrations by category: use the integrations-grid block.
- Approving a single action the agent wants to take: use agent-approvals.
- Showing a tool the agent is calling right now: use tool-call.

## Installation

```bash
npx shadcn@latest add @arsh/connector-setup
```

Installs the component files plus the `arsh-motion-tokens` and `arsh-brand-icons` registry dependencies (real Slack, GitHub, Notion, Linear and HubSpot marks). The Arsh foundation tokens (`foundation.css`) must already be present in the host app; they are never overwritten by this item. Runtime dependencies: `motion`, `lucide-react`, `@radix-ui/react-dialog`.

## Usage

```tsx
import { ConnectorSetup } from "@/components/arsh/components/connector-setup/connector-setup";

// Self-playing preview with the eight sample apps
<ConnectorSetup />

// Wired to your real OAuth flow
export function Integrations({ connectedIds }: { connectedIds: string[] }) {
  return (
    <ConnectorSetup
      defaultConnected={connectedIds}
      connect={async (app, { signal, report }) => {
        const popup = await openOAuthPopup(app.id, { signal });
        report({ phase: "authorizing" });
        const grant = await popup.result;
        report({ phase: "syncing", synced: 0 });
        const { total } = await startFirstSync(app.id, grant, {
          signal,
          onProgress: (synced) => report({ synced }),
        });
        return { account: grant.workspace, scopes: grant.scopes, synced: total };
      }}
      disconnect={(app, { signal }) => revokeGrant(app.id, { signal })}
      onConnectedChange={(ids) => saveConnectedApps(ids)}
    />
  );
}
```

## API reference

### ConnectorSetup

With no props it renders eight sample apps (GitHub and Google Drive connected) and plays a short scripted run: connect Slack, then a Salesforce attempt that needs admin approval and its retry.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `connectors` | `Connector[]` | `connectorSamples` | Apps to list: `{ id, name, description, mark, host?, account?, scopes?, sync?: { count, noun }, keywords? }`. `mark` is a built-in id (`slack`, `github`, `notion`, `google-drive`, `linear`, `jira`, `salesforce`, `hubspot`) or your own 20px node. `{assistant}` inside a scope is replaced with `assistantName`. |
| `connected` | `string[]` | – | Controlled list of connected ids. |
| `defaultConnected` | `string[]` | `["github", "google-drive"]` for the samples, `[]` otherwise | Ids connected on mount when uncontrolled. |
| `onConnectedChange` | `(ids: string[]) => void` | – | Called with the new list after a connect or disconnect finishes. |
| `connect` | `(connector, { signal, report }) => Promise<ConnectResult \| void>` | – | Runs your real OAuth flow after the authorize dialog's Continue. Call `report({ phase: "authorizing" })` and `report({ phase: "syncing", synced })` as it advances; throw an `Error` to show its message with Retry; return `{ account?, scopes?, synced? }` to finish. `signal` aborts on Cancel or unmount. Simulated when omitted. |
| `disconnect` | `(connector, { signal }) => Promise<void>` | – | Revokes access after the inline confirmation. Simulated when omitted. |
| `onConnect` | `(connector, result) => void` | – | Called once a connection completes, with the account, scopes and sync count. |
| `onDisconnect` | `(connector) => void` | – | Called once access is revoked. |
| `assistantName` | `string` | `"Claude"` | Used in the description, the scopes heading and the footer. |
| `title` | `ReactNode` | `"Connect your tools"` | Card heading. |
| `description` | `ReactNode` | `"Let Claude search and act in the apps your team uses."` | Line under the heading. Pass `null` to hide. |
| `searchable` | `boolean` | `true` | Shows the search field. It matches name, description, account, host and keywords. |
| `searchPlaceholder` | `string` | `"Search apps"` | Placeholder for the search field. |
| `autoPlay` | `boolean` | `true` for the samples without `connect` | Plays the scripted run once the card is on screen. Stops at the first pointer or key press. |
| `footer` | `ReactNode` | A short privacy note | Footer line under the list. Pass `null` to hide it. |
| `className` | `string` | – | Class on the root card. |

### ConnectorMark

The built-in app marks at any size, for use elsewhere in your settings UI: `mark` (required, a built-in id or your own node) and `size` (default `20`).

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through search, each row's Connect, Cancel, Retry or Connected button, and the open details. |
| Enter / Space | Connects, cancels, retries, or opens and closes a connected app's access details. |
| Escape | Clears the search field, or backs out of the authorize / disconnect dialog. |

## Accessibility

- The card is a labelled group with a real heading; the list is a `ul` with one `li` per app.
- A polite live region announces each step: connecting, connected with the sync count, failed with the reason, cancelled and disconnected. With the built-in simulation it adds "Simulated, nothing was sent."
- Status is never color alone: errors pair an alert icon with the message, connected apps show a check with the word Connected.
- The Connected button carries `aria-expanded` and `aria-controls` for the details region; Disconnect asks for confirmation in a dialog and focuses the destructive button only after a deliberate press.
- Authorize and disconnect dialogs are Radix dialogs with focus trapping and Escape handling.

## Motion

- The connected count rolls in the header pill; status lines swap in place so the row never reflows.
- Progress is a 2px hairline that eases between steps and tracks the sync count; the count uses tabular numerals inside a width reserved for its final value. The authorize dialog's link line fills with the same progress.
- Details open with a bounce-free spring on measured height (visualDuration 0.24).
- The scripted run starts only once the card is on screen and stops at the first interaction. Reduced motion keeps every state and announcement but cuts the rolls and height springs.

## Responsive & RTL

- Fluid up to 520px and holds at 360px: names and status lines truncate with an ellipsis while marks and actions keep their size.
- Actions stay 32px tall with full-width rows of 60px, comfortable for touch.
- The details column aligns to the row's text at every width. All spacing uses logical properties, so `dir="rtl"` mirrors rows, search, dialogs and the progress hairline without extra code.

## Notes for AI agents

- Use for onboarding or settings screens where a person grants an assistant access to third-party apps. Pass your own `connectors`; built-in marks cover Slack, GitHub, Notion, Google Drive, Linear, Jira, Salesforce and HubSpot.
- Wire `connect` to your OAuth popup or redirect handshake and call `report()` at each step so the row and dialog show real progress; throw an `Error` with a short human message ("Needs admin approval") to show Retry.
- Write scopes as plain-language capabilities ("Post replies as Claude"), not raw OAuth scope strings.
- Keep it one card in a settings column. For a full marketplace grid of integrations use the integrations-grid block instead.
