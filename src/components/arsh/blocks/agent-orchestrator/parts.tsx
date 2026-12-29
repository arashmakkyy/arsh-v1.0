import {
  Check,
  Copy,
  FileText,
  Globe,
  Hourglass,
  LoaderCircle,
  PenLine,
  RotateCcw,
  Search,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { ClaudeLogo, GeminiLogo, OpenAILogo } from "./brand-icons";
import { motionTokens } from "./motion";

export const successText =
  "text-[oklch(from_var(--tone-green)_calc(l*0.94)_calc(c*1.3)_h)]";
export const dangerText =
  "text-[oklch(from_var(--danger)_l_calc(c*1.15)_calc(h+15))]";
export const mutedText =
  "text-[color-mix(in_oklab,var(--foreground)_58%,var(--surface))]";

export function formatTokens(tokens: number) {
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}k`;
  return `${Math.round(tokens)}`;
}

export function formatSeconds(ms: number) {
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`;
}

/** Real brand mark for a model name, unless the caller supplied one. */
export function ModelMark({
  name,
  mark,
  size = 14,
}: {
  name: string;
  mark?: ReactNode;
  size?: number;
}) {
  if (mark) return <>{mark}</>;
  const lower = name.toLowerCase();
  if (lower.includes("claude")) return <ClaudeLogo size={size} />;
  if (lower.includes("gemini")) return <GeminiLogo size={size} />;
  if (lower.includes("gpt") || lower.includes("openai"))
    return (
      <span className="text-foreground">
        <OpenAILogo size={size} />
      </span>
    );
  return <Zap size={size} aria-hidden />;
}

export function Pill({
  tone,
  children,
}: {
  tone: "accent" | "success" | "neutral";
  children: ReactNode;
}) {
  const tones = {
    accent:
      "border-[color-mix(in_oklab,var(--accent)_28%,transparent)] bg-[color-mix(in_oklab,var(--accent)_7%,var(--surface))] text-accent",
    success: `border-[color-mix(in_oklab,var(--tone-green)_30%,transparent)] bg-[color-mix(in_oklab,var(--tone-green)_8%,var(--surface))] ${successText}`,
    neutral: "border-border bg-surface-muted text-secondary",
  } as const;
  return (
    <span
      className={`inline-flex h-[22px] shrink-0 items-center gap-1 rounded-full border px-2 text-xs font-medium leading-4 ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function Segmented({
  value,
  max,
  onChange,
  label,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex h-[38px] items-center gap-0.5 rounded-[14px] border border-border-subtle bg-surface-muted p-[3px]"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowDown")
          onChange(Math.min(max, value + 1));
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
          onChange(Math.max(1, value - 1));
        else if (event.key === "Home") onChange(1);
        else if (event.key === "End") onChange(max);
        else return;
        event.preventDefault();
      }}
    >
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => {
        const selected = n === value;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(n)}
            className={`relative h-[30px] min-w-[30px] rounded-[11px] px-3 text-[13px] font-medium leading-5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 ${
              selected ? "text-accent" : `${mutedText} hover:text-foreground`
            }`}
          >
            {selected && (
              <motion.span
                layoutId="orchestrator-concurrency"
                transition={motionTokens.spring.responsive}
                className="absolute inset-0 rounded-[11px] border border-[color-mix(in_oklab,var(--accent)_28%,transparent)] bg-[color-mix(in_oklab,var(--accent)_7%,var(--surface))]"
              />
            )}
            <span className="relative" dir="ltr">
              {n}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function ToolIcon({ tool, className = "" }: { tool: string; className?: string }) {
  const lower = tool.toLowerCase();
  const Icon = lower.includes("search")
    ? Search
    : lower.includes("fetch")
      ? Globe
      : lower.includes("read")
        ? FileText
        : lower.includes("write")
          ? PenLine
          : lower.includes("retry")
            ? RotateCcw
            : lower.includes("returned")
              ? Check
              : Zap;
  return <Icon size={14} className={className} aria-hidden />;
}

export function StatusIcon({ status, tool }: { status: string; tool?: string }) {
  if (status === "returned") return <Check size={14} aria-hidden />;
  if (status === "failed" || status === "gaveup")
    return (
      <span
        aria-hidden
        className="grid size-3.5 shrink-0 place-items-center rounded-full bg-[var(--danger)] text-[9px] font-bold leading-none text-white"
      >
        !
      </span>
    );
  if (status === "queued" || status === "waiting" || status === "planned")
    return <Hourglass size={14} aria-hidden />;
  if (status === "starting")
    return <LoaderCircle size={14} className="animate-spin" aria-hidden />;
  if (status === "tool" && tool) return <ToolIcon tool={tool} />;
  return <Hourglass size={14} aria-hidden />;
}

export { Copy };
