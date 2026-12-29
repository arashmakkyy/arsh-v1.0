import { useState, type ReactNode } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import * as Tooltip from "@radix-ui/react-tooltip";
import {
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Link2,
  RefreshCw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { cn } from "./cn";
import { ModelMark } from "./marks";
import {
  fill,
  type AiAnswerLabels,
  type AnswerMode,
  type AnswerModel,
} from "./types";

const iconBtn =
  "flex size-8 items-center justify-center rounded-[10px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-40";
const menuContent =
  "z-50 min-w-[190px] rounded-[16px] border border-border-subtle bg-surface p-1.5 shadow-[var(--shadow-floating)] outline-none";
const menuItem =
  "flex h-9 cursor-pointer items-center gap-2.5 rounded-[11px] px-2.5 text-[13px] text-foreground outline-none data-[highlighted]:bg-surface-muted";

function Tip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={6}
          className="z-50 rounded-full bg-foreground px-2.5 py-1 text-[12px] font-medium text-background shadow-[var(--shadow-raised)]"
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function ActionBar({
  labels,
  models,
  model,
  tokens,
  seconds,
  versionIndex,
  versionCount,
  feedback,
  onCopy,
  copied,
  onRegenerate,
  onFeedback,
  onShare,
  shareCopied,
  onVersion,
}: {
  labels: AiAnswerLabels;
  models: AnswerModel[];
  model: AnswerModel;
  tokens?: number;
  seconds?: number;
  versionIndex: number;
  versionCount: number;
  feedback: "up" | "down" | null;
  onCopy: () => void;
  copied: boolean;
  onRegenerate: (mode: Exclude<AnswerMode, "answer">, model?: AnswerModel) => void;
  onFeedback: (value: "up" | "down" | null, reason?: string) => void;
  onShare: () => void;
  shareCopied: boolean;
  onVersion: (index: number) => void;
}) {
  const [reasonOpen, setReasonOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <div className="-ms-2 flex items-center">
        <Tip label={copied ? labels.copied : labels.copyAnswer}>
          <button type="button" aria-label={labels.copyAnswer} onClick={onCopy} className={iconBtn}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </Tip>
        <DropdownMenu.Root>
          <Tip label={labels.regenerate}>
            <DropdownMenu.Trigger asChild>
              <button type="button" aria-label={labels.regenerate} className={iconBtn}>
                <RefreshCw size={16} />
              </button>
            </DropdownMenu.Trigger>
          </Tip>
          <DropdownMenu.Portal>
            <DropdownMenu.Content side="top" align="start" sideOffset={6} className={menuContent}>
              <DropdownMenu.Item className={menuItem} onSelect={() => onRegenerate("retry")}>
                <RefreshCw size={15} className="text-secondary" /> {labels.tryAgain}
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={() => onRegenerate("concise")}>
                <Sparkles size={15} className="text-secondary" /> {labels.moreConcise}
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={() => onRegenerate("detailed")}>
                <Sparkles size={15} className="text-secondary" /> {labels.moreDetailed}
              </DropdownMenu.Item>
              <DropdownMenu.Sub>
                <DropdownMenu.SubTrigger className={menuItem}>
                  <ArrowLeftRight size={15} className="text-secondary" />
                  <span className="flex-1">{labels.switchModel}</span>
                  <ChevronRight size={14} className="text-muted rtl:-scale-x-100" />
                </DropdownMenu.SubTrigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.SubContent sideOffset={4} className={menuContent}>
                    <DropdownMenu.Label className="px-2.5 pt-1.5 pb-1 text-[12px] text-muted">
                      {labels.answerAgainWith}
                    </DropdownMenu.Label>
                    {models
                      .filter(m => m.id !== model.id)
                      .map(m => (
                        <DropdownMenu.Item
                          key={m.id}
                          className={menuItem}
                          onSelect={() => onRegenerate("model", m)}
                        >
                          <ModelMark model={m} size={15} />
                          <bdi>{m.name}</bdi>
                        </DropdownMenu.Item>
                      ))}
                  </DropdownMenu.SubContent>
                </DropdownMenu.Portal>
              </DropdownMenu.Sub>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        <Tip label={labels.goodResponse}>
          <button
            type="button"
            aria-label={labels.goodResponse}
            aria-pressed={feedback === "up"}
            onClick={() => onFeedback(feedback === "up" ? null : "up")}
            className={cn(iconBtn, feedback === "up" && "bg-surface-muted text-foreground")}
          >
            <ThumbsUp size={16} fill={feedback === "up" ? "currentColor" : "none"} />
          </button>
        </Tip>
        <Popover.Root open={reasonOpen} onOpenChange={setReasonOpen}>
          <Tip label={labels.badResponse}>
            <Popover.Trigger asChild>
              <button
                type="button"
                aria-label={labels.badResponse}
                aria-pressed={feedback === "down"}
                onClick={() => {
                  if (feedback === "down") onFeedback(null);
                }}
                className={cn(iconBtn, feedback === "down" && "bg-surface-muted text-foreground")}
              >
                <ThumbsDown size={16} fill={feedback === "down" ? "currentColor" : "none"} />
              </button>
            </Popover.Trigger>
          </Tip>
          <Popover.Portal>
            <Popover.Content
              side="top"
              align="start"
              sideOffset={6}
              className="z-50 w-[280px] rounded-[16px] border border-border-subtle bg-surface p-3.5 shadow-[var(--shadow-floating)] outline-none"
            >
              <p className="text-[13px] font-medium text-foreground">{labels.whatWentWrong}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {labels.feedbackReasons.map(reason => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => {
                      onFeedback("down", reason);
                      setReasonOpen(false);
                    }}
                    className="h-8 rounded-full border border-border px-3 text-[13px] text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
        <Tip label={shareCopied ? labels.linkCopied : labels.copyShareLink}>
          <button type="button" aria-label={labels.copyShareLink} onClick={onShare} className={iconBtn}>
            {shareCopied ? <Check size={16} /> : <Link2 size={16} />}
          </button>
        </Tip>
        {versionCount > 1 && (
          <span className="ms-1 flex items-center gap-0.5 text-[12px] text-secondary">
            <button
              type="button"
              aria-label={labels.previousVersion}
              disabled={versionIndex === 0}
              onClick={() => onVersion(versionIndex - 1)}
              className={cn(iconBtn, "size-7")}
            >
              <ChevronLeft size={15} className="rtl:-scale-x-100" />
            </button>
            <span dir="ltr" className="tabular-nums">
              {fill(labels.version, { current: versionIndex + 1, total: versionCount })}
            </span>
            <button
              type="button"
              aria-label={labels.nextVersion}
              disabled={versionIndex >= versionCount - 1}
              onClick={() => onVersion(versionIndex + 1)}
              className={cn(iconBtn, "size-7")}
            >
              <ChevronRight size={15} className="rtl:-scale-x-100" />
            </button>
          </span>
        )}
      </div>
      <p className="ms-auto flex items-center gap-1.5 text-[12px] leading-[17px] text-secondary max-[560px]:ms-0 max-[560px]:w-full">
        <ModelMark model={model} size={14} />
        <bdi className="font-normal">{model.name}</bdi>
        {tokens !== undefined && (
          <>
            <span aria-hidden="true" className="text-muted">·</span>
            <span dir="ltr" className="text-muted">
              {fill(labels.tokens, { count: tokens.toLocaleString("en-US") })}
            </span>
          </>
        )}
        {seconds !== undefined && (
          <>
            <span aria-hidden="true" className="text-muted">·</span>
            <span dir="ltr" className="text-muted">
              {seconds.toFixed(1)}s
            </span>
          </>
        )}
      </p>
    </div>
  );
}
