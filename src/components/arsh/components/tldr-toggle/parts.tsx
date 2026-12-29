import { useState } from "react";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Check, CircleAlert, CircleDashed, Copy, Square } from "lucide-react";
import type { TldrArticle, TldrLabels, TldrMode } from "./types";
import type { TldrView } from "./use-tldr";
import { ACCENT_FILL } from "./header";

function DottedRegenerate({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1" strokeDasharray="0.1 3.6" />
      <path d="M21 3v4h-4" />
    </svg>
  );
}

function IconAction({
  label,
  tooltip,
  onClick,
  children,
}: {
  label: string;
  tooltip?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const button = (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-[13px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent [&_svg]:size-4"
    >
      {children}
    </button>
  );
  if (!tooltip) return button;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{button}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={6}
          className="z-50 rounded-[10px] border border-border bg-surface px-2.5 py-1.5 text-[12px] leading-none text-foreground shadow-floating"
        >
          {tooltip}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function TldrFooter({
  view,
  mode,
  model,
  labels,
  onStop,
  onRegenerate,
  onCopy,
}: {
  view: TldrView;
  mode: TldrMode;
  model: { name: string; mark?: ReactNode };
  labels: TldrLabels;
  onStop: () => void;
  onRegenerate: () => void;
  onCopy: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const running = view.status === "thinking" || view.status === "writing";
  const words = view.text.trim() ? view.text.trim().split(/\s+/).length : 0;
  const status =
    view.status === "thinking" ? (
      <span className="animate-pulse">{labels.thinking}</span>
    ) : view.status === "writing" ? (
      <span className="animate-pulse">{labels.writing}</span>
    ) : view.status === "failed" ? (
      <span className="inline-flex items-center gap-1 text-tone-rose">
        <CircleAlert className="size-3" />
        {labels.failed}
      </span>
    ) : view.status === "stopped" ? (
      <span className="inline-flex items-center gap-1">
        <Square className="size-2.5 fill-current" />
        {labels.stopped}
      </span>
    ) : mode === "points" ? (
      <span className="inline-flex items-center gap-1">
        <Check className="size-3 text-tone-green" />
        {labels.points(view.points.length)}
      </span>
    ) : (
      <span className="inline-flex items-center gap-1">
        <Check className="size-3 text-tone-green" />
        {labels.words(words)}
      </span>
    );
  return (
    <div className="mt-[18px] flex h-8 items-center gap-3">
      <div dir="ltr" className="flex min-w-0 items-center gap-1.5 text-[12px] leading-4 text-secondary">
        {model.mark ? (
          <span className="grid size-[14px] shrink-0 place-items-center [&_svg]:size-[14px]">
            {model.mark}
          </span>
        ) : null}
        <span className="truncate">
          <bdi dir="ltr">{model.name}</bdi>
        </span>
        <span aria-hidden="true" className="text-muted">
          ·
        </span>
        <span className="whitespace-nowrap text-muted">{status}</span>
      </div>
      <div className="ms-auto flex shrink-0 items-center gap-1">
        {running ? (
          <button
            type="button"
            onClick={onStop}
            className="flex h-8 items-center gap-2 rounded-[13px] px-3 text-[13px] font-medium text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Square className="size-2.5 fill-current" />
            {labels.stop}
          </button>
        ) : view.status === "failed" ? (
          <button
            type="button"
            onClick={onRegenerate}
            className="flex h-8 items-center gap-2 rounded-[13px] px-3.5 text-[13px] font-medium text-control-thumb outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent"
            style={{ background: ACCENT_FILL }}
          >
            <DottedRegenerate className="size-3.5" />
            {labels.tryAgain}
          </button>
        ) : (
          <>
            <IconAction
              label={mode === "points" ? labels.copyKeyPoints : labels.copySummary}
              onClick={() => {
                onCopy();
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
            >
              {copied ? <Check className="text-tone-green" /> : <Copy />}
            </IconAction>
            <IconAction label={labels.regenerate} tooltip={labels.regenerate} onClick={onRegenerate}>
              <DottedRegenerate />
            </IconAction>
          </>
        )}
      </div>
    </div>
  );
}

export function ChunkedText({ chunks, text, plain }: { chunks: string[]; text: string; plain: boolean }) {
  const reduced = useReducedMotion();
  if (plain || chunks.length === 0) return <>{text}</>;
  return (
    <>
      {chunks.map((chunk, index) => (
        <motion.span
          key={index}
          initial={{ opacity: reduced ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.14 }}
        >
          {chunk}
        </motion.span>
      ))}
    </>
  );
}

export function PointsList({
  view,
  article,
  labels,
  onJump,
}: {
  view: TldrView;
  article: TldrArticle;
  labels: TldrLabels;
  onJump: (paragraphId: string) => void;
}) {
  const settled = view.status === "done" || view.status === "stopped";
  return (
    <ul className="grid gap-2.5">
      {view.points.map((point, index) => {
        const paragraphIndex = article.paragraphs.findIndex((p) => p.id === point.source);
        return (
          <li
            key={`${point.source}-${index}`}
            className={`flex gap-3 pb-2.5 ${index < view.points.length - 1 ? "border-b border-border-subtle" : ""}`}
          >
            <span className="mt-[3px] shrink-0">
              {point.done ? (
                <Check className="size-4 text-tone-green" />
              ) : (
                <CircleDashed className="size-4 animate-[spin_2.4s_linear_infinite] text-muted" />
              )}
            </span>
            <p className="min-w-0 flex-1 text-[13px] leading-[19px] tracking-[-0.012em] text-foreground" style={/^\s*[A-Za-z]/.test(point.text) ? { textAlign: "left" } : undefined}>
              <bdi dir="auto">
                <ChunkedText chunks={point.chunks} text={point.text} plain={settled} />
              </bdi>
            </p>
            {settled && paragraphIndex >= 0 ? (
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <button
                    type="button"
                    aria-label={labels.jumpTo(paragraphIndex + 1, point.text)}
                    onClick={() => onJump(point.source)}
                    className="-mt-[5px] flex h-8 shrink-0 items-center rounded-[13px] border border-transparent px-3 text-[13px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <bdi dir="ltr">¶{paragraphIndex + 1}</bdi>
                  </button>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content
                    side="top"
                    sideOffset={6}
                    className="z-50 rounded-[10px] border border-border bg-surface px-2.5 py-1.5 text-[12px] leading-none text-foreground shadow-floating"
                  >
                    {labels.showInArticle}
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
