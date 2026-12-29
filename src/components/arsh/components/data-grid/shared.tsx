import { animate, useReducedMotion } from "motion/react";
import { Check, Minus } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export const MENU_CLASS =
  "z-50 min-w-52 rounded-2xl border border-border bg-surface p-1.5 text-[13px] text-foreground shadow-[var(--shadow-floating)] outline-none";
export const MENU_ITEM_CLASS =
  "flex h-8 cursor-default select-none items-center gap-2.5 rounded-[10px] px-2.5 outline-none data-[highlighted]:bg-surface-muted data-[disabled]:pointer-events-none data-[disabled]:opacity-45 [&_svg]:size-3.5 [&_svg]:text-secondary";
export const TOOL_BTN_CLASS =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-[14px] border border-border-subtle bg-surface text-foreground transition-colors hover:bg-surface-muted disabled:pointer-events-none disabled:bg-surface-muted disabled:text-muted [&_svg]:size-4";

export function GridCheckbox({
  state,
  label,
  tabbable,
  onToggle,
}: {
  state: "on" | "off" | "mixed";
  label: string;
  tabbable?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={state === "mixed" ? "mixed" : state === "on"}
      aria-label={label}
      tabIndex={tabbable ? 0 : -1}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      onMouseDown={(e) => e.stopPropagation()}
      className={`flex size-[18px] items-center justify-center rounded-[5px] border transition-colors ${
        state === "off"
          ? "border-border-strong bg-surface text-transparent"
          : "border-accent bg-accent text-accent-foreground"
      }`}
    >
      {state === "mixed" ? <Minus className="size-3" strokeWidth={2.5} /> : <Check className="size-3" strokeWidth={2.5} />}
    </button>
  );
}

/** Rolling numeric text used by totals and the status bar. */
export function RollingNumber({ value, render }: { value: number; render: (n: number) => string }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduced || from.current === value) {
      from.current = value;
      setShown(value);
      return;
    }
    const controls = animate(from.current, value, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setShown(v),
      onComplete: () => {
        from.current = value;
      },
    });
    return () => controls.stop();
  }, [value, reduced]);
  return <>{render(shown)}</>;
}

export function TypeIcon({ type }: { type?: string }): ReactNode {
  const cls = "flex w-4 shrink-0 items-center justify-center text-[11px] font-medium text-secondary";
  if (type === "number" || type === "currency" || type === "percent") return <span className={cls}>#</span>;
  if (type === "select")
    return (
      <span className={cls} aria-hidden>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    );
  if (type === "date")
    return (
      <span className={cls} aria-hidden>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </span>
    );
  return <span className={cls}>Aa</span>;
}
