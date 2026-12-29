"use client";

import {
  AlertCircle, Check, Clock, FlaskConical, LoaderCircle, Pause, Play, Rocket,
  RotateCcw, Save, TriangleAlert, X,
} from "lucide-react";
import type { TrainingEvent, TrainingMetric, TrainingStatus } from "./types";
import { ACCENT } from "./chart";

export function fmtDuration(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}

export function fmtLr(lr?: number) {
  if (lr == null || lr === 0) return "0";
  const [mantissa, exp] = lr.toExponential(2).split("e");
  return `${mantissa}e${Number(exp)}`;
}

const BADGE: Record<string, { cls: string; icon: typeof Check }> = {
  queued: { cls: "border-border bg-surface-muted text-secondary", icon: Clock },
  running: { cls: "border-transparent text-[var(--tr-accent-text)]", icon: LoaderCircle },
  paused: { cls: "border-border bg-surface-muted text-secondary", icon: Pause },
  completed: { cls: "border-transparent text-[var(--tr-green)]", icon: Check },
  deployed: { cls: "border-transparent text-[var(--tr-green)]", icon: Rocket },
  failed: { cls: "border-transparent text-[var(--tr-rose)]", icon: AlertCircle },
  cancelled: { cls: "border-border bg-surface-muted text-secondary", icon: X },
};

export function StatusBadge({ status, label, deployed }: {
  status: TrainingStatus; label: string; deployed?: boolean;
}) {
  const key = deployed ? "deployed" : status;
  const { cls, icon: Icon } = BADGE[key]!;
  const tint = key === "running"
    ? "color-mix(in oklab, var(--accent) 8%, var(--surface))"
    : key === "completed" || key === "deployed"
      ? "color-mix(in oklab, var(--tone-green) 9%, var(--surface))"
      : key === "failed"
        ? "color-mix(in oklab, var(--tone-rose) 8%, var(--surface))"
        : undefined;
  const border = key === "running"
    ? "color-mix(in oklab, var(--accent) 22%, var(--surface))"
    : key === "completed" || key === "deployed"
      ? "color-mix(in oklab, var(--tone-green) 24%, var(--surface))"
      : key === "failed"
        ? "color-mix(in oklab, var(--tone-rose) 22%, var(--surface))"
        : undefined;
  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border ps-2 pe-2.5 text-xs leading-4 font-medium ${cls}`}
      style={{ background: tint, borderColor: border }}
    >
      <Icon size={13} aria-hidden className={key === "running" ? "animate-spin motion-reduce:animate-none" : undefined} />
      {label}
    </span>
  );
}

export function Stats({ items }: { items: TrainingMetric[] }) {
  return (
    <dl className="grid grid-cols-4 gap-4 [@container(max-width:439px)]:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="truncate text-xs leading-[18px] font-medium text-muted">{item.label}</dt>
          <dd className="truncate text-[13px] leading-5 font-medium tabular-nums">
            <bdi dir="ltr">{item.value}</bdi>
            {item.hint && (
              <span className="ms-1.5 font-normal text-muted"><bdi dir="auto">{item.hint}</bdi></span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const EVENT_ICON: Record<TrainingEvent["kind"], typeof Check> = {
  start: Play, checkpoint: Save, eval: FlaskConical, epoch: RotateCcw,
  info: Clock, warning: TriangleAlert, error: AlertCircle, done: Check,
};

export function Events({ events, emptyLabel }: { events: TrainingEvent[]; emptyLabel: string }) {
  const shown = events.slice(-3).reverse();
  return (
    <section className="-mx-5 border-t border-border-subtle px-5 py-1.5 [@container(max-width:439px)]:-mx-4 [@container(max-width:439px)]:px-4"
      style={{ minHeight: 109 }}>
      {shown.length === 0 ? (
        <p className="flex h-8 items-center text-[13px] text-muted">{emptyLabel}</p>
      ) : (
        <ol>
          {shown.map((event) => {
            const Icon = EVENT_ICON[event.kind];
            const color = event.kind === "done" ? "text-[var(--tr-green)]"
              : event.kind === "error" ? "text-[var(--tr-rose)]" : "text-muted";
            return (
              <li key={event.id} className="flex h-8 items-center gap-2 text-[13px] leading-5">
                <Icon size={14} aria-hidden className={`shrink-0 ${color}`} />
                <span className="min-w-0 flex-1 truncate"><bdi dir="auto">{event.label}</bdi></span>
                {event.step != null && (
                  <span className="shrink-0 text-xs text-muted tabular-nums [@container(max-width:439px)]:hidden">
                    <bdi dir="ltr">Step {event.step.toLocaleString("en-US")}</bdi>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

export function ActionButton({ children, onClick, primary, danger, loading, ariaLabel }: {
  children: React.ReactNode;
  onClick?: () => void;
  primary?: boolean;
  danger?: boolean;
  loading?: boolean;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-[13px] px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
        primary
          ? "text-white hover:opacity-90"
          : danger
            ? "border border-transparent bg-[color-mix(in_oklab,var(--tone-rose)_10%,var(--surface))] text-[var(--tr-rose)]"
            : "border border-border bg-surface hover:bg-surface-muted"
      }`}
      style={primary ? { background: ACCENT } : undefined}
    >
      {children}
    </button>
  );
}
