import type { ButtonHTMLAttributes, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

/** Bidi-isolate an English sentence/count so RTL never reorders it. */
export function Bidi({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span dir="ltr" className={cn("inline-block [unicode-bidi:isolate]", className)}>
      {children}
    </span>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" };

export function Btn({ variant = "outline", className, type = "button", ...rest }: BtnProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] px-3.5 text-[13px] font-medium whitespace-nowrap transition-[background-color,color,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent/50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary" &&
          "bg-accent text-accent-foreground hover:bg-accent-strong dark:bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)] dark:text-[var(--control-thumb)]",
        variant === "outline" &&
          "border border-border bg-surface text-foreground hover:bg-surface-muted",
        variant === "ghost" && "bg-transparent text-secondary hover:bg-surface-muted hover:text-foreground",
        className,
      )}
      {...rest}
    />
  );
}

/** Rolling digit columns (animated counter); settled value is exact. */
export function Rolling({ value, className }: { value: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span dir="ltr" aria-label={value} className={cn("inline-flex [unicode-bidi:isolate]", className)}>
      {value.split("").map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} aria-hidden className="relative inline-block h-[1.2em] w-[0.58em] overflow-hidden">
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col items-center"
              initial={false}
              animate={{ y: `-${Number(ch) * 1.2}em` }}
              transition={pickTransition(reduced, { ...motionTokens.spring.smooth, delay: i * 0.02 })}
            >
              {"0123456789".split("").map((d) => (
                <span key={d} className="h-[1.2em] leading-[1.2em]">
                  {d}
                </span>
              ))}
            </motion.span>
          </span>
        ) : (
          <span key={i} aria-hidden className={ch === " " ? "w-[0.3em]" : undefined}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ),
      )}
    </span>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-[13px] leading-[1.1] font-medium tracking-[-0.03em] text-foreground">{children}</h2>;
}

export function Avatar() {
  return (
    <span
      aria-hidden
      className="relative inline-block size-[22px] shrink-0 overflow-hidden rounded-full border border-border"
      style={{
        background:
          "radial-gradient(circle at 32% 28%, color-mix(in oklab, var(--surface) 88%, var(--accent)) 0 18%, transparent 42%), linear-gradient(140deg, color-mix(in oklab, var(--accent) 45%, var(--surface)), var(--accent) 58%, color-mix(in oklab, var(--accent) 55%, var(--foreground)))",
      }}
    >
      <span className="absolute inset-x-[3px] bottom-[-5px] h-[13px] rounded-full bg-surface/85" />
      <span className="absolute top-[4px] start-1/2 size-[8px] -translate-x-1/2 rounded-full bg-surface/90 rtl:translate-x-1/2" />
    </span>
  );
}
