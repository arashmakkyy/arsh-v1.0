import {
  FileDiff,
  FilePen,
  FileText,
  Hand,
  ListChecks,
  LoaderCircle,
  Search,
  Sparkles,
  SquareTerminal,
  Check,
} from "lucide-react";
import { GitHubLogo, NpmLogo, TypeScriptLogo } from "./brand-icons";
import { cn } from "./cn";
import type { StepMark } from "./types";

export function StepMarkIcon({ mark }: { mark: StepMark }) {
  const cls = "size-4 shrink-0";
  switch (mark) {
    case "think":
      return <Sparkles className={cn(cls, "text-muted")} aria-hidden />;
    case "read":
      return <FileText className={cn(cls, "text-[var(--tone-sky)]")} aria-hidden />;
    case "search":
      return <Search className={cn(cls, "text-muted")} aria-hidden />;
    case "edit":
      return <FilePen className={cn(cls, "text-muted")} aria-hidden />;
    case "terminal":
      return <SquareTerminal className={cn(cls, "text-muted")} aria-hidden />;
    case "review":
      return <FileDiff className={cn(cls, "text-[var(--tone-amber)]")} aria-hidden />;
    case "npm":
      return <NpmLogo size={16} className="shrink-0 rounded-[3px]" />;
    case "github":
      return <GitHubLogo size={16} className="shrink-0" />;
    case "typescript":
      return <TypeScriptLogo size={16} className="shrink-0 rounded-[3px]" />;
  }
}

export function StatusPill({ status, label }: { status: string; label: string }) {
  const tone =
    status === "waiting"
      ? "bg-[color-mix(in_oklab,var(--tone-amber)_14%,transparent)] text-[var(--tone-amber)]"
      : status === "done"
        ? "bg-[color-mix(in_oklab,var(--tone-green)_12%,transparent)] text-[var(--tone-green)]"
        : status === "stopped"
          ? "bg-surface-muted text-muted"
          : "bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] text-accent";
  const Icon =
    status === "waiting" ? Hand : status === "done" ? Check : status === "stopped" ? Hand : LoaderCircle;
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs leading-4 font-medium whitespace-nowrap",
        tone,
      )}
    >
      <Icon
        className={cn("size-3.5", status === "working" && "animate-spin [animation-duration:1.6s]")}
        aria-hidden
      />
      <bdi dir="ltr">{label}</bdi>
    </span>
  );
}

export function FoldIcon() {
  return <ListChecks className="size-4 shrink-0 text-muted" aria-hidden />;
}
