# PII Redaction

A guardrail card where personal data is redacted before the prompt reaches the model. Scan marks each name, email, phone number and card with its type and swaps it for a placeholder like `[EMAIL_1]`. The safe prompt travels to the model, and the reply comes back with the original values put back for the person.

## When to use

- Explaining or proving a privacy guardrail in an AI product: support assistants, health or finance copilots, enterprise chat.
- A settings or onboarding screen where admins see what the PII filter does before they turn it on.
- A playground where people paste text and see exactly what would reach the model.

## When not to use

- For the conversation itself; redact behind the scenes and show this card only where the guardrail needs explaining.
- Do not rely on the built-in detector for compliance; pass a real DLP service through `detect`.
- To show an arbitrary tool step in a transcript.

## Installation

```bash
npx shadcn@latest add @arsh/pii-redaction
```

The host app installs the Arsh foundation tokens once and provides `motion` and `lucide-react`. The item also depends on the shared `arsh-motion-tokens` and `arsh-brand-icons` registry items.

## Usage

```tsx
import { PiiRedaction, detectPii, redactPii, restorePii } from "@/components/arsh/pii-redaction";

export function SupportGuard({ user }) {
  return (
    <PiiRedaction
      autoPlay={false}
      defaultMessage=""
      names={[user.name]}
      model={{ name: "Claude Sonnet 5.5" }}
      detect={async (text, signal) => {
        const res = await fetch("/api/dlp/scan", { method: "POST", body: text, signal });
        return res.json(); // [{ type: "email", start: 74, end: 100 }, ...]
      }}
      send={async (prompt, signal) => {
        const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ prompt }), signal });
        const { text } = await res.json();
        return text; // may contain [NAME_1], [EMAIL_1], restored by the component
      }}
      onRedact={({ entities }) => audit.log("pii.redacted", entities.map((e) => e.type))}
    />
  );
}

// Server side, without the card:
const { prompt, entities } = redactPii(message, detectPii(message, { names: [user.name] }));
const reply = restorePii(await model.complete(prompt), entities);

// With no props it plays the simulated support conversation.
<PiiRedaction />
```

## API reference

### `PiiRedaction`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultMessage` | `string` | `piiSampleMessage` | The message to check. The sample is a double charge support request from Sofia Ramirez with a name, a Luhn-valid test card, an email and a phone number. |
| `editable` | `boolean` | `true` | Lets people edit the message before a scan. Cmd or Ctrl plus Enter scans from the field. |
| `names` | `string[]` | `["Sofia Ramirez"]` | Names the built-in detector always flags, on top of introductions like "I'm", "this is" and "my name is". |
| `detect` | `(text, signal) => PiiMatch[] \| Promise<PiiMatch[]>` | – | Replaces the built-in detector, for example with your DLP or NER service. Return spans as `{ type, start, end }` with an exclusive end. |
| `send` | `(prompt, signal) => Promise<string>` | – | Sends the redacted prompt to your model and resolves with its reply, placeholders included. Without it the reply is simulated and the status says so. |
| `model` | `{ name: string; mark?: ReactNode }` | `{ name: "Claude Sonnet 5.5" }` | The model the safe prompt goes to, on the flow and above the reply. The mark draws at 16px; without one the Claude mark shows. |
| `autoPlay` | `boolean` | `true` | Plays scan, send and restore on a loop while at least a quarter of the card is on screen. Stops for good on first interaction. Off with reduced motion. |
| `showOriginal` | `boolean` | – | Shows the original message instead of the safe prompt once it is redacted. Pair with `onShowOriginalChange`. |
| `defaultShowOriginal` | `boolean` | `false` | Initial Show original state when uncontrolled. |
| `onShowOriginalChange` | `(show: boolean) => void` | – | Called when the Show original switch changes. |
| `onRedact` | `(result: { prompt: string; entities: PiiEntity[] }) => void` | – | Called once the message is redacted. Log the entities server side, never the prompt alongside them. |
| `onReply` | `(reply: { raw: string; restored: string }) => void` | – | Called when the reply is restored. |
| `onPhaseChange` | `(phase: PiiRedactionPhase) => void` | – | Called on every phase change: idle, scanning, redacted, sending, thinking, streaming, restoring, done or error. |
| `labels` | `Partial<PiiRedactionLabels>` | – | Overrides for every visible string, including the four type names. |
| `className` | `string` | – | Class on the root card. |

