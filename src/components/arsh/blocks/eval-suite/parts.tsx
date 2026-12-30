import { ArrowDown, ArrowUp, Check, X } from "lucide-react";
import { ClaudeLogo, OpenAILogo } from "./brand-icons";
import { cn } from "./cn";
import { fmtPts, type EvalModel, type EvalOutcome } from "./types";

/** Reference-matched status hues derived from foundation tone tokens. */
export const GREEN = "oklch(from var(--success) l c 150)";
export const RED = "oklch(from var(--danger) calc(l + 0.01) calc(c + 0.03) 25)";
export const AMBER = "oklch(from var(--warning) calc(l + 0.02) calc(c + 0.03) h)";
export const mix = (color: string, pct: number) =>
  `light-dark(color-mix(in oklab, ${color} ${pct}%, var(--surface)), color-mix(in oklab, ${color} ${pct * 2.2}%, var(--surface)))`;

export function ModelMark({ model, size = 14 }: { model: EvalModel; size?: number }) {
  if (model.mark) return <>{model.mark}</>;
  if (model.brand === "claude") return <ClaudeLogo size={size} />;
  if (model.brand === "openai") return <OpenAILogo size={size} />;
  return null;
}

export function ModelChip({ model, version }: { model: EvalModel; version?: string }) {
  return (
    <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-surface-muted ps-[7px] pe-[9px] text-xs whitespace-nowrap">
      <ModelMark model={model} />
      <bdi dir="ltr" className="text-foreground">
        {model.name}
      </bdi>
      {version ? (
        <bdi dir="ltr" className="text-muted">
          {version}
        </bdi>
      ) : null}
    </span>
  );
}

export type CellState = EvalOutcome | "regression" | "pending" | "running";

const CELL_STYLE: Record<CellState, { bg: string; fg: string }> = {
  pass: { bg: mix(GREEN, 12), fg: GREEN },
  fail: { bg: mix(RED, 12), fg: RED },
  error: { bg: mix(AMBER, 16), fg: AMBER },
  regression: { bg: RED, fg: "var(--surface)" },
  pending: { bg: "var(--surface-muted)", fg: "var(--muted)" },
  running: { bg: "var(--surface-muted)", fg: "var(--muted)" },
};

export function Glyph({ state, size }: { state: CellState; size: number }) {
  if (state === "pass")
    return <Check size={size} strokeWidth={2.6} aria-hidden />;
  if (state === "fail" || state === "regression")
    return <X size={size} strokeWidth={2.6} aria-hidden />;
  if (state === "error")
    return (
      <span aria-hidden className="font-bold" style={{ fontSize: size, lineHeight: 1 }}>
        !
      </span>
    );
  return null;
}

export function Cell({
  state,
  className,
  selected,
}: {
  state: CellState;
  className?: string;
  selected?: boolean;
}) {
  const s = CELL_STYLE[state];
  return (
    <span
      aria-hidden
      className={cn(
        "flex items-center justify-center rounded-[4px] transition-colors duration-240",
        state === "running" && "animate-pulse",
        className,
      )}
      style={{
        backgroundColor: s.bg,
        color: s.fg,
        boxShadow: selected
          ? "0 0 0 1px var(--surface), 0 0 0 2px var(--foreground)"
          : undefined,
      }}
    >
      <Glyph state={state} size={9} />
    </span>
  );
}

export function Mini({ state }: { state: CellState }) {
  const s = CELL_STYLE[state];
  return (
    <span
      aria-hidden
      className="flex size-[14px] shrink-0 items-center justify-center rounded-[4px]"
      style={{ backgroundColor: s.bg, color: s.fg }}
    >
      <Glyph state={state} size={8} />
    </span>
  );
}

export function Delta({
  value,
  suffix,
  className,
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const up = value >= 0;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span
      className={cn("inline-flex items-center gap-0.5 font-medium tabular-nums", className)}
      style={{ color: up ? GREEN : RED }}
    >
      <Icon size={13} strokeWidth={1.8} aria-hidden className="rtl:-scale-x-100" />
      <bdi dir="ltr">
        {fmtPts(value)}
        {suffix ? ` ${suffix}` : ""}
      </bdi>
    </span>
  );
}

export function Bar({
  pct,
  ghostPct,
  tone,
  className,
}: {
  pct: number;
  ghostPct?: number;
  tone: "accent" | "up" | "down";
  className?: string;
}) {
  const color = tone === "accent" ? "var(--accent)" : tone === "up" ? GREEN : RED;
  return (
    <span className={cn("relative block h-[6px] rounded-full bg-surface-muted", className)}>
      <span
        className="absolute inset-y-0 start-0 rounded-full transition-[width] duration-500 ease-out"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%`, backgroundColor: color }}
      />
      {ghostPct !== undefined ? (
        <span
          aria-hidden
          className="absolute -top-[3px] h-[12px] w-[2px] rounded-[1px]"
          style={{
            insetInlineStart: `calc(${Math.min(100, Math.max(0, ghostPct))}% - 1px)`,
            backgroundColor: "color-mix(in oklab, var(--foreground) 55%, transparent)",
          }}
        />
      ) : null}
    </span>
  );
}

export function GhostKey() {
  return (
    <span
      aria-hidden
      className="inline-block h-[12px] w-[2px] shrink-0 rounded-[1px] align-[-2px]"
      style={{ backgroundColor: "color-mix(in oklab, var(--foreground) 55%, transparent)" }}
    />
  );
}
