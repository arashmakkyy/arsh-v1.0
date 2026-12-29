import { useEffect, useRef, useState } from "react";
import { VoiceControls, VoiceOrb, VoiceTranscript, useMicLevel, type VoiceOrbState } from "../../components/arsh/components/voice-orb";

const TURNS = [
  { user: "Can you move my three o'clock with Marcus to tomorrow morning?", reply: "Done. You're meeting Marcus at 9:30 tomorrow, and I let him know." },
  { user: "What does the rest of my afternoon look like?", reply: "Just the design review with Jasmine at 4. After that you're clear." },
  { user: "Remind me to send the Q3 notes after the review.", reply: "Okay. I'll remind you at 5 to send the Q3 notes." },
];
const STATUS: Record<VoiceOrbState, string> = { idle: "Ready", listening: "Listening", thinking: "Thinking", speaking: "Speaking" };

export function VoiceOrbDemo() {
  const [active, setActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [state, setState] = useState<VoiceOrbState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [turn, setTurn] = useState(0);
  const [words, setWords] = useState(0);
  const mic = useMicLevel(active && !muted && state === "listening");
  const skip = useRef(0);

  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setElapsed((v) => v + 1), 1000);
    return () => window.clearInterval(t);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const current = TURNS[turn % TURNS.length]!;
    const text = state === "speaking" ? current.reply : current.user;
    const total = text.split(/\s+/).length;
    let timer = 0;
    if (state === "listening" || state === "speaking") {
      if (words < total) timer = window.setTimeout(() => setWords((w) => w + 1), words === 0 ? 520 : 360);
      else timer = window.setTimeout(() => {
        if (state === "listening") setState("thinking");
        else { setTurn((v) => v + 1); setWords(0); setState("listening"); }
      }, 1050);
    } else if (state === "thinking") {
      timer = window.setTimeout(() => { setWords(0); setState("speaking"); }, 1650);
    }
    return () => window.clearTimeout(timer);
  }, [active, state, words, turn]);

  const current = TURNS[turn % TURNS.length]!;
  const full = state === "speaking" ? current.reply : current.user;
  const shown = !active ? "Ask about your calendar." : full.split(/\s+/).slice(0, words).join(" ");

  return (
    <div data-accent="blue" className="@container flex min-h-full w-full items-center justify-center bg-background text-foreground">
      <a href="#voice-orb-demo" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm">Skip to demo</a>
      <div id="voice-orb-demo" className="flex h-[442px] w-[520px] max-w-full flex-col items-center bg-surface px-6 pt-6 @max-[560px]:h-auto @max-[560px]:bg-transparent @min-[561px]:rounded-3xl @min-[561px]:border @min-[561px]:border-border-subtle">
        <span className="text-[13px] leading-[18.85px] text-secondary" aria-live="polite"><bdi dir="ltr">{muted && state === "listening" ? "Muted" : STATUS[state]}</bdi></span>
        <button type="button" aria-label={!active ? "Start voice chat" : state === "listening" ? "Send now" : STATUS[state]}
          className="mt-[14px] rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent"
          onClick={() => {
            if (!active) { setActive(true); setState("listening"); setWords(0); setElapsed(0); }
            else if (state === "listening") { setWords(current.user.split(/\s+/).length); setState("thinking"); }
            skip.current += 1;
          }}>
          <VoiceOrb state={state} size={200} muted={muted} inputLevel={mic.level} />
        </button>
        <div className="mt-[18px] flex h-[26px] items-start justify-center px-4">
          <VoiceTranscript text={shown} turn={active ? `${turn}-${state === "speaking" ? "a" : "u"}` : "idle"}
            speaker={!active ? "system" : state === "speaking" ? "assistant" : "user"}
            complete={active && words >= full.split(/\s+/).length} />
        </div>
        <div className="mt-[9px]">
          <VoiceControls active={active} muted={muted} elapsed={elapsed}
            onStart={() => { setActive(true); setState("listening"); setWords(0); setElapsed(0); }}
            onMuteChange={setMuted}
            onEnd={() => { setActive(false); setState("idle"); setElapsed(0); setMuted(false); setWords(0); }} />
        </div>
        <p className={`mt-[15px] text-center text-xs leading-[17.4px] text-muted transition-opacity ${active ? "opacity-0" : ""}`}>
          <bdi dir="ltr">Microphone level only, with permission.</bdi>
        </p>
      </div>
    </div>
  );
}
