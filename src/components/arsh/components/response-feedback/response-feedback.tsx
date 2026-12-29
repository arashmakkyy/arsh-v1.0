import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { pickTransition } from "../../lib/motion-tokens";
import { FeedbackPanel } from "./panel";
import { iconBtnClass, ThumbButton, Tip } from "./parts";
import {
  DEFAULT_LABELS,
  SAMPLE_PROMPT,
  SAMPLE_REPLY,
} from "./types";
import type {
  FeedbackActionsProps,
  ResponseFeedbackProps,
} from "./types";
import { useFeedback } from "./use-feedback";

export function FeedbackActions(props: FeedbackActionsProps) {
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const fb = useFeedback(props, labels);
  const reduced = useReducedMotion() ?? false;
  const panelId = useId();
  const portalRef = useRef<HTMLDivElement | null>(null);
  const upRef = useRef<HTMLButtonElement | null>(null);
  const downRef = useRef<HTMLButtonElement | null>(null);
  const firstChipRef = useRef<HTMLButtonElement | null>(null);
  const thanksRef = useRef<HTMLDivElement | null>(null);
  const keyboardOpenRef = useRef(false);
  const open = fb.phase !== "closed" && fb.rating !== null;
  const prevPhase = useRef(fb.phase);

  useEffect(() => {
    if (fb.phase === "form" && prevPhase.current === "closed" && keyboardOpenRef.current) {
      firstChipRef.current?.focus();
    }
    if (fb.phase === "thanks" && fb.thanksFocusRef.current) {
      thanksRef.current?.focus();
    }
    if (fb.phase === "closed" && prevPhase.current === "thanks" && fb.thanksFocusRef.current) {
      (fb.rating === "down" ? downRef : upRef).current?.focus();
      fb.thanksFocusRef.current = false;
    }
    prevPhase.current = fb.phase;
  }, [fb.phase, fb.rating, fb.thanksFocusRef]);

  const press = (kind: "up" | "down") => (fromKeyboard: boolean) => {
    keyboardOpenRef.current = fromKeyboard;
    fb.pressThumb(kind);
  };

  return (
    <TooltipPrimitive.Provider delayDuration={350}>
      <div
        ref={portalRef}
        className={`@container relative w-full text-foreground ${props.className ?? ""}`}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.stopPropagation();
            fb.close();
            (fb.rating === "down" ? downRef : upRef).current?.focus();
          }
        }}
      >
        <div className="-ms-2 flex h-8 items-center gap-0.5">
          {props.leading}
          <Tip label={labels.goodResponse} portal={portalRef}>
            <ThumbButton
              kind="up"
              active={fb.rating === "up"}
              expanded={open && fb.rating === "up"}
              controls={panelId}
              disabled={props.disabled}
              label={labels.goodResponse}
              onPress={press("up")}
              buttonRef={upRef}
            />
          </Tip>
          <Tip label={labels.badResponse} portal={portalRef}>
            <ThumbButton
              kind="down"
              active={fb.rating === "down"}
              expanded={open && fb.rating === "down"}
              controls={panelId}
              disabled={props.disabled}
              label={labels.badResponse}
              onPress={press("down")}
              buttonRef={downRef}
            />
          </Tip>
          {props.trailing && (
            <span className="ms-auto text-[12px] leading-[17px] text-muted">
              {props.trailing}
            </span>
          )}
        </div>
        <AnimatePresence initial={false}>
          {open && fb.rating && (
            <motion.div
              key="panel"
              id={panelId}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={pickTransition(reduced, {
                height: { type: "spring", visualDuration: 0.24, bounce: 0 },
                opacity: { duration: 0.16 },
              })}
              className="overflow-hidden"
            >
              <div className="pt-2">
                <div
                  className="rounded-[14px] border border-border p-3"
                  style={{
                    background:
                      "light-dark(color-mix(in oklab, var(--surface-muted) 45%, var(--surface)), color-mix(in oklab, var(--surface-muted) 12%, var(--surface)))",
                  }}
                >
                  <FeedbackPanel
                    phase={fb.phase}
                    rating={fb.rating}
                    reasons={fb.rating === "down" ? fb.negativeReasons : fb.positiveReasons}
                    selected={fb.reasons}
                    comment={fb.comment}
                    onComment={fb.setComment}
                    onToggle={fb.toggleReason}
                    onClose={fb.close}
                    onSubmit={fb.submit}
                    allowComment={props.allowComment ?? true}
                    commentPlaceholder={props.commentPlaceholder ?? "Add details (optional)"}
                    commentMaxLength={props.commentMaxLength ?? 1000}
                    privacyNote={props.privacyNote ?? "Shares this reply for review"}
                    thanksMessage={props.thanksMessage}
                    simulated={!props.onFeedback}
                    labels={labels}
                    firstChipRef={firstChipRef}
                    thanksRef={thanksRef}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <span aria-live="polite" className="sr-only">
          {fb.announcement}
        </span>
      </div>
    </TooltipPrimitive.Provider>
  );
}

