import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  CircleAlert,
  CircleDashed,
  Copy,
  LoaderCircle,
  Loader,
} from "lucide-react";
import { CloudflareLogo } from "./brand-icons";
import { cn } from "./cn";
import type { DomainVerifyLabels, RecordStatus } from "./types";

export const ACCENT_BG =
  "bg-[light-dark(var(--accent),oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h))]";

export function Swap({
  swapKey,
  className,
  children,
}: {
  swapKey: string;
  className?: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <span className={cn("relative block min-w-0", className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={swapKey}
          className="block min-w-0 truncate"
          initial={reduce ? false : { opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}
          transition={{ duration: reduce ? 0 : 0.16, ease: "easeOut" }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function CircleLock() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="12" cy="12" r="10" />
      <rect x="8.5" y="11" width="7" height="5.5" rx="1" />
      <path d="M10 11V9.5a2 2 0 0 1 4 0V11" />
      <circle cx="12" cy="13.75" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ProviderMark() {
  return (
    <span
      dir="ltr"
      aria-hidden="true"
      className="relative inline-block h-3.5 w-3.5 shrink-0 overflow-hidden"
    >
      <CloudflareLogo
        size={14}
        className="absolute start-0 top-1/2 h-[14px] w-[43.5px] max-w-none -translate-y-1/2 [&_svg]:h-full"
      />
    </span>
  );
}

const STATUS_META: Record<
  RecordStatus,
  { label: (l: DomainVerifyLabels) => string; className: string }
> = {
  unchecked: { label: (l) => l.notChecked, className: "text-secondary" },
  checking: {
    label: (l) => l.checking,
    className:
      "text-[light-dark(var(--accent),oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h))]",
  },
  valid: { label: (l) => l.valid, className: "text-[var(--success)]" },
  missing: { label: (l) => l.notFound, className: "text-[var(--warning)]" },
  invalid: {
    label: (l) => l.misconfigured,
    className: "text-[oklch(from_var(--danger)_l_c_25)]",
  },
};

export function StatusLabel({
  status,
  labels,
}: {
  status: RecordStatus;
  labels: DomainVerifyLabels;
}) {
  const reduce = useReducedMotion();
  const meta = STATUS_META[status];
  const icon =
    status === "valid" ? (
      <Check size={14} strokeWidth={1.5} aria-hidden="true" />
    ) : status === "invalid" || status === "missing" ? (
      <CircleAlert size={14} strokeWidth={1.5} aria-hidden="true" />
    ) : status === "checking" ? (
      <Loader
        size={14}
        strokeWidth={1.5}
        aria-hidden="true"
        className={reduce ? undefined : "animate-spin [animation-duration:1.2s]"}
      />
    ) : (
      <CircleDashed size={14} strokeWidth={1.5} aria-hidden="true" />
    );
  return (
    <span
      className={cn(
        "inline-flex h-[18px] items-center gap-1.5 text-xs leading-4 whitespace-nowrap",
        meta.className,
      )}
    >
      {icon}
      <span>{meta.label(labels)}</span>
    </span>
  );
}

export function CopyValueButton({
  type,
  value,
  labels,
  onCopied,
}: {
  type: string;
  value: string;
  labels: DomainVerifyLabels;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      aria-label={labels.copyValue(type)}
      title={labels.copyValue(type)}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          const area = document.createElement("textarea");
          area.value = value;
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          area.remove();
        }
        setCopied(true);
        onCopied?.();
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1600);
      }}
      className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-[13px] text-secondary transition-colors outline-none hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      {copied ? (
        <Check size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--success)]" />
      ) : (
        <Copy size={16} strokeWidth={1.5} aria-hidden="true" />
      )}
      <span className="sr-only" role="status">
        {copied ? labels.copied : ""}
      </span>
    </button>
  );
}

export function PrimaryButton({
  busy,
  busyLabel,
  disabled,
  onClick,
  children,
}: {
  busy?: boolean;
  busyLabel: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <button
      type="button"
      disabled={disabled || busy}
      aria-label={busy ? busyLabel : undefined}
      onClick={onClick}
      className={cn(
        "flex h-8 min-w-[116px] cursor-pointer items-center justify-center rounded-[13px] border border-transparent px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-[var(--control-thumb)] transition-[filter,opacity] outline-none hover:brightness-105 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 disabled:cursor-default",
        ACCENT_BG,
        "@max-[543px]:w-full",
      )}
    >
      {busy ? (
        <LoaderCircle
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
          className={reduce ? undefined : "animate-spin [animation-duration:1.2s]"}
        />
      ) : (
        children
      )}
    </button>
  );
}
