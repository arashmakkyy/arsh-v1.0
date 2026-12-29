import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, Link2, SquarePen } from "lucide-react";
import { cn } from "./cn";
import { SourceMark } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import { fill, type AiAnswerLabels, type AnswerSource } from "./types";

export function TopBar({
  title,
  labels,
  onNewThread,
  onShare,
  shareCopied,
}: {
  title: string;
  labels: AiAnswerLabels;
  onNewThread: () => void;
  onShare: () => void;
  shareCopied: boolean;
}) {
  return (
    <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-border-subtle px-3">
      <button
        type="button"
        aria-label={labels.newThread}
        onClick={onNewThread}
        className="flex size-8 items-center justify-center rounded-[10px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <SquarePen size={16} />
      </button>
      <p className="min-w-0 flex-1 truncate text-[13px] leading-[18px] font-medium text-foreground">
        <bdi>{title}</bdi>
      </p>
      <button
        type="button"
        aria-label={`${labels.share} thread`}
        onClick={onShare}
        className="flex h-8 shrink-0 items-center gap-1.5 rounded-[13px] border border-border bg-surface px-3 text-[13px] font-medium text-foreground shadow-[var(--shadow-resting)] outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        {shareCopied ? <Check size={14} /> : <Link2 size={14} />}
        {shareCopied ? labels.linkCopied : labels.share}
      </button>
    </header>
  );
}

function DisclosureRow({
  open,
  onToggle,
  controls,
  children,
}: {
  open: boolean;
  onToggle: () => void;
  controls: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className="-ms-3 flex h-8 items-center gap-2 rounded-[13px] px-3 text-[13px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      {children}
      <ChevronDown
        size={14}
        className={cn("shrink-0 transition-transform duration-200", open && "rotate-180")}
      />
    </button>
  );
}

export function ThoughtRow({
  thinking,
  seconds,
  reasoning,
  labels,
  id,
}: {
  thinking: boolean;
  seconds?: number;
  reasoning: string;
  labels: AiAnswerLabels;
  id: string;
}) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  return (
    <div>
      <DisclosureRow open={open} onToggle={() => setOpen(v => !v)} controls={`${id}-thought`}>
        {thinking ? (
          <span className="animate-pulse">{labels.thinking}</span>
        ) : (
          <span>{fill(labels.thoughtFor, { seconds: seconds ?? 0 })}</span>
        )}
      </DisclosureRow>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-thought`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="overflow-hidden"
          >
            <div className="ms-[3px] border-s border-border ps-[15px] pt-1 pb-2">
              {reasoning ? (
                reasoning.split(/\n\n+/).map((p, i) => (
                  <p key={i} className="text-[13px] leading-[20.8px] text-secondary">
                    <bdi>{p.trim()}</bdi>
                  </p>
                ))
              ) : (
                <p className="text-[13px] leading-[20.8px] text-muted">{labels.waitingThought}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SourcesRow({
  sources,
  labels,
  id,
  lit,
}: {
  sources: AnswerSource[];
  labels: AiAnswerLabels;
  id: string;
  lit: number | null;
}) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  if (!sources.length) return null;
  return (
    <div>
      <DisclosureRow open={open} onToggle={() => setOpen(v => !v)} controls={`${id}-sources`}>
        <span dir="ltr" className="flex items-center">
          {sources.slice(0, 4).map((s, i) => (
            <span
              key={s.id}
              className="flex size-5 items-center justify-center rounded-full bg-surface ring-1 ring-border-subtle transition-transform duration-200 group-hover:translate-x-0"
              style={{ marginInlineStart: i ? -6 : 0, zIndex: 4 - i }}
            >
              <SourceMark source={s} stack />
            </span>
          ))}
        </span>
        <span>{fill(labels.sources, { count: sources.length })}</span>
      </DisclosureRow>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-sources`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-2 pt-1 pb-3 max-[560px]:flex max-[560px]:snap-x max-[560px]:overflow-x-auto">
              {sources.map((s, i) => (
                <motion.a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  initial={reduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduced ? 0 : Math.min(i, 5) * 0.02, duration: 0.18 }}
                  className={cn(
                    "min-w-0 rounded-[14px] border bg-surface p-[13px] outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50 max-[560px]:w-[260px] max-[560px]:shrink-0 max-[560px]:snap-start",
                    lit === i + 1 ? "border-accent/60 bg-accent/5" : "border-border-subtle",
                  )}
                >
                  <span className="flex items-center gap-1.5">
                    <SourceMark source={s} />
                    <span dir="ltr" className="min-w-0 flex-1 truncate text-[12px] leading-4 text-muted">
                      {s.domain}
                    </span>
                    <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-surface-muted text-[12px] leading-none text-secondary">
                      <span className="sr-only">Source </span>
                      {i + 1}
                    </span>
                  </span>
                  <span className="mt-1.5 block truncate text-[13px] leading-[18px] font-medium text-foreground">
                    <bdi>{s.title}</bdi>
                  </span>
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