function CopyAction({ text, labels }: { text: string; labels: typeof DEFAULT_LABELS }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      aria-label={labels.copyReply}
      className={iconBtnClass}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          /* clipboard unavailable */
        }
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1600);
      }}
    >
      {copied ? (
        <Check size={16} strokeWidth={1.5} className="text-success" />
      ) : (
        <Copy size={16} strokeWidth={1.5} />
      )}
    </button>
  );
}

export function ResponseFeedback(props: ResponseFeedbackProps) {
  const {
    model = { name: "Claude Sonnet 5.5" },
    prompt = SAMPLE_PROMPT,
    children,
    copyText,
    onRegenerate,
    ...actions
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const body: ReactNode = children ?? <p>{SAMPLE_REPLY}</p>;
  const copy = copyText === null ? null : (copyText ?? (children ? null : SAMPLE_REPLY));

  return (
    <div className={`@container w-full max-w-[500px] ${props.className ?? ""}`}>
    <article
      aria-label={`Reply from ${model.name}`}
      className="w-full rounded-[20px] border border-border bg-surface p-4 text-[13px] leading-[18.85px] tracking-[-0.01em] text-foreground shadow-resting @max-[400px]:rounded-none @max-[400px]:border-0 @max-[400px]:bg-transparent @max-[400px]:shadow-none"
    >
      <div className="flex flex-col gap-4">
        {prompt !== null && (
          <div className="flex justify-end">
            <p className="max-w-[85%] rounded-[14px] bg-surface-muted px-3 py-2 text-[13px] leading-5 text-foreground">
              <bdi>{prompt}</bdi>
            </p>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <div className="flex h-5 items-center gap-2">
            <span className="flex h-4 w-4 shrink-0 items-center justify-center">
              {model.mark ?? <ClaudeLogo size={16} />}
            </span>
            <span className="text-[13px] font-medium leading-[18.85px]">
              <bdi dir="ltr">{model.name}</bdi>
            </span>
          </div>
          <div dir="auto" className="flex flex-col gap-2 text-start text-[13px] leading-[19px] [&_code]:rounded-[5px] [&_code]:bg-surface-muted [&_code]:px-1 [&_code]:py-px [&_code]:font-mono [&_code]:text-[12px] [&_li]:ms-4 [&_li]:list-disc">
            {body}
          </div>
          <div className="mt-1">
          <FeedbackActions
            {...actions}
            className={undefined}
            leading={
              <>
                {copy !== null && <CopyAction text={copy} labels={labels} />}
                {onRegenerate && (
                  <button
                    type="button"
                    aria-label={labels.regenerate}
                    onClick={onRegenerate}
                    className={iconBtnClass}
                  >
                    <RotateCcw size={16} strokeWidth={1.5} />
                  </button>
                )}
              </>
            }
          />
          </div>
        </div>
      </div>
    </article>
    </div>
  );
}
