import type { ReactNode } from "react";
import { Check, MicOff, TriangleAlert } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { ERROR_COPY, type DictationErrorCode, type DictationStatus } from "./types";

export type LabelState = "model" | "hints" | "processing" | "sent" | "error";

interface ToolbarLabelProps {
  state: LabelState;
  model: { name: string; mark?: ReactNode } | null;
  error: DictationErrorCode | undefined;
  sentText: string;
}

/** Toolbar start label: model, keyboard hints, transcribing, sent, or error. */
export function ToolbarLabel({ state, model, error, sentText }: ToolbarLabelProps) {
  const reduced = useReducedMotion();
  return (
    <div className="relative h-9 min-w-0 flex-1">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={state}
          initial={{ opacity: 0, y: reduced ? 0 : 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : -2 }}
          transition={{ duration: 0.16 }}
          className="absolute inset-0 flex items-center gap-2 text-[13px] leading-5 whitespace-nowrap"
        >
          {state === "model" && model ? (
            <>
              {model.mark ?? <ClaudeLogo size={16} />}
              <span className="truncate text-secondary">{model.name}</span>
            </>
          ) : state === "hints" ? (
            <span className="flex items-center gap-1.5 text-xs text-muted @max-[460px]:hidden">
              <Kbd>Enter</Kbd> Insert
              <Kbd className="ms-2">Esc</Kbd> Cancel
            </span>
          ) : state === "processing" ? (
            <span className="text-secondary">Transcribing</span>
          ) : state === "sent" ? (
            <>
              <Check size={16} aria-hidden="true" className="text-tone-green" />
              <span className="text-secondary">{sentText}</span>
            </>
          ) : state === "error" ? (
            <>
              {error === "not-allowed" ? (
                <MicOff size={16} aria-hidden="true" className="flex-none text-tone-amber" />
              ) : (
                <TriangleAlert size={16} aria-hidden="true" className="flex-none text-danger" />
              )}
              <span className="truncate text-secondary">
                <span className="@max-[400px]:hidden">
                  {ERROR_COPY[error ?? "unknown"].label}
                </span>
                <span className="hidden @max-[400px]:inline">
                  {error === "not-allowed" ? "Microphone blocked" : "Dictation failed"}
                </span>
              </span>
            </>
          ) : null}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function labelStateFor(
  status: DictationStatus,
  sentFlash: boolean,
): LabelState {
  if (sentFlash) return "sent";
  if (status === "denied" || status === "error") return "error";
  if (status === "processing") return "processing";
  if (status === "listening" || status === "starting") return "hints";
  return "model";
}

function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={`inline-flex h-[18px] items-center rounded-lg border border-border bg-surface px-1 font-sans text-[11px] leading-none font-medium text-secondary shadow-resting ${className ?? ""}`}
    >
      {children}
    </kbd>
  );
}
