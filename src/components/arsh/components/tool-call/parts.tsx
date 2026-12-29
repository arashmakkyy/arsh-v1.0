import { Ban, CircleAlert, LoaderCircle, Shield } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { ToolCallStatus } from "./types";

export const GREEN =
  "light-dark(var(--tone-green), oklch(from var(--tone-green) calc(l + 0.16) c h))";
const RED =
  "light-dark(oklch(from var(--tone-rose) l c 25), oklch(from var(--tone-rose) calc(l + 0.14) c 25))";
const ACCENT_BG =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))";

export function StatusIcon({ status, reduced }: { status: ToolCallStatus; reduced: boolean }) {
  const common = "flex size-4 shrink-0 items-center justify-center";
  let icon: ReactNode;
  if (status === "running") {
    icon = (
      <LoaderCircle
        size={16}
        strokeWidth={1.5}
        aria-hidden
        className={"text-muted " + (reduced ? "" : "animate-spin")}
      />
    );
  } else if (status === "success") {
    icon = (
      <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden>
        <motion.path
          d="M3 8.6 6.4 12 13 4.4"
          stroke={GREEN}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    );
  } else if (status === "error") {
    icon = <CircleAlert size={16} strokeWidth={1.5} aria-hidden style={{ color: RED }} />;
  } else if (status === "approval") {
    icon = (
      <Shield
        size={16}
        strokeWidth={1.5}
        aria-hidden
        style={{ color: "light-dark(var(--accent), oklch(from var(--accent) max(l, 0.72) c h))" }}
      />
    );
  } else {
    icon = <Ban size={16} strokeWidth={1.5} aria-hidden className="text-muted" />;
  }
  return (
    <motion.span
      key={status}
      className={common}
      initial={reduced ? false : { scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={pickTransition(reduced, motionTokens.spring.snappy)}
    >
      {icon}
    </motion.span>
  );
}

export function ActionButton({
  label,
  ariaLabel,
  primary,
  icon,
  onClick,
}: {
  label: string;
  ariaLabel: string;
  primary?: boolean;
  icon?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={
        "relative z-10 flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] px-3.5 text-[12px] leading-[17.4px] font-medium whitespace-nowrap transition-[background-color,filter] focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none " +
        (primary
          ? "hover:brightness-110"
          : "border border-border bg-surface text-foreground hover:bg-surface-muted")
      }
      style={primary ? { background: ACCENT_BG, color: "var(--control-thumb)" } : undefined}
    >
      {icon}
      {label}
    </button>
  );
}

