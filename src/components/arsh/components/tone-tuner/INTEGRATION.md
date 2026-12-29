# Tone Tuner

A brand voice card where two sliders (formality and detail) and Friendly, Confident and Empathetic chips rewrite a customer reply. Each changed sentence crossfades in place, new words can be highlighted against the original, and Copy takes the current version.

## When to use

- A composer or help desk reply that offers AI tone controls before sending.
- Brand voice tooling where marketers compare versions of the same copy.
- Any rewrite where people want to steer with a few dials rather than write a prompt.

## When not to use

- Free form AI editing with a prompt box: use a chat or composer instead.
- Long documents: the card is sized for a message of a few paragraphs.
- Exact line by line code or contract diffs: use a dedicated diff view.

## Installation

```bash
npx shadcn@latest add @arsh/tone-tuner
```

Installs the component files only; it has no registry dependencies. The shared Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { ToneTuner } from "@/components/arsh/tone-tuner";

export function ReplyTone({ draft }: { draft: string }) {
  return (
    <ToneTuner
      text={draft}
      recipient={{ name: "Sofia Ramirez", subject: "Re: Duplicate charge on INV-20481" }}
      rewrite={async ({ text, instructions }, signal) => {
        const res = await fetch("/api/rewrite", {
          method: "POST",
          body: JSON.stringify({ text, instructions }),
          signal,
        });
        if (!res.ok) throw new Error("The model did not respond.");
        return (await res.json()).text;
      }}
      onRewrite={(text) => console.log("New version", text)}
    />
  );
}
```

With no props it tunes a sample billing reply with simulated rewrites.

## API reference

### ToneTuner

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | sample reply | The original draft, the source of every rewrite. Blank lines split paragraphs; single line breaks keep lines (a sign off). |
| `rewrite` | `(request: ToneRewriteRequest, signal: AbortSignal) => Promise<string>` | simulated | Calls your model and resolves to the rewritten plain text. The request has `text`, `formality`, `detail`, `voice` and a ready made `instructions` string. Superseded requests are aborted. |
| `value` | `ToneSettings` | – | Controlled tone: `{ formality: 0 \| 1 \| 2, detail: 0 \| 1 \| 2, voice: "neutral" \| "friendly" \| "confident" \| "empathetic" }`. |
| `defaultValue` | `ToneSettings` | `{ formality: 1, detail: 1, voice: "neutral" }` | Starting tone when uncontrolled. |
| `onValueChange` | `(value: ToneSettings) => void` | – | Runs on every slider step or chip press, before the debounce. |
| `onRewrite` | `(text: string, value: ToneSettings) => void` | – | Runs when a rewrite lands, with the new plain text. |
| `onCopy` | `(text: string) => void` | – | Runs after Copy succeeds. |
| `recipient` | `{ name: string; avatar?: string; subject?: string }` | Sofia Ramirez sample | Who the message is for, shown in the header. |
| `model` | `string` | `"Claude Sonnet 5.5"` | The model named in the status while a rewrite runs. |
| `presets` | `TonePreset[]` | Friendly, Confident, Empathetic | Voice chips. A chip sets the voice and moves both sliders to its starting point; pressing it again returns to the neutral voice. |
| `debounceMs` | `number` | `220` | Quiet time after the last change before a rewrite starts. |
| `showChanges` | `boolean` | – | Controlled change highlighting. Pair with `onShowChangesChange`. |
| `defaultShowChanges` | `boolean` | `true` | Highlights words that differ from the original draft. |
| `onShowChangesChange` | `(show: boolean) => void` | – | Runs when the Changes switch flips. |
| `autoPlay` | `boolean` | `true` for the uncontrolled sample | Tours the presets while the card is on screen, until the first pointer press or focus inside it. |
| `labels` | `Partial<ToneTunerLabels>` | English defaults | Override any UI string for localization. |
| `className` | `string` | – | Class on the card. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the voice chips, both sliders, the Changes switch and Copy. |
| Enter / Space | Presses a voice chip, flips Changes, or copies. |
| Left / Right arrow | Steps a focused slider between its three levels (mirrored in RTL). |
| Home / End | Jumps a focused slider to its first or last level. |

## Accessibility

- Voice chips are toggle buttons with `aria-pressed` inside a group named Voice.
- Each slider is named (Formality, Detail) and speaks its level name, not a number.
- A polite live region announces each landed rewrite with its settings, says when the sample is simulated (nothing was sent), and reports failures.
- Highlighted words use a `mark` element and the header counts the changed words, so changes are not shown by color alone.
- Status pairs an icon with a short label: Original draft, Rewriting, Rewritten or Couldn't rewrite with a Retry button.

## Motion

- Each changed sentence fades out in 100ms, swaps while invisible and fades in over 160ms; all changed sentences swap on the same frame, so the paragraph reflows once, out of sight. Unchanged sentences never animate.
- The text area reserves the height of the longest voice at the current formality and detail, so switching voice never resizes the card; a slider move eases it to the new height on a bounce free spring.
- The status flips to Rewriting on the same frame as the input, then crossfades to Rewritten.
- The self playing tour pauses off screen and stops at the first interaction. Reduced motion swaps text instantly and skips the tour.

## Responsive & RTL

- The card is fluid up to 640px. Under 520px the sliders stack, the chips share one row and the status hides its settings; the card chrome drops to a borderless sheet.
- Under 400px the chip icons drop so labels never clip. Holds at 360px without horizontal scroll.
- Sliders take touch drags; vertical pans still scroll the page.
- Layout uses logical properties throughout, so `dir="rtl"` mirrors the card, sliders and footer while Latin message text stays readable.

## Notes for AI agents

- Use for tone and length controls on AI rewrites: support replies, sales emails, release notes, in-app copy.
- Pass `text` and `rewrite` together. Send `instructions` to the model as the system or user instruction; it already asks to keep facts, numbers and names.
- Return plain text from `rewrite` with the same paragraph breaks so sentences line up and only changed sentences animate.
- The diff is word level against the original draft; keep the original stable while the person tunes.
