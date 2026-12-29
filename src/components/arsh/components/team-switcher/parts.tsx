"use client";

import { LoaderCircle } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { planLine } from "./types";
import type { TeamSwitcherLabels, Workspace } from "./types";

/** Accent surface that lightens in dark mode so white labels stay legible. */
export const ACCENT_BG =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))";
/** Accent text that lightens further in dark mode. */
export const ACCENT_TEXT =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.18), 0.72)) c h))";
export const HIGHLIGHT_BG =
  "color-mix(in oklab, var(--accent) 8%, var(--surface))";

export function WorkspaceTile({
  workspace,
  size = 28,
}: {
  workspace: Workspace;
  size?: number;
}) {
  const letter = workspace.name.trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center overflow-hidden font-medium select-none"
      style={{
        width: size,
        height: size,
        fontSize: size,
        borderRadius: Math.max(6, size * 0.28),
        background: workspace.tile?.background ?? "var(--foreground)",
        color: workspace.tile?.color ?? "var(--background)",
        boxShadow:
          "inset 0 0 0 1px color-mix(in oklab, var(--foreground) 8%, transparent)",
      }}
    >
      {workspace.logo ?? (
        <span style={{ fontSize: size * 0.46, lineHeight: 1 }}>{letter}</span>
      )}
    </span>
  );
}

export function NamePlan({
  workspace,
  labels,
  nameColor,
  subline,
}: {
  workspace: Workspace;
  labels: TeamSwitcherLabels;
  nameColor?: string;
  subline?: ReactNode;
}) {
  const detail = planLine(workspace, labels);
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span
        className="truncate text-[13px] leading-5 font-medium text-foreground"
        style={nameColor ? { color: nameColor } : undefined}
      >
        <bdi dir="auto">{workspace.name}</bdi>
      </span>
      {subline ??
        (detail ? (
          <span className="truncate text-xs leading-4 text-muted">
            <bdi dir="ltr">{detail}</bdi>
          </span>
        ) : null)}
    </span>
  );
}

export function ShortcutKeys({ index, mac }: { index: number; mac: boolean }) {
  const cap =
    "flex h-[18px] min-w-[18px] font-sans items-center justify-center rounded-lg border border-border bg-surface px-1 text-[11px] leading-[11px] font-medium text-secondary shadow-[0_1px_0_var(--border)]";
  return (
    <span className="flex shrink-0 items-center gap-0.5" aria-hidden="true">
      <kbd className={cap}>
        {mac ? "⌘" : "Ctrl"}
        <span className="sr-only">{mac ? "Command" : "Control"}</span>
      </kbd>
      <kbd className={cap}>{index + 1}</kbd>
    </span>
  );
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <LoaderCircle
      className={`${className} shrink-0 animate-spin text-muted`}
      strokeWidth={1.5}
      aria-hidden
    />
  );
}

/** Shimmering "Switching workspace" subline. */
export function SwitchingLine({ text }: { text: string }) {
  return (
    <motion.span
      className="truncate bg-clip-text text-xs leading-4 text-transparent"
      style={{
        backgroundImage:
          "linear-gradient(90deg, var(--text-muted) 35%, var(--foreground) 50%, var(--text-muted) 65%)",
        backgroundSize: "200% 100%",
      }}
      animate={{ backgroundPosition: ["120% 0", "-80% 0"] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
    >
      <bdi dir="auto">{text}</bdi>
    </motion.span>
  );
}

export const primaryButtonClass =
  "flex h-8 shrink-0 items-center justify-center gap-2 rounded-[13px] border border-transparent px-3 text-[13px] leading-[18.85px] font-medium outline-none transition-opacity focus-visible:shadow-[var(--focus-ring)] disabled:cursor-default disabled:opacity-70";
export const ghostButtonClass =
  "flex h-8 shrink-0 items-center justify-center gap-2 rounded-[13px] border border-transparent px-3 text-[13px] leading-[18.85px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:shadow-[var(--focus-ring)] disabled:cursor-default disabled:opacity-60";
export const fieldClass =
  "h-[38px] w-full rounded-[14px] border border-border bg-surface px-3 text-[13px] leading-[18.85px] text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent";
