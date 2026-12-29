# Voice Orb

A voice mode orb that listens, thinks, and speaks, with a live transcript and call controls.

## When to use

A voice mode for an assistant where the user needs to see whether it is listening, thinking, or speaking, with start, mute, a running clock, and end in one compact control.

## When not to use

Recording a clip to send or save, typed chat, or generic loading states.

## Install

```bash
npx shadcn@latest add @arsh/voice-orb
```

Installs the item source plus its registry dependency `arsh-motion-tokens`. npm dependencies: `lucide-react`, `motion`.

## Usage

```tsx
import { useEffect, useState } from "react";
import { VoiceControls, VoiceOrb, VoiceTranscript, useMicLevel, type VoiceOrbState } from "@/components/arsh/voice-orb";

export function VoiceMode() {
  const [active, setActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [state, setState] = useState<VoiceOrbState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const mic = useMicLevel(active && !muted);
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setElapsed((v) => v + 1), 1000);
    return () => window.clearInterval(t);
  }, [active]);
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 24 }}>
      <VoiceOrb state={state} inputLevel={mic.level} muted={muted} />
      <VoiceTranscript text="How can I help?" turn={1} complete />
      <VoiceControls active={active} muted={muted} elapsed={elapsed}
        onStart={() => { setActive(true); setState("listening"); }}
        onMuteChange={setMuted}
        onEnd={() => { setActive(false); setState("idle"); setElapsed(0); }} />
    </div>
  );
}
```

## API reference

- `VoiceOrb`: `state` (required: idle/listening/thinking/speaking), `inputLevel`/`outputLevel` MotionValues 0–1 (simulated when omitted), `muted`, `size` (default 208; sphere fills ~60%), `label`, `className`. Colors follow `--accent`, or `--voice-orb-tint` / `--voice-orb-tint-2` on any ancestor.
- `useMicLevel(enabled)`: returns `{ level, source }`; asks for the microphone while enabled, stops all tracks when disabled, falls back to a simulated voice. Nothing is recorded.
- `VoiceTranscript`: `text` (required), `turn`, `speaker` (user/assistant/system), `complete`, `className`. Words settle from blur; completed turns announce via a polite live region.
- `VoiceControls`: `active` (required), `muted`, `elapsed` seconds (m:ss), `onStart`, `onMuteChange`, `onEnd`, `startLabel`, `className`, `labels` for localized mute/unmute/end names.

## Notes for AI agents

- The orb only visualises; map session events to the four states yourself. Feed `useMicLevel().level` while listening and your TTS analyser level while speaking.
- Canvas rendering pauses offscreen/in background tabs; reduced motion draws still frames. Logical RTL throughout; Latin transcript text is bidi-isolated by the consumer where needed.
- For recording and saving audio clips use a recorder component instead; this component never records.
