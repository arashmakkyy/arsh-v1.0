import { useEffect, useRef, useState } from "react";
import { Check, LoaderCircle, Mic, MicOff, TriangleAlert, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { pickTransition } from "../../lib/motion-tokens";
import { useDictation, type Dictation } from "./use-dictation";
import { Tip, TooltipProvider } from "./tooltip";
import { useElapsed } from "./use-elapsed";
import { Waveform } from "./waveform";
import type { DictationRecognizer, DictationStatus, DictationTranscript } from "./types";
import type { DictationErrorCode } from "./types";

export interface DictationControlProps {
  recognizer?: DictationRecognizer;
  onTranscript?: (transcript: DictationTranscript) => void;
  onCommit?: (text: string) => void;
  onCancel?: () => void;
  onSpeechEnd?: () => void;
  onStatusChange?: (status: DictationStatus, error?: DictationErrorCode) => void;
  maxDuration?: number;
  /** Accessible name and tooltip of the mic. */
  label?: string;
  disabled?: boolean;
  className?: string;
}

type Face = "mic" | "recording" | "retry";

function faceFor(status: DictationStatus): Face {
  if (status === "denied" || status === "error") return "retry";
  if (status === "idle") return "mic";
  return "recording";
}

const iconBtn =
  "flex flex-none cursor-pointer items-center justify-center rounded-full outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45";

interface PillProps {
  dictation: Dictation;
  label: string;
  disabled?: boolean;
  className?: string;
}

/** The mic that springs into a recording pill. Shared by both entry points. */
export function DictationPill({ dictation, label, disabled, className }: PillProps) {
  const { status, error, startedAt, levelRef } = dictation;
  const face = faceFor(status);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const micRef = useRef<HTMLButtonElement>(null);
  const insertRef = useRef<HTMLButtonElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<HTMLSpanElement>(null);
  const retryFaceRef = useRef<HTMLDivElement>(null);
  const [retryWidth, setRetryWidth] = useState(105);
  // Wide faces reveal once the width spring settles, so their controls are
  // never clipped outside the pill mid-expansion.
  const [settledFace, setSettledFace] = useState<Face | null>(null);
  const settled = settledFace === face;
  const prevFace = useRef(face);

  useEffect(() => {
    if (face === "mic" || reduced) {
      setSettledFace(face);
      return;
    }
    let raf = 0;
    const deadline = Date.now() + 1200;
    const check = () => {
      const target = face === "recording" ? 216 : retryWidth;
      const w = rootRef.current?.offsetWidth ?? 0;
      if (w >= target - 2 || Date.now() > deadline) setSettledFace(face);
      else raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);
    return () => cancelAnimationFrame(raf);
  }, [face, reduced, retryWidth]);

  useEffect(() => {
    const el = retryFaceRef.current;
    if (el && el.offsetWidth > 0) setRetryWidth(el.offsetWidth);
  }, [status, error]);

  // Focus follows the action, but only when the person is already inside.
  useEffect(() => {
    if (prevFace.current === face) return;
    if (face !== "mic" && !settled) return;
    prevFace.current = face;
    if (!rootRef.current?.contains(document.activeElement)) return;
    if (face === "recording") insertRef.current?.focus();
    else if (face === "retry") retryRef.current?.focus();
    else micRef.current?.focus();
  }, [face, settled]);

  useElapsed(timerRef, startedAt, status);

  const width = face === "mic" ? 44 : face === "recording" ? 216 : retryWidth;
  const faceClass = (name: Face) =>
    `absolute inset-y-0 end-0 flex items-center ${
      face === name && (name === "mic" || settled)
        ? "visible opacity-100 [transition:opacity_160ms_ease,visibility_0s]"
        : "invisible pointer-events-none opacity-0 [transition:opacity_100ms_ease,visibility_0s]"
    }`;

  return (
    <TooltipProvider delayDuration={400}>
      <motion.div
        ref={rootRef}
        className={`relative h-9 flex-none overflow-hidden rounded-full transition-colors duration-200 ${
          face === "mic" ? "bg-transparent" : "bg-surface-muted"
        } ${className ?? ""}`}
        animate={{ width }}
        transition={pickTransition(
          reduced,
          { type: "spring", visualDuration: 0.24, bounce: 0 },
          { duration: 0 },
        )}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (status === "listening" || status === "starting")) {
            e.preventDefault();
            dictation.confirm();
          } else if (e.key === "Escape") {
            if (status === "listening" || status === "starting") dictation.cancel();
            else if (face === "retry") dictation.dismiss();
          }
        }}
      >
        <div className={`${faceClass("mic")} w-11 justify-end pe-1`} inert={face !== "mic"} aria-hidden={face !== "mic"}>
          <Tip label={label}>
            <button
              ref={micRef}
              type="button"
              aria-label={label}
              disabled={disabled}
              onClick={dictation.start}
              className={`${iconBtn} size-9 text-secondary hover:bg-surface-muted hover:text-foreground`}
            >
              <Mic size={18} aria-hidden="true" />
            </button>
          </Tip>
        </div>

        <div
          className={`${faceClass("recording")} w-[216px] gap-2 p-1`}
          inert={face !== "recording"}
          aria-hidden={face !== "recording"}
        >
          <Tip label="Cancel">
            <button
              type="button"
              aria-label="Cancel dictation"
              disabled={disabled || status === "processing"}
              onClick={dictation.cancel}
              className={`${iconBtn} size-7 text-secondary hover:bg-surface hover:text-foreground`}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </Tip>
          <span
            className={`flex min-w-0 flex-1 transition-colors duration-300 ${
              status === "processing" ? "text-muted" : "text-accent"
            }`}
          >
            <Waveform levelRef={levelRef} active={status === "listening"} />
          </span>
          <span
            ref={timerRef}
            role="timer"
            aria-label="Elapsed"
            className="w-9 flex-none text-xs leading-4 text-secondary tabular-nums"
          >
            0:00
          </span>
          <Tip label={status === "processing" ? "Transcribing" : "Insert"}>
            <button
              ref={insertRef}
              type="button"
              aria-label="Insert transcript"
              disabled={disabled || status === "processing"}
              onClick={dictation.confirm}
              className={`${iconBtn} relative size-7 bg-accent text-control-thumb hover:bg-accent-strong disabled:opacity-100`}
            >
              <Check
                size={16}
                aria-hidden="true"
                className={`absolute transition-opacity duration-150 ${
                  status === "processing" ? "opacity-0" : "opacity-100"
                }`}
              />
              <LoaderCircle
                size={16}
                aria-hidden="true"
                className={`absolute animate-spin transition-opacity duration-150 ${
                  status === "processing" ? "opacity-100" : "opacity-0"
                }`}
              />
            </button>
          </Tip>
        </div>

        <div
          ref={retryFaceRef}
          className={faceClass("retry")}
          inert={face !== "retry"}
          aria-hidden={face !== "retry"}
        >
          <button
            ref={retryRef}
            type="button"
            disabled={disabled}
            onClick={dictation.start}
            className={`${iconBtn} h-9 gap-2 px-3 text-[13px] font-medium text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_6%,var(--surface-muted))]`}
          >
            {error === "not-allowed" ? (
              <MicOff size={16} aria-hidden="true" />
            ) : (
              <TriangleAlert size={16} aria-hidden="true" />
            )}
            Try again
          </button>
        </div>
      </motion.div>
    </TooltipProvider>
  );
}

/** Just the mic and recording pill, for a composer you already have. */
export function DictationControl(props: DictationControlProps) {
  const { label = "Dictate", disabled, className, ...options } = props;
  const dictation = useDictation(options);
  return (
    <DictationPill
      dictation={dictation}
      label={label}
      disabled={disabled}
      className={className}
    />
  );
}
