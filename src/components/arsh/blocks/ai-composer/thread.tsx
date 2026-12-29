import { motion, useReducedMotion } from "motion/react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { useState } from "react";
import { AttachmentRow } from "./attachments";
import { cn } from "./cn";
import { ModelMark, TokenPill } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import { segments } from "./tokens";
import type { AiComposerLabels, ThreadTurn } from "./types";

function Shimmer({ text }: { text: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      animate={reduced ? undefined : { backgroundPositionX: ["120%", "-80%"] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
      className="bg-[linear-gradient(100deg,var(--text-muted)_40%,var(--foreground)_50%,var(--text-muted)_60%)] bg-[length:200%_100%] bg-clip-text text-[13px] leading-5 text-transparent"
    >
      {text}
    </motion.span>
  );
}

function TurnView({
  turn,
  labels,
  onRetry,
  onRemoveAttachment,
}: {
  turn: ThreadTurn;
  labels: AiComposerLabels;
  onRetry: (turn: ThreadTurn) => void;
  onRemoveAttachment: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const busy = turn.phase === "thinking" || turn.phase === "searching" || turn.phase === "streaming";
  return (
    <div className="flex flex-col gap-4">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={pickTransition(reduced, motionTokens.spring.snappy)}
        className="ms-auto max-w-[85%]"
      >
        {turn.attachments.length > 0 && (
          <AttachmentRow attachments={turn.attachments} labels={labels} onRemove={onRemoveAttachment} />
        )}
        {turn.userText && (
          <div className="rounded-[18px] bg-surface-muted px-3.5 py-2.5 text-[13px] leading-5 text-foreground">
            <bdi dir="auto">
              {segments(turn.userText, turn.tokens).map((seg, i) =>
                seg.token ? <TokenPill key={i} text={seg.text} /> : <span key={i}>{seg.text}</span>,
              )}
            </bdi>
          </div>
        )}
      </motion.div>
      <div>
        <div className="flex items-center gap-2">
          <ModelMark mark={turn.mark} size={15} />
          <span className="text-[13px] font-medium leading-5 text-secondary">
            <bdi dir="ltr">{turn.modelName}</bdi>
          </span>
        </div>
        {turn.phaseNote && (
          <p className="mt-1.5 text-[13px] leading-5 text-muted">{turn.phaseNote}</p>
        )}
        {(turn.phase === "thinking" || turn.phase === "searching") && (
          <p className="mt-1.5">
            <Shimmer text={turn.phase === "searching" ? labels.searching : labels.thinking} />
          </p>
        )}
        {turn.reply && (
          <p className="mt-1.5 whitespace-pre-wrap text-[13px] leading-5 text-foreground" dir="auto">
            {turn.reply}
          </p>
        )}
        {turn.phase === "error" && (
          <p className="mt-1.5 text-[13px] leading-5 text-danger">{turn.error ?? labels.replyError}</p>
        )}
        {!busy && (
          <div className="mt-2 flex items-center gap-1">
            {turn.reply && (
              <button
                type="button"
                aria-label={copied ? labels.copied : labels.copy}
                title={copied ? labels.copied : labels.copy}
                onClick={() => {
                  void navigator.clipboard?.writeText(turn.reply).catch(() => undefined);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1600);
                }}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[9px] text-muted outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                {copied ? <Check size={14} aria-hidden="true" className="text-accent" /> : <Copy size={14} aria-hidden="true" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => onRetry(turn)}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[9px] px-1.5 text-[13px] leading-5 text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <RotateCcw size={14} aria-hidden="true" />
              {labels.retry}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Thread({
  turns,
  labels,
  onRetry,
}: {
  turns: ThreadTurn[];
  labels: AiComposerLabels;
  onRetry: (turn: ThreadTurn) => void;
}) {
  return (
    <div className={cn("flex flex-col gap-7", turns.length === 0 && "hidden")}>
      {turns.map(turn => (
        <TurnView key={turn.id} turn={turn} labels={labels} onRetry={onRetry} onRemoveAttachment={() => undefined} />
      ))}
    </div>
  );
}
