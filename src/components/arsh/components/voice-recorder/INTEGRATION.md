# Voice Recorder

Record with a live waveform, review and scrub, then send the take into the thread.

## When to use

- Voice notes in chats, comments, or field notes where speaking beats typing.
- A thread of voice bubbles with playback and scrubbing.

## When not to use

- Use now-playing for music or long-form audio.
- Use hold-to-confirm for press-and-hold actions that do not record.
- Use stopwatch to time something without audio.

## Installation

```bash
npx shadcn@latest add @arsh/voice-recorder
```

Installs the component source plus the `arsh-motion-tokens` registry dependency. It has no other registry dependencies. The Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { VoiceRecorder, voicePeaks } from "@/components/arsh/components/voice-recorder";

const history = [
  { id: "m1", duration: 7, peaks: voicePeaks(1, 7), from: "Sam", avatar: "/people/sam.jpg", meta: "9:41 AM" },
];

export function Thread() {
  return <VoiceRecorder defaultMessages={history} maxDuration={30} onSend={(message) => console.log("sent", message.id)} />;
}
```

## API reference

### VoiceRecorder

A voice note composer and thread. Tap the mic to record into a live bar with a scrolling waveform and timer, stop into a review you can play and scrub, then send the take into the thread as a voice bubble.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultMessages` | `{ id: string; duration: number; peaks: number[]; from?: string; avatar?: string; meta?: string }[]` | `[]` | Messages already in the thread, oldest first. peaks are bar heights from 0 to 1 (the exported voicePeaks makes deterministic data); from and avatar mark incoming messages. |
| `onSend` | `(message: VoiceMessage) => void` | – | Called with each sent take. Recording is simulated, so wire this to real audio capture. |
| `onCancel` | `() => void` | – | Called when a take is discarded with the trash button or Escape. |
| `maxDuration` | `number` | `60` | Seconds before recording stops on its own and moves to review. |
| `sentMeta` | `string` | `"Just now"` | Meta line under messages you send. |
| `label` | `string` | `"Voice messages"` | Accessible name of the whole recorder. |
| `labels` | `Partial<VoiceRecorderLabels>` | – | Override any control or announcement string for i18n. |
| `className` | `string` | – | Class on the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space | Activate the focused control: record, stop, send, play, or discard. Focus follows from mic to stop to send and back. |
| Escape | Discard the take while recording or reviewing. |

## Accessibility

- The recorder is a labelled section with a labelled message list; every control is a native button with an aria-label, such as "Stop recording at 0:04" or "Play voice message from Sam, 0:07".
- Recording, review, send, and discard are announced in a polite live region.
- Waveforms, the live canvas, and timers are aria-hidden; the button labels carry the durations.

## Motion

- The composer morphs between mic, recording bar, and review; the sent bubble springs into the thread and the thread scrolls to it.
- The live waveform scrolls on a canvas and playback fills the bars in reading direction; side buttons pop in.
- Motion follows the user's reduced motion setting: morphs become fades and the thread scrolls without smoothing.

## Responsive & RTL

- The recorder fills its container width, and the review waveform flexes its bars between 1.5px and 3px to fit.
- Waveforms keep touch-action pan-y, so scrubbing by tap works without blocking scroll.
- Layout uses logical properties only: incoming bubbles sit at the inline start, outgoing at the inline end, and waveform fill and scrubbing follow the reading direction in RTL.

## Notes for AI agents

- Use for voice notes in chats, comments, or field notes where speaking beats typing. Audio is simulated; add MediaRecorder capture and upload in onSend before shipping.
- Seed history with voicePeaks for deterministic bars. Messages live in internal state, so persist them from onSend and pass them back as defaultMessages.
