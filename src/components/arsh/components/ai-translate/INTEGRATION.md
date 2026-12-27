# AI Translate

A message card where picking a language streams the AI translation in place, sentence by sentence over the dimmed original, with a detected-language chip, an Original toggle and a status line credited to the model mark.

## When to use

- Messages, comments, reviews or support tickets written in another language, translated on demand inside the product.
- Release notes or announcements that readers in several regions open in their own language.
- Any place an AI translation should feel inline and reversible, with the original one click away.

## When not to use

- Translating a whole page or app interface; use your i18n framework.
- Long documents with headings and lists; this renders one plain paragraph.
- Live captions or speech; use a realtime stream component.

## Installation

```bash
npx shadcn@latest add @arsh/ai-translate
```

Requires the Arsh foundation tokens, `arsh-motion-tokens`, and `arsh-brand-icons` (default model logo) in the host app.

## Usage

```tsx
import { AiTranslate } from "@/components/arsh/ai-translate";

export function TranslatableMessage({ message }) {
  return (
    <AiTranslate
      text={message.body}
      sourceLanguage={message.language}
      author={{ name: message.author.name, role: message.author.title, avatar: message.author.avatarUrl }}
      timestamp={message.sentAtLabel}
      model={{ name: "Claude Haiku 5.5" }}
      translate={async function* ({ text, from, to, signal }) {
        const response = await fetch("/api/translate", { method: "POST", body: JSON.stringify({ text, from, to }), signal });
        if (!response.ok || !response.body) throw new Error("The translation service is unavailable.");
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        while (true) {
          const { value, done } = await reader.read();
          if (done) return;
          yield value;
        }
      }}
      onValueChange={language => savePreferredLanguage(language)}
    />
  );
}

// Pre-translated content, no network
<AiTranslate text={post.fr} sourceLanguage="fr" translations={{ en: post.en, de: post.de }} author={null} />
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | sample release note in French | Text to translate. Changing it clears cached translations and shows the new original. |
| `sourceLanguage` | `"en" \| "de" \| "fr" \| "es" \| "ja" \| "pt"` | detected | Language of `text`. Omitted: detected by a light stopword check, chip reads Detected; passed: chip reads Written in. |
| `languages` | `AiTranslateLanguageCode[]` | all six | Languages offered in the picker, in order. The source appears as Original. |
| `value` | `AiTranslateLanguageCode` | – | Controlled language on screen; the source language means the original. |
| `defaultValue` | `AiTranslateLanguageCode` | `sourceLanguage` | Starting language when uncontrolled; a non-source language translates on mount. |
| `onValueChange` | `(language) => void` | – | Called when the reader picks a language or toggles Original. |
| `translate` | `(request: { text, from, to, signal }) => Promise<string> \| AsyncIterable<string>` | – | Your translation call. Resolve the whole text or yield deltas. The signal aborts on switch, Original, or unmount. Without it, translations stream as a simulation. |
| `translations` | `Partial<Record<AiTranslateLanguageCode, string>>` | – | Ready translations streamed by the simulation; a missing language shows the error state. |
| `onTranslate` | `(result: { from, to, text }) => void` | – | Called once a translation fully arrives, before caching. |
| `onError` | `(error, request: { from, to }) => void` | – | Called on failure; aborted requests never call it. |
| `author` | `{ name: string; role?: string; avatar?: string } \| null` | sample author | Byline author with avatar; `null` hides the byline, the chip stays. |
| `timestamp` | `string` | – | Shown after the role, e.g. "Oct 27, 09:14". |
| `model` | `{ name: string; mark?: ReactNode }` | `{ name: "Claude Haiku 5.5" }` | Model credited in the status line; the mark leads every status. |
| `autoPlay` | `boolean` | `true` for the bare sample | Tours English, Deutsch, 日本語, Português, then the original, and loops. Pauses off screen, stops on first interaction. |
| `simulated` | `boolean` | `true` without `translate` | Adds "Simulated, nothing was sent" to announcements. |
| `labels` | `Partial<AiTranslateLabels>` | English defaults | Override any UI string for i18n. |
| `className` | `string` | – | Class on the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the language picker, the Original toggle and, after a failure, Retry. |
| Enter / Space / Arrow down | On the picker, opens the language menu with the current language checked. |
| Arrow keys, Home, End | Move through the languages; typing a letter jumps to a language. The list loops. |
| Enter / Space | Picks the highlighted language and closes the menu. Picking the failed language retries it. |
| Escape | Closes the menu with focus back on the picker. |

## Accessibility

- The card is a section named after the author. The paragraph carries the `lang` of the language on screen; dimmed old sentences keep their own `lang`.
- Start, completion, the original and failures are announced in a polite status region; the paragraph is `aria-busy` while streaming.
- The language menu is a radio group with a checkmark on the current language. The Original toggle is a pressed button whose label switches to Translation.
- Status is never color alone: model mark plus label, or a warning icon plus Couldn't translate.
- Every control is at least 32px tall and labels reserve their longest width, so nothing moves under the pointer.

## Motion

- Streaming chunks of 3–6 words (about 10 characters in Japanese) land every 34ms and fade in over 140ms. No blur, slide or per-word spring.
- The on-screen text dims to 45% over 200ms; each new sentence retires one dimmed sentence.
- Cached translations and the original crossfade: out in 100ms, in over 160ms with a 2px rise.
- Paragraph height follows with a critically damped spring (visualDuration 0.24, no bounce).
- Status and control labels crossfade inside reserved width; the menu fades in.
- Reduced motion keeps end states and announcements, drops fades and the height spring, and autoplay runs once.

## Responsive & RTL

- The card fills its container up to 620px and pads 16px on phones (container query).
- Below a 470px card width the status line drops under the controls; below 380px the chip shows just the language name.
- Names and meta truncate; the paragraph wraps with `text-wrap: pretty`. No horizontal scroll at 360px.
- Fully logical layout: `dir="rtl"` mirrors the byline, chip, controls and menu alignment. Dual dark mode via `.dark` or `[data-theme="dark"]`, all 8 `data-accent` presets.

## Notes for AI agents

- Wire `translate` to your model: return an async generator of deltas to stream real tokens, or a `Promise<string>` and the component chunks it itself. Always pass `signal` to fetch.
- Cache lives per instance and per text; a new `text` clears it. Persist via `onTranslate` and pass back through `translations` for cross-session reuse.
- Use the source language as `value` to show the original; the toggle remembers the last translated language.
- One paragraph or message per instance. For a thread, render one per message and control `value` from a shared preferred language.
- Sentence splitting keeps decimals like 4.2 whole and handles 。！？ for Japanese.
