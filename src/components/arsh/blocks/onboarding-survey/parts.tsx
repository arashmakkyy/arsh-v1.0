import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "./cn";
import type { OnboardingSurveyOption } from "./types";

export function KeyCap({ label, pressed }: { label: string; pressed?: boolean }) {
  return (
    <kbd
      aria-hidden="true"
      className={cn(
        "flex h-[18px] min-w-[18px] items-center justify-center rounded-[8px] border border-[color:color-mix(in_oklab,var(--foreground)_14%,transparent)] bg-surface px-1 text-[11px] leading-none font-medium text-secondary shadow-[0_1px_0_color-mix(in_oklab,var(--foreground)_10%,transparent)] transition-transform duration-150",
        pressed && "translate-y-px shadow-none",
      )}
    >
      <bdi dir="ltr">{label}</bdi>
    </kbd>
  );
}

export function RadioMark() {
  return (
    <motion.span
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="flex size-4 items-center justify-center rounded-full bg-[color:var(--accent)] text-white"
    >
      <span aria-hidden="true" className="size-[5px] rounded-full bg-white" />
    </motion.span>
  );
}

const SPARSE_DOTS = new Set([7, 8, 10, 13]);
export function MatrixGlyph({ state, onAccent }: { state: "done" | "active" | "queued" | "pending" | "error"; onAccent?: boolean }) {
  return (
    <span aria-hidden="true" className="grid size-4 shrink-0 grid-cols-4 place-items-center">
      {Array.from({ length: 16 }, (_, i) => {
        const sparse = SPARSE_DOTS.has(i);
        return (
          <motion.span
            key={i}
            className={cn(
              "size-[2.5px] rounded-full",
              state === "pending" && "bg-foreground",
              state === "error" && "bg-[color:var(--danger,var(--foreground))]",
              state !== "pending" && state !== "error" && (onAccent ? "bg-white" : "bg-[color:var(--accent)]"),
            )}
            animate={
              state === "active" && sparse
                ? { opacity: [0.35, 1, 0.35] }
                : { opacity: state === "done" || state === "active" ? (sparse ? 1 : 0.12) : state === "error" ? 1 : 0.26 }
            }
            transition={state === "active" && sparse ? { duration: 1.1, repeat: Infinity, delay: (i % 4) * 0.14 + Math.floor(i / 4) * 0.07 } : { duration: 0.2 }}
          />
        );
      })}
    </span>
  );
}

export function GhostButton({
  children,
  onClick,
  hidden,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  hidden?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
      className={cn(
        "flex h-8 items-center gap-2 rounded-[13px] border border-transparent px-3 text-[13px] leading-[18.85px] font-medium text-secondary transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)]",
        hidden && "pointer-events-none invisible",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function OptionCard({
  option,
  index,
  selected,
  tabbable,
  pressed,
  onPick,
  refCallback,
}: {
  option: OnboardingSurveyOption;
  index: number;
  selected: boolean;
  tabbable: boolean;
  pressed: boolean;
  onPick: () => void;
  refCallback: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      ref={refCallback}
      type="button"
      role="radio"
      aria-checked={selected}
      aria-keyshortcuts={String(index + 1)}
      tabIndex={tabbable ? 0 : -1}
      onClick={onPick}
      className={cn(
        "relative flex min-h-[86px] flex-col justify-between rounded-[14px] border bg-surface p-4 text-start transition-colors duration-150 focus-visible:border-[color:var(--accent)] focus-visible:outline-none @max-[440px]:min-h-[76px] @max-[440px]:flex-row @max-[440px]:items-center @max-[440px]:justify-start @max-[440px]:gap-3 @max-[440px]:px-4 @max-[440px]:py-3",
        selected
          ? "border-[color:var(--accent)] bg-[color:color-mix(in_oklab,var(--accent)_10%,var(--surface))]"
          : "border-border hover:border-border-strong",
      )}
    >
      <span
        className={cn(
          "flex h-5 items-center @max-[440px]:h-4",
          selected ? "text-[color:var(--accent)] dark:text-[color:color-mix(in_oklab,var(--accent)_72%,white)]" : "text-secondary",
        )}
      >
        {option.icon}
      </span>
      <span className="mt-3 flex min-w-0 flex-col @max-[440px]:mt-0 @max-[440px]:flex-1">
        <span className="truncate text-[13px] leading-5 font-medium tracking-[-0.065px] text-foreground">
          <bdi dir="auto">{option.label}</bdi>
        </span>
        {option.description ? (
          <span className="truncate text-[13px] leading-5 tracking-[-0.065px] text-muted">
            <bdi dir="auto">{option.description}</bdi>
          </span>
        ) : null}
      </span>
      <span className="absolute end-4 top-4 flex size-5 items-center justify-center @max-[440px]:static @max-[440px]:ms-auto">
        {selected ? <RadioMark /> : <KeyCap label={String(index + 1)} pressed={pressed} />}
      </span>
    </button>
  );
}

export function EnterKeyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="opacity-[0.72]">
      <rect x="2.5" y="5" width="19" height="15" rx="4" />
      <path d="M2.5 9.5h19" />
      <path d="M15.5 13.5h-6m0 0 2.5-2.5M9.5 13.5l2.5 2.5" />
    </svg>
  );
}

export function RestartIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.5 12a8.5 8.5 0 1 1-2.5-6" strokeDasharray="2.5 3" />
      <path d="M18.5 2.5v4h-4" />
    </svg>
  );
}
