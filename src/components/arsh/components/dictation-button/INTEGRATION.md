# Dictation Button

A chat composer with voice input, where the mic springs into a recording pill with a smooth live waveform, a timer, and cancel and insert buttons. Words stream into the field as you speak, muted until the recognizer settles them.

## When to use

- Chat and agent composers where people would rather talk than type: mobile, long prompts, accessibility.
- Notes, comments and support replies where dictation saves time and the person still edits before sending.
- Any field that already has a send action and needs a voice entry point with clear listening state.

## When not to use

- Full duplex voice conversations with spoken replies; use a voice agent pattern with call controls instead.
- Recording audio files to keep (voice memos); this inserts text and discards audio.
- Command palettes where a single spoken command should run immediately; confirm hands-free from `onSpeechEnd` only if you are sure.

## Installation

```bash
npx shadcn@latest add @arsh/dictation-button
```

Requires the Arsh foundation tokens, `arsh-motion-tokens`, and `arsh-brand-icons` (for the default model mark). npm dependencies: `motion`, `lucide-react`, `@radix-ui/react-tooltip`.

## Usage

```tsx
import {
  DictationButton,
  createWebSpeechRecognizer,
} from "@/components/arsh/components/dictation-button";

const recognizer = createWebSpeechRecognizer({ lang: "en-US" });

export function Composer({ onSubmit }: { onSubmit: (text: string) => Promise<void> }) {
  return (
    <DictationButton
      recognizer={recognizer}
      placeholder="Message Claude"
      onSend={onSubmit}
      onStatusChange={(status, error) => {
        if (status === "denied") console.info("Microphone blocked", error);
      }}
    />
  );
}
```

Only the control, inside your own composer:

```tsx
import { useState } from "react";
import { DictationControl } from "@/components/arsh/components/dictation-button";

export function Field() {
  const [text, setText] = useState("");
  const [live, setLive] = useState({ final: "", interim: "" });
  return (
    <div className="composer">
      <p>
        {text} {live.final} <span className="muted">{live.interim}</span>
      </p>
      <DictationControl
        onTranscript={setLive}
        onCommit={(final) => {
          setText((t) => (t ? t + " " : "") + final);
          setLive({ final: "", interim: "" });
        }}
        onCancel={() => setLive({ final: "", interim: "" })}
      />
    </div>
  );
}
```

Your own speech service: implement `DictationRecognizer` — `(handlers, signal) => Promise<{ stop(): Promise<string> }>` — calling `handlers.onTranscript({ final, interim })`, `handlers.onLevel(0..1)`, `handlers.onSpeechEnd()`, and rejecting with `new DictationError("not-allowed")` when the microphone is blocked.

## API reference

### DictationButton

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | – | Field text, controlled. |
| `defaultValue` | `string` | `""` | Initial field text when uncontrolled. |
| `onValueChange` | `(value: string) => void` | – | Called on typing, after a dictation is inserted, and when the field clears on send. |
| `placeholder` | `string` | `"Message Claude"` | Field placeholder. |
| `recognizer` | `DictationRecognizer` | simulated | Speech source. The default never touches the microphone. Pass `createWebSpeechRecognizer()` or your own adapter. |
| `onTranscript` | `(transcript: { final: string; interim: string }) => void` | – | Live, cumulative transcript of the current session. |
| `onCommit` | `(text: string) => void` | – | Final text of a session, after it has been appended to the field. |
| `onSend` | `(text: string) => void \| Promise<void>` | – | Send the message. The send button shows a spinner while the promise is pending and the field clears when it resolves. Without it, sending is simulated. |
| `onStatusChange` | `(status, error?) => void` | – | Every state change: `idle`, `starting`, `listening`, `processing`, `denied`, `error`. |
| `autoPlay` | `boolean` | `true` with the simulated recognizer | Loop a scripted dictation (listen, insert, send) until the first pointer, key or focus inside the card. Pauses off screen. |
| `maxDuration` | `number` | `120` | Seconds before listening stops and inserts on its own. 0 turns the limit off. |
| `model` | `{ name: string; mark?: ReactNode } \| null` | `Claude Sonnet 5.5` | Model label at the start of the toolbar. `null` hides it. |
| `disabled` | `boolean` | `false` | Disables the field, mic and send. |
| `aria-label` | `string` | `"Message"` | Accessible name of the field. |
| `className` | `string` | – | Class on the root. |

### DictationControl

Just the mic and recording pill, for a composer you already have. Same state machine, no field. Props: `recognizer`, `onTranscript`, `onCommit`, `onCancel`, `onSpeechEnd`, `onStatusChange`, `maxDuration` (120), `label` (`"Dictate"`, accessible name and tooltip of the mic), `disabled`, `className`.

