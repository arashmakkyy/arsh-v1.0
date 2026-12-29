import { useEffect, useRef } from "react";
import type { ReactNode, RefObject } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, X } from "lucide-react";
import { ACCENT_BG, Chip, iconBtnClass } from "./parts";
import type { ResponseFeedbackLabels } from "./types";
import type { PanelPhase } from "./use-feedback";

export interface PanelProps {
  phase: PanelPhase;
  rating: "up" | "down";
  reasons: string[];
  selected: string[];
  comment: string;
  onComment: (v: string) => void;
  onToggle: (r: string) => void;
  onClose: () => void;
  onSubmit: (fromKeyboard: boolean) => void;
  allowComment: boolean;
  commentPlaceholder: string;
  commentMaxLength: number;
  privacyNote: ReactNode;
  thanksMessage: ReactNode;
  simulated: boolean;
  labels: ResponseFeedbackLabels;
  firstChipRef: RefObject<HTMLButtonElement | null>;
  thanksRef: RefObject<HTMLDivElement | null>;
}

export function FeedbackPanel(p: PanelProps) {
  const reduced = useReducedMotion() ?? false;
  const { labels } = p;
  const down = p.rating === "down";
  const sending = p.phase === "sending";
  const otherSelected = p.selected.includes("Other");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const prevOther = useRef(false);
  useEffect(() => {
    if (otherSelected && !prevOther.current) textareaRef.current?.focus();
    prevOther.current = otherSelected;
  }, [otherSelected]);

  if (p.phase === "thanks") {
    return (
      <motion.div
        ref={p.thanksRef}
        tabIndex={-1}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1 outline-none"
      >
        <Check size={16} strokeWidth={2} className="shrink-0 text-success" />
        <span className="text-[13px] font-medium leading-5 text-foreground">
          <bdi>{labels.thanksTitle}</bdi>
        </span>
        <span className="text-[12px] leading-[17px] text-muted">
          {p.thanksMessage ?? (p.simulated ? labels.simulatedThanks : labels.realThanks)}
        </span>
      </motion.div>
    );
  }

  const primaryLabel = p.phase === "error" ? labels.tryAgain : down ? labels.submit : labels.send;
  const showPrimary = down || p.selected.length > 0 || p.phase === "error";

  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      className="flex flex-col gap-3"
    >
      <div className="flex min-h-5 items-center justify-between gap-3">
        <span className="text-[13px] font-medium leading-5 text-foreground">
          <bdi>{down ? labels.whatWentWrong : labels.whatWasGood}</bdi>
        </span>
        {down ? (
          <button
            type="button"
            aria-label={labels.closeFeedback}
            onClick={p.onClose}
            className={`${iconBtnClass} -me-2 -my-1.5`}
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        ) : (
          <button
            type="button"
            disabled={sending}
            onClick={(e) =>
              showPrimary ? p.onSubmit(e.detail === 0) : p.onClose()
            }
            className="-me-0 -my-1.5 flex h-8 shrink-0 cursor-pointer items-center rounded-[13px] px-3 text-[13px] font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
            style={
              showPrimary
                ? { background: ACCENT_BG, color: "white" }
                : undefined
            }
          >
            <span className={showPrimary ? undefined : "text-secondary"}>
              {showPrimary ? primaryLabel : labels.skip}
            </span>
          </button>
        )}
      </div>
      <div
        role="group"
        aria-label={down ? labels.negativeGroup : labels.positiveGroup}
        className="flex flex-wrap gap-2"
      >
        {p.reasons.map((r, i) => (
          <Chip
            key={r}
            label={r}
            selected={p.selected.includes(r)}
            onToggle={() => p.onToggle(r)}
            chipRef={i === 0 ? p.firstChipRef : undefined}
          />
        ))}
      </div>
      {down && p.allowComment && (
        <textarea
          ref={textareaRef}
          aria-label={labels.detailsLabel}
          value={p.comment}
          maxLength={p.commentMaxLength}
          placeholder={otherSelected ? labels.otherPlaceholder : p.commentPlaceholder}
          onChange={(e) => p.onComment(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              e.preventDefault();
              p.onSubmit(true);
            }
          }}
          className="h-[72px] w-full resize-none rounded-[12px] border border-border bg-surface px-3 py-2 text-[13px] leading-5 text-foreground outline-none transition-colors placeholder:text-muted focus:border-border-strong @max-[400px]:text-[16px]"
        />
      )}
      {down && (
        <div className="flex items-center gap-2">
          {p.phase === "error" ? (
            <span className="flex items-center gap-1.5 text-[12px] leading-[17px] text-danger">
              <AlertCircle size={14} strokeWidth={1.5} />
              {labels.couldntSend}
            </span>
          ) : (
            <span className="text-[12px] leading-[17px] text-muted @max-[400px]:hidden">
              <bdi>{p.privacyNote}</bdi>
            </span>
          )}
          <span className="ms-auto flex items-center gap-2">
            <button
              type="button"
              onClick={p.onClose}
              className="flex h-8 cursor-pointer items-center rounded-[13px] px-3 text-[13px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent @max-[400px]:hidden"
            >
              {labels.cancel}
            </button>
            <button
              type="button"
              disabled={sending || (p.selected.length === 0 && p.comment.trim() === "")}
              onClick={(e) => p.onSubmit(e.detail === 0)}
              className="flex h-8 cursor-pointer items-center rounded-[13px] px-3 text-[13px] font-medium text-white outline-none transition-opacity focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-45"
              style={{ background: ACCENT_BG }}
            >
              {primaryLabel}
            </button>
          </span>
        </div>
      )}
    </motion.div>
  );
}
