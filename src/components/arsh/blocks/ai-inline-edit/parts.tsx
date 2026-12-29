import { Briefcase, Check, CornerDownLeft, Redo2, Scissors, Smile, Sparkles, Undo2, WandSparkles, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./cn";
import type { AiInlineEditLabels, QuickAction } from "./types";

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-[18px] items-center rounded-[5px] border border-border-subtle bg-surface px-1 font-sans text-[11px] leading-none text-secondary">
      {children}
    </kbd>
  );
}

export function AuthorOrb({ name, photo }: { name: string; photo?: string }) {
  if (photo) {
    return <img src={photo} alt="" className="size-8 shrink-0 rounded-full object-cover ring-1 ring-border-subtle" />;
  }
  return (
    <span
      aria-hidden
      title={name}
      className="relative size-8 shrink-0 overflow-hidden rounded-full ring-1 ring-border-subtle"
      style={{
        background: [
          "radial-gradient(circle at 30% 24%, oklch(0.93 0.04 160) 0%, transparent 48%)",
          "radial-gradient(circle at 76% 84%, oklch(0.62 0.13 190) 0%, transparent 58%)",
          "radial-gradient(circle at 52% 44%, oklch(0.84 0.09 42) 0%, oklch(0.68 0.12 18) 80%)",
        ].join(", "),
      }}
    >
      <span className="absolute inset-x-[16%] top-[6%] h-[36%] rounded-full bg-white/60 blur-[2px]" />
    </span>
  );
}

export function Header({
  author,
  saving,
  labels,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: {
  author: { name: string; photo?: string };
  saving: boolean;
  labels: AiInlineEditLabels;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}) {
  const btn =
    "inline-flex size-[34px] cursor-pointer items-center justify-center rounded-[11px] text-secondary outline-none transition hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent";
  return (
    <header className="flex h-[60px] shrink-0 items-center gap-3 border-b border-border-subtle px-4">
      <AuthorOrb name={author.name} photo={author.photo} />
      <div className="min-w-0 leading-tight">
        <p className="truncate text-[13px] leading-[17px] text-foreground">
          <bdi dir="ltr">{author.name}</bdi>
        </p>
        <p className="text-[12px] leading-4 text-muted" role="status">
          {saving ? labels.saving : labels.saved}
        </p>
      </div>
      <div className="ms-auto flex items-center gap-0.5">
        <button type="button" aria-label={labels.undo} disabled={!canUndo} onClick={onUndo} className={btn}>
          <Undo2 size={16} aria-hidden />
        </button>
        <button type="button" aria-label={labels.redo} disabled={!canRedo} onClick={onRedo} className={btn}>
          <Redo2 size={16} aria-hidden />
        </button>
      </div>
    </header>
  );
}

export function Footer({
  labels,
  mode,
  words,
}: {
  labels: AiInlineEditLabels;
  mode: "idle" | "review" | "ghost";
  words: number;
}) {
  return (
    <footer className="flex h-[41px] shrink-0 items-center gap-1.5 border-t border-border-subtle px-4 text-[12px] leading-4 text-muted">
      {mode === "review" ? (
        <span className="flex items-center gap-1.5">
          {labels.hintReview} <Kbd>↵</Kbd> accept, <Kbd>⌫</Kbd> reject
        </span>
      ) : mode === "ghost" ? (
        <span className="flex items-center gap-1.5">
          <Kbd>Tab</Kbd> {labels.hintGhost} <Kbd>esc</Kbd> to dismiss
        </span>
      ) : (
        <span className="flex items-center gap-1.5">
          {labels.hintIdle} <Kbd>Ctrl K</Kbd>
        </span>
      )}
      <span className="ms-auto tabular-nums">
        <bdi dir="ltr">
          {words} {labels.words}
        </bdi>
      </span>
    </footer>
  );
}

const ACTION_ICONS: Record<string, ReactNode> = {
  shorten: <Scissors size={14} aria-hidden />,
  clearer: <WandSparkles size={14} aria-hidden />,
  friendlier: <Smile size={14} aria-hidden />,
  formal: <Briefcase size={14} aria-hidden />,
};

export function actionIcon(action: QuickAction): ReactNode {
  return ACTION_ICONS[action.id] ?? <Sparkles size={14} aria-hidden />;
}

export function Bubble({
  labels,
  actions,
  onAsk,
  onAction,
}: {
  labels: AiInlineEditLabels;
  actions: QuickAction[];
  onAsk: () => void;
  onAction: (action: QuickAction) => void;
}) {
  return (
    <div
      role="toolbar"
      aria-label={labels.toolbarLabel}
      className="flex h-8 items-center gap-0.5 rounded-full border border-border-subtle bg-surface p-[3px] shadow-[var(--shadow-raised)]"
    >
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={onAsk}
        className="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full ps-2 pe-2.5 text-[12px] font-medium text-foreground outline-none transition hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <Sparkles size={13} aria-hidden className="text-accent" />
        {labels.askAi}
      </button>
      <span aria-hidden className="mx-0.5 h-4 w-px bg-border-subtle" />
      {actions.slice(0, 4).map((action) => (
        <button
          key={action.id}
          type="button"
          aria-label={action.label}
          title={action.label}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onAction(action)}
          className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-secondary outline-none transition hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          {actionIcon(action)}
        </button>
      ))}
    </div>
  );
}

export function BarButton({
  children,
  onClick,
  primary,
}: {
  children: ReactNode;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[13px] px-3 text-[13px] font-medium whitespace-nowrap outline-none transition focus-visible:ring-2 focus-visible:ring-accent/50",
        primary
          ? "bg-accent text-control-thumb hover:bg-accent-strong dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
          : "text-secondary hover:bg-surface-muted hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function CheckIcon() {
  return <Check size={14} aria-hidden className="text-[var(--tone-green)]" />;
}
export function XIcon() {
  return <X size={14} aria-hidden />;
}
export function EnterIcon() {
  return <CornerDownLeft size={13} aria-hidden className="text-muted" />;
}
