import { useRef, useState } from "react";
import type { KeyboardEvent, RefObject } from "react";
import { ArrowUp, CircleAlert, LoaderCircle, X } from "lucide-react";
import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { FeedbackMorphLabels, FeedbackMood } from "./types";

const mutedText =
  "text-[color-mix(in_oklab,var(--foreground)_58%,var(--background))]";
const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--accent)_45%,transparent)]";

function RollingCount({ value }: { value: number }) {
  const digits = String(value).split("");
  return (
    <span className="inline-flex tabular-nums" aria-hidden="true">
      {digits.map((digit, i) => (
        <span key={`${digits.length}-${i}`} className="relative h-[17px] w-[7px] overflow-hidden">
          <motion.span
            className="absolute inset-x-0 top-0 flex flex-col"
            animate={{ y: -Number(digit) * 17 }}
            transition={motionTokens.spring.responsive}
          >
            {Array.from({ length: 10 }, (_, n) => (
              <span key={n} className="h-[17px] leading-[17px]">
                {n}
              </span>
            ))}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export interface FeedbackPanelProps {
  title: string;
  titleId: string;
  moods: FeedbackMood[];
  mood: string | null;
  onMoodChange: (value: string) => void;
  message: string;
  onMessageChange: (value: string) => void;
  placeholder: string;
  maxLength: number;
  sending: boolean;
  error: boolean;
  hint: boolean;
  labels: FeedbackMorphLabels;
  reduced: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onClose: () => void;
  onSend: () => void;
}

export function FeedbackPanel(props: FeedbackPanelProps) {
  const { labels, moods, mood, sending } = props;
  const [hovered, setHovered] = useState<string | null>(null);
  const moodRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = moods.findIndex((m) => m.value === mood);
  const caption =
    moods.find((m) => m.value === (hovered ?? mood))?.label ?? labels.pickFace;
  const remaining = props.maxLength - props.message.length;
  const canSend = mood !== null || props.message.trim().length > 0;

  const selectMood = (index: number, focus = false) => {
    const next = moods[(index + moods.length) % moods.length];
    if (!next) return;
    props.onMoodChange(next.value);
    if (focus) moodRefs.current[(index + moods.length) % moods.length]?.focus();
  };

  const onMoodKeyDown = (event: KeyboardEvent, index: number) => {
    const rtl = document.documentElement.dir === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    if (event.key === forward || event.key === "ArrowDown") {
      event.preventDefault();
      selectMood(index + 1, true);
    } else if (event.key === back || event.key === "ArrowUp") {
      event.preventDefault();
      selectMood(index - 1, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectMood(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      selectMood(moods.length - 1, true);
    }
  };

  return (
    <div className="flex w-[min(22rem,calc(100vw-3.5rem))] flex-col gap-3 p-3">
      <div className="flex h-8 items-center justify-between gap-2 ps-1">
        <p id={props.titleId} className="text-sm font-medium leading-[20px] text-foreground">
          <bdi>{props.title}</bdi>
        </p>
        <button
          type="button"
          aria-label={labels.close}
          onClick={props.onClose}
          className={`grid h-8 w-7 cursor-pointer place-items-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground ${focusRing}`}
        >
          <X className="size-4" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-1">
        <div
          role="radiogroup"
          aria-label={labels.moodGroup}
          className="flex h-[52px]"
          onMouseLeave={() => setHovered(null)}
        >
          {moods.map((item, index) => {
            const selected = item.value === mood;
            return (
              <div key={item.value} className="grid flex-1 place-items-center">
                <button
                  ref={(el) => {
                    moodRefs.current[index] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={item.label}
                  tabIndex={selected || (selectedIndex === -1 && index === 0) ? 0 : -1}
                  disabled={sending}
                  onClick={() => selectMood(index)}
                  onMouseEnter={() => setHovered(item.value)}
                  onFocus={() => setHovered(item.value)}
                  onBlur={() => setHovered(null)}
                  onKeyDown={(event) => onMoodKeyDown(event, index)}
                  className={`relative grid size-11 cursor-pointer place-items-center rounded-full transition-colors disabled:cursor-default ${focusRing} ${
                    selected
                      ? "text-[var(--fm-accent)]"
                      : "text-secondary hover:text-foreground"
                  }`}
                >
                  {selected ? (
                    <motion.span
                      layoutId="arsh-feedback-mood-highlight"
                      className="absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--fm-accent)_9%,transparent)]"
                      transition={pickTransition(props.reduced, motionTokens.spring.responsive)}
                    />
                  ) : null}
                  <span className="relative">{item.icon}</span>
                </button>
              </div>
            );
          })}
        </div>
        <div className={`h-[18px] text-center text-xs leading-[18px] ${mutedText}`} aria-hidden="true">
          <bdi>{caption}</bdi>
        </div>
      </div>

      <div className="relative h-20 rounded-[14px] bg-surface-muted/70 shadow-[inset_0_0_0_1px_var(--border-subtle)] transition-shadow focus-within:shadow-[inset_0_0_0_1px_var(--border-strong)] max-[480px]:h-[92px]">
        <textarea
          ref={props.textareaRef}
          value={props.message}
          maxLength={props.maxLength}
          rows={3}
          aria-label={labels.note}
          disabled={sending}
          onChange={(event) => props.onMessageChange(event.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
              event.preventDefault();
              props.onSend();
            }
          }}
          className="h-full w-full resize-none bg-transparent px-3 py-2.5 text-[13px] leading-5 text-foreground outline-none disabled:opacity-60"
        />
        {props.message.length === 0 ? (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute start-3 top-2.5 text-[13px] leading-5 ${mutedText}`}
          >
            <bdi>{props.placeholder}</bdi>
          </span>
        ) : null}
      </div>

      <div className="flex min-h-8 items-center gap-3">
        <div className={`min-w-0 flex-1 ps-1 text-xs leading-[17px] ${mutedText}`}>
          {props.error ? (
            <span className="flex items-center gap-1.5 text-[oklch(from_var(--danger)_l_c_25)]">
              <CircleAlert className="size-3.5 flex-none" strokeWidth={1.5} aria-hidden="true" />
              <bdi>{labels.error}</bdi>
            </span>
          ) : props.hint ? (
            <bdi>{labels.emptyHint}</bdi>
          ) : props.message.length > 0 ? (
            <span className="inline-flex items-center gap-1" aria-label={labels.charactersLeft(remaining)}>
              <RollingCount value={remaining} /><bdi>{labels.charactersLeft(0).replace(/^0\s*/, "")}</bdi>
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={props.onSend}
          disabled={sending}
          aria-keyshortcuts="Meta+Enter Control+Enter"
          className={`flex h-8 cursor-pointer items-center gap-2 max-[480px]:h-11 rounded-[13px] border border-[var(--fm-accent)] bg-[var(--fm-accent)] px-3 text-[13px] font-medium leading-[19px] text-[var(--control-thumb)] transition-opacity disabled:cursor-default ${focusRing} ${
            canSend || sending ? "opacity-100" : "opacity-55"
          }`}
        >
          {sending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
              <bdi>{labels.sending}</bdi>
            </>
          ) : (
            <>
              <bdi>{labels.send}</bdi>
              <ArrowUp className="size-4" strokeWidth={1.5} aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
