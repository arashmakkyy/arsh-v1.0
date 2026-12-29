import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Mic, MicOff } from "lucide-react";
import { motionTokens } from "../../lib/motion-tokens";

export interface VoiceTranscriptProps {
  text: string; turn?: string | number;
  speaker?: "user" | "assistant" | "system"; complete?: boolean; className?: string;
}
export function VoiceTranscript({ text, turn = 0, speaker = "assistant", complete = false, className }: VoiceTranscriptProps) {
  const reduced = useReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  const tone = speaker === "assistant" ? "text-foreground text-sm" : speaker === "user" ? "text-secondary text-sm" : "text-muted text-[13px]";
  return (
    <div className={`relative max-w-[30rem] text-center ${className ?? ""}`} dir="auto">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p key={String(turn)} aria-hidden="true"
          className={`max-h-[2.9em] overflow-hidden leading-[1.45] [mask-image:linear-gradient(to_bottom,transparent,black_18%)] ${tone}`}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.22 }}>
          {words.map((w, i) => (
            <motion.span key={`${i}-${w}`} className="inline-block whitespace-pre"
              initial={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(5px)", y: 3 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{ duration: 0.32, ease: motionTokens.ease.enter }}>
              {w}{i < words.length - 1 ? " " : ""}
            </motion.span>
          ))}
        </motion.p>
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">{complete ? text : ""}</p>
    </div>
  );
}


function EndCallIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.7 13.3a12.6 12.6 0 0 1-3-3L9.3 8.7a2 2 0 0 0 .5-2.1L9 3.6A2 2 0 0 0 7 2H4a2 2 0 0 0-2 2c0 9.4 8.6 18 18 18a2 2 0 0 0 2-2v-3a2 2 0 0 0-1.6-2l-3-0.8a2 2 0 0 0-2.1.5l-1.6 1.6a12.6 12.6 0 0 1-3-3Z" transform="translate(-1.5 1.5) scale(0.92)" />
      <path d="m16.5 2.5 5 5M21.5 2.5l-5 5" />
    </svg>
  );
}

export interface VoiceControlsProps {
  active: boolean; muted?: boolean; elapsed?: number;
  onStart?: () => void; onMuteChange?: (muted: boolean) => void; onEnd?: () => void;
  startLabel?: ReactNode; className?: string;
  labels?: { mute?: string; unmute?: string; end?: string };
}
export function VoiceControls({ active, muted = false, elapsed = 0, onStart, onMuteChange, onEnd, startLabel = "Start voice chat", className, labels }: VoiceControlsProps) {
  const reduced = useReducedMotion();
  const startRef = useRef<HTMLButtonElement>(null);
  const muteRef = useRef<HTMLButtonElement>(null);
  const wasActive = useRef(active);
  useEffect(() => {
    if (active && !wasActive.current) muteRef.current?.focus();
    if (!active && wasActive.current) startRef.current?.focus();
    wasActive.current = active;
  }, [active]);
  const mm = Math.floor(elapsed / 60), ss = String(elapsed % 60).padStart(2, "0");
  return (
    <motion.div layout className={`inline-flex h-11 items-center rounded-full ${active ? "border border-border bg-surface ps-1 pe-1" : ""} ${className ?? ""}`}
      transition={reduced ? { duration: 0.01 } : motionTokens.spring.smooth}>
      <AnimatePresence mode="wait" initial={false}>
        {!active ? (
          <motion.button key="start" ref={startRef} type="button" onClick={onStart}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-[13px] font-medium text-control-thumb outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
            initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: reduced ? 0.01 : 0.2 }}>
            <Mic size={16} strokeWidth={1.5} aria-hidden="true" />
            <bdi dir="ltr">{startLabel}</bdi>
          </motion.button>
        ) : (
          <motion.div key="live" className="flex items-center gap-1"
            initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: reduced ? 0.01 : 0.2 }}>
            <button ref={muteRef} type="button" aria-pressed={muted}
              aria-label={muted ? (labels?.unmute ?? "Unmute microphone") : (labels?.mute ?? "Mute microphone")}
              onClick={() => onMuteChange?.(!muted)}
              className="grid size-10 place-items-center rounded-full text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent">
              {muted ? <MicOff size={17} strokeWidth={1.5} /> : <Mic size={17} strokeWidth={1.5} />}
            </button>
            <span role="timer" aria-label={`${mm} minutes ${elapsed % 60} seconds`}
              className="min-w-10 text-center text-[13px] tabular-nums text-secondary" dir="ltr">{mm}:{ss}</span>
            <button type="button" aria-label={labels?.end ?? "End voice chat"} onClick={onEnd}
              className="grid size-10 place-items-center rounded-full border border-border bg-surface text-[oklch(54%_0.21_25)] outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent">
              <EndCallIcon />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