### useDictation

The headless state machine behind both parts. Takes `UseDictationOptions` (`recognizer`, `maxDuration`, `onTranscript`, `onCommit`, `onCancel`, `onSpeechEnd`, `onStatusChange`) and returns `status`, `transcript`, `error`, `startedAt`, `levelRef` (0 to 1, read per frame), `start`, `confirm`, `cancel`, and `dismiss`.

### Recognizers

- `createSimulatedRecognizer(options?)` — scripted speech with interim corrections and speech-like levels. Options: `scripts` (`DictationPhrase[][]`, each phrase `{ text, interim? }`), `deny` (reject every start like a blocked microphone), `startDelay`, `finalizeDelay`, `wordInterval`.
- `createWebSpeechRecognizer(options?)` — browser SpeechRecognition (Chrome, Edge, Safari) with levels from `getUserMedia` and an `AnalyserNode`. Options: `lang`, `levels`. Rejects with `"unsupported"` where SpeechRecognition is missing.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space | On the mic: start dictating. Focus moves to Insert. |
| Enter | While listening: stop and insert the transcript (also from anywhere inside the card). |
| Escape | While listening: cancel and discard. On Try again: dismiss the error. |
| Enter | In the field: send. Shift+Enter adds a line. |
| Tab | Moves through cancel, insert, then send. Hidden faces of the pill are inert. |

## Accessibility

- A polite live region announces listening (and that the default recognizer is simulated, nothing is recorded), transcribing, the inserted word count, cancel, send, and every error with how to fix it. Streaming words are not announced.
- Status is never color alone: denied shows a mic-off icon and "Microphone blocked in site settings"; errors show an alert icon and a short reason; Try again keeps the same icon.
- Only the visible face of the pill is focusable (the other faces are inert), and focus follows the action: mic to Insert, Insert back to the field at the end of the text, cancel back to the mic, a failed start to Try again.
- The elapsed time is a `role="timer"` with tabular numerals in a reserved width; the waveform is decorative and hidden from assistive tech.
- Mic, cancel and Insert are icon buttons with accessible names and tooltips (Dictate, Cancel, Insert, Transcribing).
- Interim words use a muted tone between the muted and secondary text tokens and settle to the foreground token, so the difference reads in both themes without relying on hue.

## Motion

- The mic springs toward the inline start into the recording pill (216px) with a critically damped spring (0.24s visual duration, no bounce); Try again springs to its measured label width. The mic's spot becomes Insert, so the next action sits where the pointer already is.
- Faces crossfade (out 100ms, in 160ms). The toolbar label swaps with a single 2px crossfade. Insert crossfades its check into a spinner while transcribing.
- Words only fade in (140ms). A corrected interim guess refades just the words that changed. The field grows to each new line.
- The waveform fits as many 3px rounded bars as the track holds with an even gap, so no bar is ever clipped. A level sample enters at the inline end every 60ms and each bar eases toward it every frame, written straight to the DOM with no React renders. When listening stops, the bars settle in place to a row of dots.
- Reduced motion: no size springs, no word fades, the waveform stops travelling and pulses in place with the voice. Loops pause off screen and in background tabs.

## Responsive & RTL

- Fluid to 640px. The pill keeps a fixed 216px so nothing reflows while recording; at narrow widths the toolbar label gives way while recording.
- Container queries, not viewport: keyboard hints hide under 460px of card width and error copy shortens under 400px.
- All targets are 36px in the toolbar; the pill's cancel and insert are 28px inside a 36px pill with 4px padding.
- The field grows to six lines, then scrolls, and keeps the newest words in view while dictating.
- Fully logical layout: in RTL the pill grows from the inline end, the waveform travels toward the inline start, and hints, timer and send mirror with the toolbar.

## Notes for AI agents

- Use `DictationButton` when you need the whole composer; use `DictationControl` inside an existing composer and render `onTranscript` yourself with interim text muted.
- The default recognizer is simulated. For production pass `createWebSpeechRecognizer()` (free, browser built-in; Chrome sends audio to Google) or write a `DictationRecognizer` for a streaming speech service over a websocket; the contract is five callbacks and an `AbortSignal`.
- Handle status `"denied"` in product copy: the component already says where to fix it, but you may want to link to your help article.
- Do not pass `autoPlay` in production; it is for docs and marketing demos and defaults to off with a real recognizer.
- Keep the model label honest: pass the model the composer actually sends to, or `null`.
- Levels live in a ref and the waveform and timer write to the DOM directly, so a session re-renders React only when the transcript changes. The Web Speech adapter releases microphone tracks and closes its `AudioContext` on stop, cancel, error and unmount. No audio is buffered in memory.
