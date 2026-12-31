import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Check, CircleAlert, KeyRound, LoaderCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { McpPermission, McpStatus } from "./types";

const STATUS: Record<
  McpStatus, { label: string; tone: string; darkInk: string; Icon: typeof Check }
> = {
  connected: {
    label: "Connected", tone: "var(--tone-green)", Icon: Check,
    darkInk: "oklch(from var(--tone-green) calc(l + 0.01) calc(c + 0.055) calc(h - 17))",
  },
  "needs-auth": {
    label: "Needs sign in", tone: "var(--tone-amber)", Icon: KeyRound,
    darkInk: "oklch(from var(--tone-amber) calc(l + 0.045) calc(c + 0.04) calc(h - 2))",
  },
  error: {
    label: "Error", tone: "var(--tone-rose)", Icon: CircleAlert,
    darkInk: "oklch(from var(--tone-rose) calc(l + 0.03) calc(c + 0.03) calc(h - 4))",
  },
  connecting: {
    label: "Connecting", tone: "var(--text-muted)", Icon: LoaderCircle,
    darkInk: "var(--text-muted)",
  },
};

export function StatusPill({ status }: { status: McpStatus }) {
  const { label, tone, darkInk, Icon } = STATUS[status];
  return (
    <span
      className="inline-flex h-[22px] shrink-0 items-center gap-[5px] rounded-full border px-2 text-[12px] leading-4 font-medium whitespace-nowrap [--pill-ink:var(--pill-light)] @max-[520px]:px-1 dark:[--pill-ink:var(--pill-dark)]"
      style={{
        ["--pill-light" as string]: `color-mix(in oklab, ${tone} 88%, var(--foreground))`,
        ["--pill-dark" as string]: darkInk,
        color: "var(--pill-ink)",
        backgroundColor: `color-mix(in oklab, ${tone} 9%, var(--surface))`,
        borderColor: `color-mix(in oklab, ${tone} 22%, var(--surface))`,
      }}
    >
      <Icon
        size={12} strokeWidth={1.8} aria-hidden="true"
        className={status === "connecting" ? "animate-spin" : undefined}
      />
      {label}
    </span>
  );
}

export function ToolSwitch({
  checked, label, onChange, disabled,
}: {
  checked: boolean; label: string; disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <button
      type="button" role="switch" aria-checked={checked} aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="grid h-10 w-[42px] shrink-0 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default"
    >
      <span
        className={cn(
          "flex h-6 w-[42px] items-center rounded-full p-[3px] transition-colors duration-200",
          checked ? "bg-[var(--control-on)]" : "bg-[var(--control-track)]",
        )}
      >
        <motion.span
          layout
          transition={pickTransition(reduced, motionTokens.spring.snappy)}
          className={cn(
            "size-[18px] rounded-full shadow-[0_0_0_0.5px_oklch(0%_0_0/0.07),0_1px_2px_oklch(0%_0_0/0.14)]",
            checked
              ? "ms-auto bg-[var(--control-thumb-on)]"
              : "bg-[var(--control-thumb)]",
          )}
        />
      </span>
    </button>
  );
}

export function PermissionControl({
  value, onChange, label,
}: {
  value: McpPermission; label: string;
  onChange: (next: McpPermission) => void;
}) {
  const reduced = useReducedMotion();
  const options: Array<{ value: McpPermission; text: string }> = [
    { value: "ask", text: "Ask every time" },
    { value: "allow-reads", text: "Always allow reads" },
  ];
  return (
    <div
      role="radiogroup" aria-label={label}
      className="rounded-[14px] border border-border bg-surface-muted p-[3px]"
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
        const forward = (e.key === "ArrowRight") !== rtl;
        onChange(forward ? "allow-reads" : "ask");
      }}
    >
      <div className="flex gap-[2px]">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value} type="button" role="radio" aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(o.value)}
              className={cn(
                "relative h-[30px] cursor-pointer rounded-[10px] px-[11px] text-[12px] leading-[17.4px] font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-accent",
                active ? "text-accent" : "text-muted",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`perm-${label}`}
                  transition={pickTransition(reduced, motionTokens.spring.snappy)}
                  className="absolute inset-0 rounded-[10px] border border-border bg-surface"
                />
              )}
              <span className="relative">{o.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };

export function SecondaryButton({ className, children, ...rest }: BtnProps) {
  return (
    <button
      type="button" {...rest}
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[13px] border border-border bg-surface px-3 text-[13px] leading-[18.85px] font-medium text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default disabled:opacity-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function PrimaryButton({ className, children, ...rest }: BtnProps) {
  return (
    <button
      type="button" {...rest}
      className={cn(
        "inline-flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-accent px-4 text-[13px] leading-[18.85px] font-medium text-accent-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default disabled:opacity-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function GhostButton({ className, children, ...rest }: BtnProps) {
  return (
    <button
      type="button" {...rest}
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[13px] px-2.5 text-[13px] leading-[18.85px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent",
        className,
      )}
    >
      {children}
    </button>
  );
}
