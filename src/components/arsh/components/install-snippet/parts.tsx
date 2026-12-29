import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Copy, LoaderCircle } from "lucide-react";
import { motionTokens } from "../../lib/motion-tokens";

/** Ghost icon copy button with a check swap and its own Copied announcement. */
export function CopyButton({
  label,
  onCopy,
}: {
  label: string;
  onCopy: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        onCopy();
        setCopied(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1600);
      }}
      className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span className="relative block size-4" aria-hidden="true">
        <motion.span
          animate={{ opacity: copied ? 0 : 1, scale: copied ? 0.7 : 1 }}
          transition={{ duration: 0.15, ease: motionTokens.ease.standard }}
          className="absolute inset-0"
        >
          <Copy size={16} />
        </motion.span>
        <motion.span
          animate={{ opacity: copied ? 1 : 0, scale: copied ? 1 : 0.7 }}
          transition={{ duration: 0.15, ease: motionTokens.ease.standard }}
          className="absolute inset-0"
          style={{ color: "var(--success)" }}
        >
          <Check size={16} />
        </motion.span>
      </span>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}

/**
 * Crossfade stack: every layer shares one grid cell, so the reserved height
 * is the longest layer and nothing moves when the active layer changes.
 * The old layer fades out in 100ms; the new fades in over 160ms, 2px rise.
 */
export function Swap({
  activeKey,
  layers,
  className,
}: {
  activeKey: string;
  layers: { key: string; node: ReactNode }[];
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <div className={`grid ${className ?? ""}`}>
      {layers.map(layer => {
        const active = layer.key === activeKey;
        return (
          <motion.div
            key={layer.key}
            aria-hidden={!active}
            initial={false}
            animate={
              active
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: reduced ? 0 : 2 }
            }
            transition={
              active
                ? { duration: 0.16, ease: motionTokens.ease.standard, delay: reduced ? 0 : 0.05 }
                : { duration: 0.1, ease: motionTokens.ease.standard }
            }
            className="[grid-area:1/1] min-w-0"
            style={{ pointerEvents: active ? undefined : "none" }}
          >
            {layer.node}
          </motion.div>
        );
      })}
    </div>
  );
}

/** Code block shell: muted surface, hairline border, header + body. */
export function CodeShell({
  header,
  children,
}: {
  header: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-[color-mix(in_oklab,var(--surface-muted)_55%,var(--surface))]">
      <div className="flex h-10 items-center gap-2 border-b border-border-subtle ps-3.5 pe-1">
        {header}
      </div>
      {children}
    </div>
  );
}

/** Mono file name in a code block header. */
export function FileName({ children }: { children: ReactNode }) {
  return (
    <span dir="ltr" className="truncate font-mono text-xs leading-5 text-secondary">
      <bdi>{children}</bdi>
    </span>
  );
}

const ACCENT_FILL =
  "border border-accent bg-accent text-control-thumb hover:border-accent-strong hover:bg-accent-strong dark:border-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]";

/** Generate / Regenerate / Try again button; accent until a key exists. */
export function GenerateButton({
  state,
  generating,
  onClick,
}: {
  state: "generate" | "regenerate" | "retry";
  generating: boolean;
  onClick: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={generating}
      className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[13px] px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait ${
        state === "regenerate"
          ? "border border-border bg-surface text-foreground hover:bg-surface-muted"
          : ACCENT_FILL
      }`}
    >
      {generating && (
        <LoaderCircle size={14} aria-hidden="true" className={reduced ? "" : "animate-spin"} />
      )}
      {state === "retry" ? "Try again" : state === "regenerate" ? "Regenerate" : "Generate key"}
    </button>
  );
}
