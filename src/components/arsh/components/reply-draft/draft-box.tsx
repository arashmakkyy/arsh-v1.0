import { AnimatePresence, motion } from "motion/react";
import { Check, LoaderCircle, RotateCcw } from "lucide-react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { ACCENT_FILL, ACCENT_FILL_STRONG, OptionGroup, StatusLabel } from "./parts";
import type {
  ReplyDraftLabels,
  ReplyDraftLength,
  ReplyDraftModel,
  ReplyDraftTone,
} from "./types";
import type { ReplyDraftPhase } from "./use-reply-draft";

const BOX_BG =
  "light-dark(color-mix(in oklab, var(--surface) 55%, var(--surface-muted)), color-mix(in oklab, var(--surface) 70%, var(--surface-muted)))";
const ERROR_BORDER = "color-mix(in oklab, var(--danger) 45%, var(--border))";

export interface DraftBoxProps {
  model: ReplyDraftModel;
  labels: ReplyDraftLabels;
  phase: ReplyDraftPhase;
  status: "reading" | "writing" | "drafting" | "rewriting";
  chunks: string[];
  text: string;
  swapKey: number;
  fadingOut: boolean;
  heldHeight: number | null;
  measuredHeight?: number;
  tone: ReplyDraftTone;
  length: ReplyDraftLength;
  reducedMotion: boolean;
  bodyInnerRef: React.RefObject<HTMLDivElement | null>;
  onToneChange: (tone: ReplyDraftTone) => void;
  onLengthChange: (length: ReplyDraftLength) => void;
  onRegenerate: () => void;
  onInsert: () => void;
  onStart: () => void;
  onEdit: (value: string) => void;
}

export function DraftBox(props: DraftBoxProps) {
  const { labels, phase, reducedMotion } = props;
  const working = phase === "reading" || phase === "writing" || phase === "rewriting";
  const editable = phase === "ready" || phase === "inserted" || phase === "failed";
  const insertDisabled = phase !== "ready" && phase !== "inserting" && phase !== "inserted";
  return (
    <>
      <div
        style={{
          backgroundColor: BOX_BG,
          borderColor: phase === "failed" ? ERROR_BORDER : undefined,
        }}
        className="overflow-hidden rounded-[14px] border border-border"
      >
        <div className="flex items-center gap-3 px-4 pt-3">
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <span className="flex shrink-0">{props.model.mark ?? <ClaudeLogo size={16} />}</span>
            <span className="truncate text-[12px] leading-5 text-secondary">
              <bdi dir="ltr">{props.model.name}</bdi>
            </span>
          </span>
          {phase !== "empty" && (
            <StatusLabel
              phase={phase}
              status={props.status}
              labels={labels}
              reducedMotion={reducedMotion}
            />
          )}
        </div>
        <motion.div
          animate={{ height: props.heldHeight ?? props.measuredHeight ?? "auto" }}
          transition={
            reducedMotion ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.45 }
          }
          className="overflow-hidden"
        >
          <div ref={props.bodyInnerRef} className="px-4 pt-2 pb-4">
            {phase === "empty" ? (
              <div className="flex min-h-[72px] items-center justify-center">
                <button
                  type="button"
                  onClick={props.onStart}
                  style={{ color: ACCENT_FILL, borderColor: ACCENT_FILL }}
                  className="h-8 rounded-[13px] border px-3 text-[13px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {labels.draftReply}
                </button>
              </div>
            ) : props.chunks.length > 0 ? (
              <div
                aria-busy={working}
                className="-mx-[6px] -my-[2px] px-[6px] py-[2px] text-[13px] leading-[19px] whitespace-pre-wrap text-foreground"
              >
                {props.chunks.map((chunk, index) => (
                  <motion.span
                    key={index}
                    initial={reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.14 }}
                  >
                    {chunk}
                  </motion.span>
                ))}
              </div>
            ) : (
              <motion.div
                key={props.swapKey}
                initial={reducedMotion ? false : { opacity: 0, y: 2 }}
                animate={{
                  opacity: props.fadingOut ? 0 : phase === "rewriting" ? 0.45 : 1,
                  y: 0,
                }}
                transition={{ duration: props.fadingOut ? 0.1 : 0.16 }}
              >
                <div
                  role="textbox"
                  aria-label={labels.draftEditable}
                  aria-multiline="true"
                  aria-busy={working}
                  contentEditable={editable ? "plaintext-only" : false}
                  suppressContentEditableWarning
                  dir="auto"
                  ref={(element) => {
                    if (
                      element &&
                      element.innerText !== props.text &&
                      document.activeElement !== element
                    ) {
                      element.innerText = props.text;
                    }
                  }}
                  onInput={(event) => props.onEdit(event.currentTarget.innerText)}
                  className="-mx-[6px] -my-[2px] rounded-lg px-[6px] py-[2px] text-[13px] leading-[19px] whitespace-pre-wrap text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                />
              </motion.div>
            )}
          </div>
        </motion.div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border-subtle p-2">
          <OptionGroup
            label={labels.tone}
            layoutId="reply-draft-tone"
            reducedMotion={reducedMotion}
            value={props.tone}
            onChange={props.onToneChange}
            options={[
              { value: "friendly", label: labels.friendly },
              { value: "concise", label: labels.concise },
              { value: "formal", label: labels.formal },
            ]}
          />
          <span aria-hidden className="h-4 w-px bg-border @max-[459px]:hidden" />
          <OptionGroup
            label={labels.length}
            layoutId="reply-draft-length"
            reducedMotion={reducedMotion}
            value={props.length}
            onChange={props.onLengthChange}
            options={[
              { value: "short", label: labels.short },
              { value: "medium", label: labels.medium },
              { value: "long", label: labels.long },
            ]}
          />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={working || phase === "empty"}
          onClick={props.onRegenerate}
          className={`-ms-2 flex h-8 items-center gap-2 rounded-[13px] border border-transparent px-2 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-52 ${
            phase === "failed"
              ? "bg-surface-muted text-foreground"
              : "text-secondary hover:bg-surface-muted hover:text-foreground"
          }`}
        >
          <RotateCcw size={16} aria-hidden className={working ? "animate-spin" : ""} />
          {phase === "failed" ? labels.tryAgain : labels.regenerate}
        </button>
        <button
          type="button"
          disabled={insertDisabled || phase === "inserted"}
          onClick={props.onInsert}
          style={{
            backgroundColor: phase === "inserted" ? ACCENT_FILL_STRONG : ACCENT_FILL,
            borderColor: phase === "inserted" ? ACCENT_FILL_STRONG : ACCENT_FILL,
          }}
          className={`flex h-8 w-[100px] items-center justify-center gap-2 rounded-[13px] border text-[13px] font-medium text-white transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            insertDisabled ? "opacity-52" : ""
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={phase === "inserted" ? "inserted" : phase === "inserting" ? "inserting" : "insert"}
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="flex items-center gap-2"
            >
              {phase === "inserting" && <LoaderCircle size={14} aria-hidden className="animate-spin" />}
              {phase === "inserted" && <Check size={14} aria-hidden />}
              {phase === "inserted" ? labels.inserted : labels.insert}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </>
  );
}
