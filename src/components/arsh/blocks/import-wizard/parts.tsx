import { Check, Download, Search, Upload } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

/** Reference muted ink (52%) sits between the foundation secondary/muted. */
export const MUTED = "text-[color-mix(in_oklab,var(--foreground)_57%,var(--surface))]";
export const ACCENT_TEXT = "text-accent dark:text-[color-mix(in_oklab,var(--accent)_62%,white)]";
export const ACCENT_BG =
  "bg-accent border-accent dark:bg-[color-mix(in_oklab,var(--accent)_88%,white)] dark:border-[color-mix(in_oklab,var(--accent)_88%,white)]";
export const STRONG_BORDER = "border-[color-mix(in_oklab,var(--border-strong)_65%,var(--surface))]";

export function RollingNumber({ value, className }: { value: number; className?: string }) {
  const reduced = useReducedMotion();
  const digits = String(Math.max(0, Math.round(value))).split("");
  return (
    <span className={cn("inline-flex items-baseline tabular-nums", className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex">
        {digits.map((digit, i) => (
          <span key={`${digits.length}-${i}`} className="block h-[1.2em] min-w-[0.61em] overflow-hidden text-center leading-[1.2]">
            <motion.span
              className="flex flex-col"
              initial={{ y: 0 }}
              animate={{ y: `-${Number(digit) * 1.2}em` }}
              transition={pickTransition(reduced, motionTokens.spring.smooth)}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n} className="block h-[1.2em] leading-[1.2]">{n}</span>
              ))}
            </motion.span>
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * Reference table glyph (measured from the reference DOM at 14/16/20px):
 * a wide top bar (2–22 at y4), a drawer box (x4–20, y4–10) with a center
 * dash (11–13 at y7), and legs at x2.5/x21.5 dropping from y10 to y20.
 */
export function TableGlyph({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M2 4h20M4 4v6h16V4M2.5 10v10M21.5 10v10" />
      <path d="M11 7h2" />
    </svg>
  );
}

const STEPS = [
  { label: "Upload", Icon: Upload },
  { label: "Map columns", Icon: TableGlyph },
  { label: "Review", Icon: Search },
  { label: "Import", Icon: Download },
];

export function Stepper({ step, onStep }: { step: number; onStep: (step: number) => void }) {
  return (
    <div className="flex items-center justify-between px-5 pt-5 @max-[560px]:px-4 @max-[560px]:pt-4">
      <p className={cn("hidden items-baseline gap-1 text-xs leading-[1.45] font-medium @max-[560px]:flex", MUTED)}>
        Step <RollingNumber value={Math.min(step, 4)} /> of 4
      </p>
      <ol aria-label="Import steps" className="flex w-full items-center @max-[560px]:w-auto">
        {STEPS.map(({ label, Icon }, i) => {
          const n = i + 1;
          const done = n < step;
          const active = n === step;
          return (
            <li key={label} className="contents">
              {n > 1 && (
                <span aria-hidden className="mx-3 h-0.5 min-w-4 flex-1 basis-0 rounded-full bg-border @max-[560px]:mx-1.5 @max-[560px]:w-4 @max-[560px]:flex-none">
                  <motion.span
                    className={cn("block h-full rounded-full", ACCENT_BG)}
                    initial={false}
                    animate={{ width: step >= n ? "100%" : "0%" }}
                    transition={motionTokens.spring.smooth}
                  />
                </span>
              )}
              <button
                type="button"
                disabled={!done}
                onClick={() => onStep(n)}
                aria-current={active ? "step" : undefined}
                aria-label={`${label}, step ${n} of 4${done ? ", done" : ""}`}
                className="flex h-8 shrink-0 items-center gap-2 rounded-full text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-default"
              >
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full border",
                    done && "border-transparent text-success",
                    active && cn(ACCENT_BG, "text-white"),
                    !done && !active && cn(STRONG_BORDER, MUTED),
                  )}
                >
                  {done ? <Check size={14} aria-hidden /> : <Icon size={14} aria-hidden />}
                </span>
                <span
                  className={cn(
                    "@max-[560px]:hidden",
                    done && "text-secondary",
                    active && ACCENT_TEXT,
                    !done && !active && MUTED,
                  )}
                >
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const BUTTON =
  "inline-flex h-8 items-center justify-center gap-2 rounded-[13px] border px-3 text-[13px] font-medium tracking-normal outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 @max-[560px]:flex-1";

export function PrimaryButton(props: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      className={cn(BUTTON, ACCENT_BG, "text-white disabled:opacity-[0.52]", props.className)}
    >
      <span className="flex items-center gap-1 whitespace-nowrap">{props.children}</span>
    </button>
  );
}

export function SecondaryButton(props: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      className={cn(
        BUTTON,
        "border-border-subtle bg-surface text-foreground hover:bg-surface-muted disabled:opacity-50 dark:border-border",
        props.className,
      )}
    >
      <span className="flex items-center gap-1 whitespace-nowrap">{props.children}</span>
    </button>
  );
}

export function Heading({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className="grid gap-1">
      <h2 className="flex items-center gap-2 text-[15px] leading-[1.1] font-medium">{title}</h2>
      {children && (
        <p className="flex flex-wrap items-baseline gap-x-1 text-[13px] text-secondary" aria-live="polite">
          {children}
        </p>
      )}
    </div>
  );
}

export function Footer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-wrap gap-2 pt-2", className)}>{children}</div>;
}
