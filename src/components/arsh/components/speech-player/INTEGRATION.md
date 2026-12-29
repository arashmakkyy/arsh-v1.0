# Speech Player

A read-aloud player for AI replies. The Read aloud button in the message's action row turns into a compact player with play, a scrubbable progress bar, speed and a voice picker, and a highlight follows the spoken word through the reply, karaoke style.

## When to use

- A chat or answer surface where people want a reply read out, with the spoken word followed in the text.
- Accessibility and hands-free reading for long AI answers, summaries or briefings.
- Previewing TTS voices and speeds against real product copy.

## When not to use

- Use dictation-button to turn speech into text in a composer.
- Use a plain audio player for podcasts or long recordings without a transcript to highlight.

## Installation

```bash
npx shadcn@latest add @arsh/speech-player
```

Requires the Arsh foundation tokens and `arsh-brand-icons` (for the default sample author mark). npm dependencies: `motion`, `lucide-react`, `@radix-ui/react-popover`, `@radix-ui/react-tooltip`.

## Usage

```tsx
import { SpeechPlayer } from "@/components/arsh/components/speech-player";

export function AssistantMessage({ message }) {
  return (
    <SpeechPlayer
      variant="plain"
      text={message.text}
      voices={[
        { id: "ava", name: "Ava", description: "Warm and conversational" },
        { id: "leo", name: "Leo", description: "Calm, lower register" },
      ]}
      synthesize={async ({ text, voice, signal }) => {
        const res = await fetch("/api/tts", {
          method: "POST",
          body: JSON.stringify({ text, voice: voice.id }),
          signal,
        });
        if (!res.ok) throw new Error("The voice service is busy. Try again in a moment.");
        const { audioUrl, words } = await res.json(); // words: [{ start, end }] in ms
        return { src: audioUrl, timings: words };
      }}
      onPlay={(e) => track("tts_play", { voice: e.voice.id, speed: e.speed })}
    />
  );
}

// With no props it reads the sample reply, simulated, with no audio.
<SpeechPlayer />
```

## API reference

### SpeechPlayer

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | sample reply | The reply to read. Blank lines start new paragraphs; each whitespace-separated word is one highlight step. |
| `synthesize` | `(request: { text; voice; signal }) => Promise<SpeechAudio>` | simulated | Fetches speech from your TTS provider. Resolve `{ src, timings?, duration? }`; timings are word start/end in ms. Without timings they are estimated and fitted to the audio length. Abort on signal. |
| `voices` | `SpeechVoice[]` | Ava, Leo, Maya, Noah | Picker voices: `{ id, name, description? }`. |
| `voice` / `defaultVoice` / `onVoiceChange` | `string` / `string` / `(voice) => void` | first voice | Controlled or uncontrolled voice. Switching mid-read resumes from the same word. |
| `speed` / `defaultSpeed` / `onSpeedChange` | `1 \| 1.5 \| 2` | `1` | The speed button cycles 1×, 1.5×, 2×. |
| `onPlay` / `onPause` / `onEnd` / `onSeek` | `(event: SpeechPlaybackEvent) => void` | – | Event carries `time` and `duration` in ms on the 1× timeline, `wordIndex`, `voice`, `speed`. Seek fires once when a drag ends. |
| `onWordChange` | `(event: SpeechWordEvent) => void` | – | Adds the spoken `word`. |
| `onClose` | `() => void` | – | Stop reading was pressed. Fetched audio is kept per voice, so Read aloud restarts instantly. |
| `author` | `{ name; mark? } \| null` | sample author / none | Shown above the reply with a 16px mark. |
| `actions` | `ReactNode` | Copy, Good, Bad | Buttons after Read aloud; `null` shows Read aloud alone. |
| `autoPlay` | `boolean` | `true` for sample | Starts reading once in view; the sample loops two voices until interaction. |
| `simulated` | `boolean` | `true` without synthesize | Notes in the voice menu and announcements that no audio plays. |
| `variant` | `"card" \| "plain"` | `"card"` | Card draws a bordered surface; plain drops border and padding for chat columns. |
| `labels` | `SpeechPlayerLabels` | English | Localizable control and message strings. |
| `className` | `string` | – | Class on the root element. |

### simulateSpeech

The stand-in TTS request: waits like a network round trip, then resolves with estimated word timings and no audio. Pass `{ fail: true }` to see the error state or `{ delay }` to tune the wait. `estimateSpeechTimings(text, pace)` and `fitTimings(timings, durationMs)` are exported too.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Through Read aloud and actions, or play, progress, speed, voice, Stop. |
| Enter, Space | Read aloud opens the player with focus on play; Stop returns focus to Read aloud. |
| Arrow Left/Right | On the progress bar, ±2 seconds (mirrored in RTL). Page Up/Down ±10s; Home/End jump. |
| Space, K | On the progress bar, play or pause. |
| Arrow Up/Down | In the voice menu, move between voices; Enter picks, Escape closes. |

## Accessibility

- The player is a labelled group; the play button name follows state (Play, Pause, Play again, Retry, Preparing audio).
- The progress bar is a slider with value text such as "0:04 of 0:22", updated once a second.
- A polite status region announces reading, pausing, voice switching, finishing, failures, speed and feedback.
- Errors pair an alert icon with "Couldn't generate audio" and the reason; dimmed upcoming words keep body contrast.
- The voice menu uses `menuitemradio` items and opens with focus on the selected voice.

## Motion

- Action row and player crossfade in the same 32px slot, so the card never changes size.
- The word highlight glides between words on a line (150ms at 1×, faster at higher speeds) and cuts to the next line.
- Play/pause/replay/retry/spinner swap in place; speed and voice labels reserve width so buttons never resize.
- Reduced motion drops the glide, shimmer and sample loop; the highlight moves instantly.

## Responsive behavior

- Fills its container up to 640px; the highlight re-measures on resize without animating.
- Below 440px the card border and total time step aside; the dock grows for touch targets.

## Notes for AI agents

- Pass `synthesize` for real audio. Convert provider alignment to one `{ start, end }` per whitespace-separated word of `text`, in milliseconds; or return `src` alone and timings are estimated and fitted.
- Keep `text` exactly what was spoken and strip markdown first; word count must match timings.
- Throw an `Error` with a short human message from `synthesize` to show it beside "Couldn't generate audio"; play becomes Retry.
- Use `variant="plain"` inside a chat transcript and pass your own `actions` to match the message row.
- Without `synthesize` the player is a timed simulation with no sound; keep the simulated note visible.
- Import from `@/components/arsh/components/speech-player`; do not copy internals or approximate brand marks — the default author mark comes from `arsh-brand-icons`.
