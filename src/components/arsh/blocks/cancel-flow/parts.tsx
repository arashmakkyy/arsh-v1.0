import { Check } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

export function Bidi({ children }: { children: ReactNode }) {
  return <bdi>{children}</bdi>;
}

type BtnVariant = "primary" | "ghost" | "outline" | "secondary";

export function Btn({
  variant = "ghost",
  className,
  children,
  ...rest
}: {
  variant?: BtnVariant;
  className?: string;
  children: ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        "inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-[14px] border px-4 text-[13px] font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed",
        variant === "primary" &&
          "border-accent bg-accent text-white hover:bg-accent-strong disabled:opacity-50",
        variant === "ghost" && "border-transparent text-secondary hover:bg-surface-muted hover:text-foreground",
        variant === "outline" && "border-border bg-surface text-foreground hover:bg-surface-muted",
        variant === "secondary" &&
          "border-border-strong/60 bg-surface-muted text-foreground hover:bg-border-subtle",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function RollingValue({ value }: { value: string }) {
  const reduce = useReducedMotion();
  return (
    <span dir="ltr" className="inline-flex items-baseline" aria-label={value}>
      {value.split("").map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} aria-hidden className="relative inline-block h-[20px] w-[11px] overflow-hidden">
            <motion.span
              className="absolute start-0 top-0 flex flex-col"
              initial={false}
              animate={{ y: -Number(ch) * 20 }}
              transition={pickTransition(reduce, motionTokens.spring.responsive)}
            >
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d} className="h-[20px] leading-[20px]">
                  {d}
                </span>
              ))}
            </motion.span>
          </span>
        ) : (
          <span key={i} aria-hidden>
            {ch}
          </span>
        ),
      )}
    </span>
  );
}

const TONE: Record<string, string> = {
  neutral: "var(--text-secondary)",
  success: "var(--success)",
  accent: "var(--accent)",
  warning: "var(--warning)",
};

export function Badge({ tone = "neutral", children }: { tone?: string; children: ReactNode }) {
  const c = TONE[tone] ?? TONE.neutral;
  const style: CSSProperties =
    tone === "neutral"
      ? {}
      : {
          color: c,
          backgroundColor: `color-mix(in oklab, ${c} 10%, var(--surface))`,
          borderColor: `color-mix(in oklab, ${c} 28%, var(--surface))`,
        };
  return (
    <span
      style={style}
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center rounded-full border px-2 text-xs leading-4 font-medium whitespace-nowrap",
        tone === "neutral" && "border-border-strong/50 bg-surface-muted text-secondary",
      )}
    >
      <Bidi>{children}</Bidi>
    </span>
  );
}

export function Stepper({
  steps,
  current,
  doneLabel,
  complete = false,
}: {
  steps: string[];
  current: number;
  doneLabel: string;
  complete?: boolean;
}) {
  return (
    <ol className="mt-[19px] grid grid-cols-3 gap-2" aria-label="Progress">
      {steps.map((label, i) => (
        <li key={label} aria-current={!complete && i === current ? "step" : undefined}>
          <span className="relative block h-[2px] overflow-hidden rounded-full bg-border">
            <motion.span
              className="absolute inset-y-0 start-0 rounded-full bg-accent"
              initial={false}
              animate={{ width: complete || i <= current ? "100%" : "0%" }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            />
          </span>
          <span
            className={cn(
              "mt-2 block text-xs leading-[17px]",
              !complete && i === current ? "text-accent" : "text-muted",
            )}
          >
            {label}
            {(complete || i < current) && <span className="sr-only">, {doneLabel}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function StepHeader({ title, body }: { title: string; body: string }) {
  return (
    <header>
      <h2 className="text-[15px] leading-[16.5px] font-medium tracking-[-0.005em] text-foreground">
        <Bidi>{title}</Bidi>
      </h2>
      <p className="mt-1 max-w-[448px] text-[13px] leading-[18.85px] text-secondary">
        <Bidi>{body}</Bidi>
      </p>
    </header>
  );
}

export function Checks({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-[8px] border-t border-border-subtle pt-4">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-[10px] text-[13px] leading-[18.85px] text-foreground">
          <Check size={15} strokeWidth={1.5} aria-hidden className="mt-[2px] shrink-0 text-success" />
          <span>
            <Bidi>{item}</Bidi>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="mt-[18px] rounded-lg border border-border bg-surface-muted/50 p-[18px]">{children}</div>
  );
}

export function OutcomeRows({ rows, note }: { rows: Array<[string, string]>; note?: string }) {
  return (
    <Panel>
      <Check size={16} strokeWidth={1.5} aria-hidden className="text-success" />
      <dl className="mt-[16px] border-t border-border-subtle">
        {rows.map(([k, v]) => (
          <div
            key={k}
            className="flex items-center justify-between gap-4 border-b border-border-subtle py-[11px] text-[13px] leading-[18.85px] font-medium last:border-b-0"
          >
            <dt className="text-secondary">
              <Bidi>{k}</Bidi>
            </dt>
            <dd className="text-foreground">
              <Bidi>{v}</Bidi>
            </dd>
          </div>
        ))}
      </dl>
      {note && <p className="pt-2 text-xs leading-[17px] text-muted">{note}</p>}
    </Panel>
  );
}

export function EmmaAvatar() {
  return (
    <span
      aria-hidden
      className="relative inline-block size-9 shrink-0 overflow-hidden rounded-full border border-border"
      style={{
        background:
          "radial-gradient(circle at 29% 20%, color-mix(in oklab, var(--surface) 86%, var(--tone-sky)) 0 6%, transparent 26%), radial-gradient(circle at 96% 34%, color-mix(in oklab, var(--tone-amber) 30%, var(--surface)) 0 10%, transparent 38%), radial-gradient(circle at 50% 114%, color-mix(in oklab, var(--tone-amber) 38%, var(--surface)) 0 18%, transparent 46%), radial-gradient(circle at 50% 46%, transparent 72%, color-mix(in oklab, var(--accent) 62%, var(--foreground)) 98%), radial-gradient(circle at 38% 30%, color-mix(in oklab, var(--surface) 34%, var(--tone-sky)) 0, color-mix(in oklab, var(--tone-sky) 62%, var(--accent)) 40%, var(--accent) 72%, color-mix(in oklab, var(--accent) 78%, var(--foreground)) 100%)",
      }}
    />
  );
}

export function Footer({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mt-4 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4", className)}>
      {children}
    </div>
  );
}
