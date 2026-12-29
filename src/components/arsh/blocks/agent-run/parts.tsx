import { motion, useReducedMotion } from "motion/react";
import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

export const formatClock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export const formatStepTime = (ms?: number) =>
  ms == null ? "" : `${(ms / 1000).toFixed(1)}s`;

export function Shimmer({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  if (reduced) return <span>{children}</span>;
  return (
    <span className="relative inline-block">
      <span className="text-muted">{children}</span>
      <motion.span
        aria-hidden
        className="absolute inset-0 bg-clip-text text-transparent [background-image:linear-gradient(100deg,transparent_20%,var(--foreground)_50%,transparent_80%)] [background-size:200%_100%]"
        initial={{ backgroundPosition: "120% 0" }}
        animate={{ backgroundPosition: "-80% 0" }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function DrawnCheck() {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 shrink-0 text-[var(--tone-green)]" aria-hidden>
      <motion.path
        d="M3 8.5 6.5 12 13 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={pickTransition(reduced, { duration: 0.35, ease: motionTokens.ease.enter })}
      />
    </svg>
  );
}

export function DiffStat({
  additions,
  deletions,
  labels,
  blocks = false,
}: {
  additions: number;
  deletions: number;
  labels: { added: string; removed: string };
  blocks?: boolean;
}) {
  const total = additions + deletions;
  const green = total ? Math.round((additions / total) * 5) : 0;
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs tabular-nums" dir="ltr">
      {additions > 0 && (
        <span className="text-[var(--tone-green)]">
          <span className="sr-only">{additions} {labels.added.toLowerCase()} </span>+{additions}
        </span>
      )}
      {deletions > 0 && (
        <span className="text-[var(--tone-rose)]">
          <span className="sr-only">, {deletions} {labels.removed.toLowerCase()} </span>−{deletions}
        </span>
      )}
      {blocks && total > 0 && (
        <span aria-hidden className="ms-1 hidden gap-[3px] min-[520px]:inline-flex">
          {Array.from({ length: 5 }, (_, i) => (
            <span
              key={i}
              className={cn(
                "h-[9px] w-[9px] rounded-[2px]",
                i < green ? "bg-[var(--tone-green)]" : "bg-[var(--tone-rose)]",
              )}
            />
          ))}
        </span>
      )}
    </span>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> };

export function PrimaryButton({ className, ...props }: BtnProps) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-[13px] px-3.5 text-[13px] leading-5 font-medium text-white outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-50",
        "bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]",
        className,
      )}
    />
  );
}

export function GhostButton({ className, ...props }: BtnProps) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-[13px] border border-border bg-surface px-3.5 text-[13px] leading-5 font-medium text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-50",
        className,
      )}
    />
  );
}
