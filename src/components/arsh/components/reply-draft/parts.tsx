import { motion } from "motion/react";
import { Check, CircleAlert } from "lucide-react";
import { GmailLogo } from "../../lib/brand-icons";
import type { ReplyDraftLabels, ReplyDraftMessage, ReplyDraftSuggestion } from "./types";
import type { ReplyDraftPhase } from "./use-reply-draft";

/** Accent lifted for dark surfaces so blue text stays legible (ref: L 0.72). */
export const ACCENT_TEXT =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.18), 0.72)) c h))";
/** Accent fill for the Insert button; white label stays readable in dark. */
export const ACCENT_FILL =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))";
export const ACCENT_FILL_STRONG =
  "light-dark(var(--accent-strong), oklch(from var(--accent) max(l, min(calc(l + 0.02), 0.57)) c h))";
export const ACCENT_SOFT = `color-mix(in oklab, ${ACCENT_TEXT} 10%, transparent)`;
export const ACCENT_BORDER = `color-mix(in oklab, ${ACCENT_TEXT} 45%, transparent)`;

export function EmailHeader({
  message,
  labels,
}: {
  message: ReplyDraftMessage;
  labels: ReplyDraftLabels;
}) {
  const initials = message.from.name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("");
  return (
    <>
      <header className="flex items-start gap-3">
        <h3 className="min-w-0 flex-1 truncate font-display text-[15px] leading-[16.5px] font-medium text-foreground">
          <bdi>{message.subject}</bdi>
        </h3>
        <span
          role="img"
          aria-label="Gmail"
          className="mt-1 flex shrink-0 text-[oklch(0.626_0.206_29)] [&_path]:fill-current"
        >
          <GmailLogo size={16} />
        </span>
      </header>
      <div className="flex items-start gap-3">
        <span
          role="img"
          aria-label={message.from.name}
          className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-muted text-[12px] font-medium text-secondary"
        >
          {message.from.avatar ? (
            <img src={message.from.avatar} alt="" className="size-[34px] rounded-full object-cover" />
          ) : (
            initials
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-baseline gap-2 text-[13px] leading-5">
            <span className="truncate font-medium text-foreground">
              <bdi>{message.from.name}</bdi>
            </span>
            <span className="hidden truncate text-[12px] text-muted @min-[480px]:inline">
              <bdi dir="ltr">{message.from.email}</bdi>
            </span>
          </div>
          <span className="block text-[12px] leading-4 text-muted">
            <bdi>{message.to ?? labels.to}</bdi>
          </span>
        </div>
        {message.receivedAt ? (
          <span className="shrink-0 text-[12px] leading-5 text-muted">
            <bdi dir="ltr">{message.receivedAt}</bdi>
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-2 ps-0 @min-[480px]:ps-12">
        {message.body.split(/\n\s*\n/).map((paragraph, index) => (
          <p key={index} className="text-[13px] leading-[19px] text-secondary">
            <bdi>{paragraph}</bdi>
          </p>
        ))}
      </div>
    </>
  );
}

export function QuickReplies({
  suggestions,
  selectedId,
  label,
  onSelect,
}: {
  suggestions: ReplyDraftSuggestion[];
  selectedId?: string;
  label: string;
  onSelect: (suggestion: ReplyDraftSuggestion) => void;
}) {
  if (suggestions.length === 0) return null;
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {suggestions.map((suggestion) => {
        const selected = suggestion.id === selectedId;
        return (
          <button
            key={suggestion.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(suggestion)}
            style={
              selected
                ? { color: ACCENT_TEXT, backgroundColor: ACCENT_SOFT, borderColor: ACCENT_BORDER }
                : undefined
            }
            className={`h-8 rounded-full border px-3 text-[13px] leading-5 transition-colors duration-150 @max-[479px]:px-[9px] @max-[479px]:text-[12px] ${
              selected
                ? ""
                : "border-border bg-surface text-foreground hover:bg-surface-muted"
            } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
          >
            <bdi>{suggestion.label}</bdi>
          </button>
        );
      })}
    </div>
  );
}

export function StatusLabel({
  phase,
  status,
  labels,
  reducedMotion,
}: {
  phase: ReplyDraftPhase;
  status: "reading" | "writing" | "drafting" | "rewriting";
  labels: ReplyDraftLabels;
  reducedMotion: boolean;
}) {
  const working = phase === "reading" || phase === "writing" || phase === "rewriting";
  const text =
    phase === "ready" || phase === "inserting"
      ? labels.ready
      : phase === "inserted"
        ? labels.inserted
        : phase === "failed"
          ? labels.failed
          : labels[status];
  const tone =
    phase === "ready" || phase === "inserted" || phase === "inserting"
      ? "text-success"
      : phase === "failed"
        ? "text-danger"
        : "text-muted";
  return (
    <span className={`relative flex shrink-0 items-center gap-1 text-[12px] leading-5 ${tone}`}>
      <motion.span
        key={text}
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.16 }}
        className={`flex items-center gap-1 ${working && !reducedMotion ? "animate-pulse" : ""}`}
      >
        {(phase === "ready" || phase === "inserted") && <Check size={14} aria-hidden />}
        {phase === "failed" && <CircleAlert size={14} aria-hidden />}
        {text}
      </motion.span>
    </span>
  );
}

export function OptionGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  layoutId,
  reducedMotion,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  reducedMotion: boolean;
}) {
  const move = (from: number, delta: number) => {
    const next = options[(from + delta + options.length) % options.length];
    if (next) onChange(next.value);
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex gap-[2px] @max-[459px]:w-full"
      onKeyDown={(event) => {
        const index = options.findIndex((option) => option.value === value);
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        if (event.key === "ArrowRight") move(index, rtl ? -1 : 1);
        else if (event.key === "ArrowLeft") move(index, rtl ? 1 : -1);
        else if (event.key === "Home") onChange(options[0]!.value);
        else if (event.key === "End") onChange(options[options.length - 1]!.value);
        else return;
        event.preventDefault();
        const group = event.currentTarget;
        requestAnimationFrame(() => {
          group.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
        });
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            style={selected ? { color: ACCENT_TEXT } : undefined}
            className={`relative h-7 rounded-full px-3 text-[12px] leading-4 transition-colors duration-150 @max-[459px]:flex-1 @max-[459px]:px-1 ${
              selected ? "" : "text-secondary hover:text-foreground"
            } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: "spring", bounce: 0, duration: 0.35 }
                }
                style={{ backgroundColor: ACCENT_SOFT }}
                className="absolute inset-0 rounded-full"
              />
            )}
            <span className="relative">
              <bdi>{option.label}</bdi>
            </span>
          </button>
        );
      })}
    </div>
  );
}
