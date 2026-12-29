# Provider Keys

A settings card for bring-your-own-key AI products. One row per provider
(Anthropic, OpenAI, Google AI, Mistral, xAI) with its real mark, the masked
key (`sk-ant-••••4f2a`), a status as icon plus label (Connected, Invalid,
Not set), when the key was last used, and four actions: reveal for five
seconds with a countdown ring, copy, rotate and remove with undo. Clicking a
status retests the stored key. Add key and Rotate open an inline form under
the row that checks the key's format as you type, then shows Testing
connection and Connected before the row updates. With no props it renders a
sample workspace and simulates every test.

## When to use

- A settings page where users add their own Anthropic, OpenAI, Google AI,
  Mistral or xAI keys.
- Showing which providers are connected, which keys were rejected, and when
  each key was last used.
- Letting users rotate a leaked key or remove one with a short undo window.

## When not to use

- Choosing a model for a request; use a model picker.
- Managing your own product's API keys for customers with scopes and expiry;
  use a secret-rotation table.
- Showing spend or rate limits; use usage-meter.

## Installation

Requires the Arsh foundation tokens, `arsh-motion-tokens` and
`arsh-brand-icons` in the host app.

```bash
npx shadcn@latest add @arsh/provider-keys
```

## Usage

```tsx
import { ProviderKeys } from "@/components/arsh/provider-keys/provider-keys";

// Sample workspace, every test simulated
<ProviderKeys />

// Wired to your API
<ProviderKeys
  keys={keys}
  onKeysChange={setKeys}
  testKey={({ provider, key, signal }) =>
    fetch("/api/provider-keys/test", {
      method: "POST",
      body: JSON.stringify({ provider, key }),
      signal,
    }).then((r) => r.json())}
  onSave={(provider, key) => saveKey(provider, key)}
  onRemove={(provider) => deleteKey(provider)}
/>
```

## API reference

### ProviderKeys

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `keys` | `ProviderKey[]` | – | Controlled keys: `{ provider, status, value?, last4?, lastUsedAt?, checkedAt?, error? }`. Pass `value` to enable reveal and copy, or only `last4` when your server never returns full keys. Providers without an entry read Not set. |
| `defaultKeys` | `ProviderKey[]` | sample workspace | Starting keys when uncontrolled. Pass `[]` for the empty state. |
| `onKeysChange` | `(keys: ProviderKey[]) => void` | – | Every change: added, rotated, removed, restored, or retested. |
| `providers` | `ProviderId[]` | all five | Which providers get a row, in order. |
| `testKey` | `(request) => Promise<KeyTestResult>` | – | Tests a key; resolves `{ ok: true, detail? }` or `{ ok: false, error }`. `key` is missing when retesting a stored key. Aborted when the form closes. Omit to simulate. |
| `onSave` | `(provider, key, mode) => void` | – | A new key passed its test. Persist it here. |
| `onRemove` | `(provider) => void` | – | Fires when the undo window closes. |
| `onCopy` | `(provider) => void` | – | A key was copied, for an audit log. |
| `revealDuration` | `number` | `5000` | Milliseconds a revealed key stays visible. |
| `undoDuration` | `number` | `5000` | Milliseconds Undo stays after a removal. |
| `loading` | `boolean` | `false` | Placeholder rows with the real row geometry. |
| `title` | `ReactNode` | `"Provider keys"` | Card title. |
| `description` | `ReactNode` | – | Line under the title. Falsy hides it. |
| `footer` | `ReactNode \| null` | encryption note | Quiet line under the list; `null` hides it. |
| `labels` | `ProviderKeysLabels` | – | Override any built-in string. |
| `className` | `string` | – | Extra class on the card. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through each row's status (retest), reveal, copy, rotate and remove, or Add key on an empty row. |
| Enter | In the form, saves the key and runs the connection test. |
| Escape | In the form, cancels and returns focus to the button that opened it. |

## Accessibility

- A section labelled by its title, with the rows in a list. Every icon button
  has a provider-specific label, such as "Copy the Anthropic key".
- Status is never color alone: an icon plus Connected, Invalid, Not set or
  Testing. The status button's label includes the rejection reason.
- Reveal is a toggle with `aria-pressed`; rotate and Add key report
  `aria-expanded` for the inline form.
- A polite live region announces reveals, copies, test results, removals and
  undo. Without `testKey` it adds "Simulated, nothing was sent."
- The form's input has a label and points at the helper line with
  `aria-describedby`; format and rejection errors set `aria-invalid`.
- Focus is managed: the form focuses its input, Cancel returns focus to its
  trigger, Remove moves focus to Undo, and Undo returns it to Remove.

## Motion

- Status, key, meta and helper text swap with one crossfade (out 100ms, in
  160ms with a 2px rise) in a shared grid cell, so nothing resizes.
- The inline form opens and closes on a measured height spring
  (visualDuration .24, no bounce) with a short fade.
- The reveal countdown is a hairline ring that empties linearly over
  `revealDuration`. Icon swaps (eye, copy check) scale and fade in 160ms.
- Reduced motion keeps every state and announcement, drops the countdown
  ring, the rise and the press scale, and slows the spinner.

## Responsive & RTL

- At 560px container width and wider each row is one line of columns: mark,
  name over key, status over last used, actions.
- Below 560px the status moves beside the name, the key gets its own line,
  and last used shares a line with the actions; the card goes borderless.
- The form puts input, Cancel and Save on one line on wide cards and stacks
  them under 560px. Holds at 360px with no horizontal scroll.
- Logical properties throughout; masked keys and Latin names are
  bidi-isolated so RTL mirrors cleanly.

## Notes for AI agents

- Never ship full keys to the browser in production: pass `last4` only and
  leave `value` out, which disables reveal and copy for that row.
- `testKey` should call the provider from your server (for example a models
  list request) and return `{ ok: false, error: "401 Unauthorized" }` on
  rejection.
- Rotate means paste a new key: the row keeps the old key until the new one
  passes its test, then swaps.
- For spend per provider pair it with usage-meter.
