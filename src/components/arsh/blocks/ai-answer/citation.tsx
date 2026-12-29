import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { ArrowRight } from "lucide-react";
import { SourceMark } from "./marks";
import { fill, type AiAnswerLabels, type AnswerSource } from "./types";

export function Citation({
  n,
  source,
  labels,
  onLit,
}: {
  n: number;
  source?: AnswerSource;
  labels: AiAnswerLabels;
  onLit: (n: number | null) => void;
}) {
  const [open, setOpen] = useState(false);
  if (!source)
    return (
      <span className="mx-0.5 inline-flex size-[18px] translate-y-[3px] items-center justify-center rounded-full bg-surface-muted text-[12px] leading-none text-accent">
        {n}
      </span>
    );
  const show = () => {
    setOpen(true);
    onLit(n);
  };
  const hide = () => {
    setOpen(false);
    onLit(null);
  };
  return (
    <Popover.Root open={open} onOpenChange={v => (v ? show() : hide())}>
      <Popover.Trigger asChild>
        <a
          href={source.url}
          target="_blank"
          rel="noreferrer"
          aria-label={fill(labels.source, { n, title: source.title, site: source.site })}
          onMouseEnter={show}
          onMouseLeave={hide}
          onFocus={show}
          onBlur={hide}
          className="mx-0.5 inline-flex size-[18px] translate-y-[3px] items-center justify-center rounded-full bg-surface-muted text-[12px] leading-none text-accent no-underline outline-none transition-colors hover:bg-accent/15 focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          {n}
        </a>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="start"
          sideOffset={8}
          onOpenAutoFocus={e => e.preventDefault()}
          className="z-50 w-[300px] rounded-[16px] border border-border-subtle bg-surface p-4 shadow-[var(--shadow-floating)] outline-none"
        >
          <div className="flex items-center gap-1.5">
            <SourceMark source={source} />
            <span className="min-w-0 flex-1 truncate text-[12px] text-secondary">
              <bdi>{source.site}</bdi>
            </span>
            <span className="text-[12px] text-muted">{n}</span>
          </div>
          <p className="mt-2 text-[13px] leading-[18px] font-medium text-foreground">
            <bdi>{source.title}</bdi>
          </p>
          {source.snippet && (
            <p className="mt-1 text-[13px] leading-[19px] text-secondary">
              <bdi>{source.snippet}</bdi>
            </p>
          )}
          <p dir="ltr" className="mt-2 text-[12px] text-muted">
            {source.domain}
            {source.date ? ` · ${source.date}` : ""}
          </p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function RelatedRows({
  questions,
  onAsk,
}: {
  questions: string[];
  onAsk: (q: string) => void;
}) {
  return (
    <div className="flex flex-col">
      {questions.map(q => (
        <button
          key={q}
          type="button"
          onClick={() => onAsk(q)}
          className="-mx-3 flex min-h-8 items-center gap-3 rounded-[13px] px-3 py-1.5 text-start text-[13px] leading-[19px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <span className="min-w-0 flex-1">
            <bdi>{q}</bdi>
          </span>
          <ArrowRight size={14} className="shrink-0 rtl:-scale-x-100" />
        </button>
      ))}
    </div>
  );
}