### `detectPii`, `redactPii`, `restorePii`

The pure helpers behind the card, safe on the server. `detectPii(text, { names })` finds emails, card numbers (13 to 19 digits that pass Luhn), phone numbers (7 to 15 digits) and names. `redactPii(text, matches)` returns `{ prompt, entities }` and gives a repeated value the same token; overlapping spans after the first are skipped. `restorePii(reply, entities)` puts the values back and leaves unknown tokens as they are.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the message field (before a scan), the Show original switch once there is a safe prompt, Reset when it shows, and the primary action. |
| Cmd + Enter, Ctrl + Enter | Scans the message from the field. |
| Space, Enter | Toggles Show original, or activates Scan, Stop, Send, Run again, Retry or Reset. |

## Accessibility

- A polite status region announces each phase ("Scanning", "4 items redacted", "Reply restored") and, when the reply is simulated, adds "Simulated, nothing was sent".
- Status never relies on color: every phase pairs an icon with a short label, each type cell says Name, Email, Phone or Card with its token or None found, and marks carry labels such as "Email, redacted as EMAIL_1".
- Scan, Stop, Send, Run again and Retry are one button whose label changes, so keyboard focus stays put through the whole flow. Reset returns focus to the message field.
- Only the visible text layer is exposed to assistive tech; the hidden layers that keep the height steady are aria-hidden.
- The flow strip is decorative and hidden from screen readers, since the status region already narrates each hop.
- The Show original label is a real label for the switch, and the switch is disabled with a muted label until there is a safe prompt to compare.

## Motion

- Scan highlights each entity in turn with a tint in its type color while the matching type cell crossfades from Checking to its token.
- The swap to placeholders is a single crossfade between stacked text layers, so no words slide or rewrap mid animation and the height never changes.
- Each hop of the flow is one dot traveling the connector in 460ms on an ease in out curve; the active node's label pulses while it works.
- The reply streams three to six words every 34ms, each chunk only fading in, then crossfades once to the restored text.
- Reduced motion drops the travel, the stagger, the streaming and the autoplay loop, and keeps every state, label and announcement.

## Responsive & RTL

- The card fills its container up to 640px. Below a 520px container the four type cells fall into two rows of two.
- Below 400px the card tightens, drops its frame, and hides the Simulated tag (the status region still announces it); the model name truncates with an ellipsis in the flow.
- Text layers stack in one grid cell and the reply reserves the sample reply's height, so nothing jumps at 360px, 390px or desktop widths.
- All spacing and flow direction use logical properties; under `dir="rtl"` the card mirrors, the flow dot travels from the inline start, and Latin message/reply text and placeholder tokens stay bidi-isolated in reading order.
- Light, both dark modes (`.dark` and `[data-theme="dark"]`), and all eight `data-accent` presets are supported through foundation tokens; the primary action lightens its accent in dark mode.

## Notes for AI agents

- Redact on the server in production: run `detectPii` and `redactPii` (or your DLP) before the prompt leaves your backend, keep entities in the request scope, and call `restorePii` on the reply. Use this card to show people what happens, or as the UI over that pipeline through `detect` and `send`.
- The built-in detector is a baseline. Names beyond the names list and simple introductions need an NER model or a DLP service passed through `detect`.
- Keep the same token for a repeated value within one conversation so the model can refer back to it; `redactPii` does this per call, so persist the entity map across turns if you need it.
- Instruct the model to keep placeholders verbatim (for example "Refer to [EMAIL_1] exactly as written") so `restorePii` can put the values back.
- Set `autoPlay={false}` in product UI and pass `defaultMessage=""` for a blank field.
- Keep demo fixtures in the host app rather than inside the registry item.
