import { AnimatePresence, motion } from "motion/react";
import { useRef } from "react";
import { cn } from "./cn";
import { REASONS } from "./data";
import { Bidi, Btn, Footer, StepHeader } from "./parts";
import type { CancelFlowLabels, CancelReasonId } from "./types";

export function ReasonStep({
  labels,
  reason,
  note,
  onReason,
  onNote,
  onContinue,
}: {
  labels: CancelFlowLabels;
  reason: CancelReasonId | null;
  note: string;
  onReason: (id: CancelReasonId) => void;
  onNote: (v: string) => void;
  onContinue: () => void;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = REASONS.find((r) => r.id === reason);
  const select = (i: number, focus = true) => {
    const r = REASONS[(i + REASONS.length) % REASONS.length];
    if (!r) return;
    onReason(r.id);
    if (focus) refs.current[(i + REASONS.length) % REASONS.length]?.focus();
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const rtl = document.dir === "rtl";
    if (e.key === "ArrowRight") select(i + (rtl ? -1 : 1));
    else if (e.key === "ArrowLeft") select(i + (rtl ? 1 : -1));
    else if (e.key === "ArrowDown") select(i + 2);
    else if (e.key === "ArrowUp") select(i - 2);
    else if (e.key === "Home") select(0);
    else if (e.key === "End") select(REASONS.length - 1);
    else return;
    e.preventDefault();
  };
  return (
    <div>
      <StepHeader title={labels.reasonTitle} body={labels.reasonBody} />
      <div
        role="radiogroup"
        aria-label={labels.reasonTitle}
        className="mt-4 grid grid-cols-2 gap-2 @max-[520px]:grid-cols-1"
      >
        {REASONS.map((r, i) => {
          const selected = reason === r.id;
          return (
            <button
              key={r.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected || (!reason && i === 0) ? 0 : -1}
              onClick={() => select(i, false)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "relative flex h-[45px] items-center justify-between gap-3 overflow-hidden rounded-lg border bg-surface px-3 text-start text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40",
                selected
                  ? "border-accent/60 text-accent"
                  : "border-border text-foreground hover:border-border-strong/70",
              )}
            >
              {selected && (
                <motion.span
                  layoutId="cancel-flow-reason-highlight"
                  aria-hidden
                  className="absolute inset-0" style={{ backgroundColor: "color-mix(in oklab, var(--accent) 7%, var(--surface))" }}
                  transition={{ type: "spring", stiffness: 440, damping: 36 }}
                />
              )}
              <span className="relative">
                {r.title}
                <span className="sr-only">. {r.detail}</span>
              </span>
              <span
                aria-hidden
                className={cn(
                  "relative grid size-4 shrink-0 place-items-center rounded-full border",
                  selected ? "border-accent bg-accent text-accent-foreground" : "border-border-strong/70",
                )}
              >
                {selected && (
                  <svg viewBox="0 0 10 10" className="size-[9px]" fill="none" aria-hidden>
                    <path d="M1.5 5.2 4 7.5 8.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <AnimatePresence initial={false}>
        {active && (
          <motion.div
            key="note"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-[18px]">
              <label htmlFor="cancel-flow-note" className="text-[13px] leading-[18.85px] font-medium text-foreground">
                {labels.noteLabel}
              </label>
              <textarea
                id="cancel-flow-note"
                value={note}
                onChange={(e) => onNote(e.target.value)}
                placeholder={active.placeholder}
                aria-describedby="cancel-flow-note-prompt"
                className="mt-2 block h-[110px] w-full resize-y rounded-[14px] border border-border-strong/70 bg-surface p-3 text-[13px] leading-[18.85px] text-foreground outline-none placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/15"
              />
              <p id="cancel-flow-note-prompt" className="mt-2 text-xs leading-[17px] text-muted">
                <Bidi>{active.prompt}</Bidi>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <Footer>
        <Btn
          variant="primary"
          aria-disabled={!reason}
          onClick={() => reason && onContinue()}
          className={cn(
            "ms-auto @max-[520px]:ms-0 @max-[520px]:w-full",
            !reason && "cursor-not-allowed opacity-50 hover:bg-accent",
          )}
        >
          {labels.continue}
        </Btn>
      </Footer>
    </div>
  );
}

