import { useEffect, useRef, useState } from "react";
import { Check, Copy, LoaderCircle, TriangleAlert, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import type { WebhookDelivery, WebhookTesterLabels } from "./types";

export const ACCENT_TEXT =
  "light-dark(var(--accent), oklch(from var(--accent) calc(l + 0.17) calc(c * 0.94) h))";
export const ACCENT_FILL =
  "light-dark(var(--accent), oklch(from var(--accent) calc(l + 0.05) calc(c + 0.01) h))";

export function formatDuration(ms: number): string {
  if (ms >= 10000) return "10 s";
  if (ms >= 1000) return `${(ms / 1000).toFixed(1).replace(/\.0$/, "")} s`;
  return `${Math.round(ms)} ms`;
}

export function statusKind(delivery: WebhookDelivery): "ok" | "fail" | "timeout" {
  if (delivery.response.status === 0) return "timeout";
  return delivery.response.status < 400 ? "ok" : "fail";
}

export function statusText(delivery: WebhookDelivery, labels: WebhookTesterLabels): string {
  const { status } = delivery.response;
  if (status === 0) return labels.timedOut;
  if (status >= 500) return `${status} ${labels.serverError}`;
  if (status >= 400) return `${status}`;
  return `${status} ${labels.ok}`;
}

const CHIP = {
  ok: "border-[color-mix(in_oklab,var(--tone-green)_30%,transparent)] bg-[color-mix(in_oklab,var(--tone-green)_8%,var(--surface))] text-[oklch(from_var(--tone-green)_calc(l*1.04)_calc(c*1.38)_calc(h-12))]",
  fail: "border-[color-mix(in_oklab,var(--danger)_30%,transparent)] bg-[color-mix(in_oklab,var(--danger)_8%,var(--surface))] text-[oklch(from_var(--danger)_calc(l*1.02)_calc(c*1.17)_h)]",
  timeout:
    "border-[color-mix(in_oklab,var(--tone-amber)_34%,transparent)] bg-[color-mix(in_oklab,var(--tone-amber)_10%,var(--surface))] text-[oklch(from_var(--tone-amber)_calc(l*1.04)_calc(c*1.25)_h)]",
} as const;

export function StatusChip({
  delivery,
  labels,
  sending,
}: {
  delivery: WebhookDelivery;
  labels: WebhookTesterLabels;
  sending?: boolean;
}) {
  const kind = statusKind(delivery);
  const Icon = sending ? LoaderCircle : kind === "ok" ? Check : kind === "fail" ? X : TriangleAlert;
  return (
    <span
      className={`inline-flex h-6 w-[76px] shrink-0 items-center gap-1 rounded-full border ps-[5px] pe-1.5 text-xs leading-4 font-medium whitespace-nowrap ${CHIP[kind]}`}
    >
      <Icon
        aria-hidden="true"
        strokeWidth={1.5}
        className={`size-3.5 shrink-0 ${sending ? "animate-spin" : ""}`}
      />
      <bdi dir="ltr">{kind === "timeout" ? labels.timeout : delivery.response.status}</bdi>
    </span>
  );
}

export function Kbd({ children, label }: { children: string; label?: string }) {
  return (
    <kbd className="inline-flex h-[18px] items-center rounded-[5px] border border-border bg-surface px-[5px] font-sans text-[11px] leading-[11px] font-medium text-secondary shadow-[0_1px_0_color-mix(in_oklab,var(--foreground)_10%,transparent)]">
      <span aria-hidden={label ? "true" : undefined}>{children}</span>
      {label ? <span className="sr-only">{label}</span> : null}
    </kbd>
  );
}

export function IconButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @max-[480px]:size-11"
    >
      {children}
    </button>
  );
}

export function CopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <IconButton
      label={label}
      onClick={() => {
        void navigator.clipboard?.writeText(value).catch(() => undefined);
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1600);
      }}
    >
      {copied ? (
        <Check aria-hidden="true" strokeWidth={1.5} className="size-4" />
      ) : (
        <Copy aria-hidden="true" strokeWidth={1.5} className="size-4" />
      )}
    </IconButton>
  );
}

export type Phase = "idle" | "signing" | "sending" | "done";

export function Timeline({
  phase,
  delivery,
  labels,
}: {
  phase: Phase;
  delivery: WebhookDelivery | undefined;
  labels: WebhookTesterLabels;
}) {
  const reduced = useReducedMotion();
  const nodes = [
    {
      label: labels.signed,
      sub: "HMAC SHA-256",
      state: phase === "idle" ? "todo" : phase === "signing" ? "active" : "done",
    },
    {
      label: labels.sent,
      sub: "POST",
      state:
        phase === "idle" || phase === "signing"
          ? "todo"
          : phase === "sending"
            ? "active"
            : "done",
    },
    {
      label: delivery ? statusText(delivery, labels) : labels.waiting,
      sub: delivery ? formatDuration(delivery.response.durationMs) : "—",
      state: phase === "done" ? "done" : phase === "sending" ? "active" : "todo",
    },
  ] as const;
  return (
    <ol
      aria-label="Request timeline"
      className="grid grid-cols-3 pb-1 @max-[480px]:grid-cols-[104px_1fr_1fr]"
    >
      {nodes.map((node, i) => (
        <li key={node.label + i} className="min-w-0">
          <span className="flex h-4 items-center">
            <span
              className={
                node.state === "done"
                  ? "text-[oklch(from_var(--tone-green)_calc(l*1.04)_calc(c*1.38)_calc(h-12))]"
                  : node.state === "active"
                    ? "text-accent"
                    : "text-muted"
              }
            >
              {node.state === "active" ? (
                <LoaderCircle aria-hidden="true" strokeWidth={1.5} className="size-4 animate-spin" />
              ) : (
                <Check aria-hidden="true" strokeWidth={1.5} className="size-4" />
              )}
            </span>
            {i < 2 ? (
              <span className="relative ms-2 h-px min-w-0 flex-1 bg-border" aria-hidden="true">
                <motion.span
                  className="absolute inset-y-0 start-0 block"
                  style={{ background: ACCENT_FILL }}
                  initial={false}
                  animate={{
                    width:
                      nodes[i + 1]!.state === "done" || node.state === "done" && phase === "done"
                        ? "100%"
                        : node.state === "done"
                          ? "100%"
                          : "0%",
                  }}
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                />
              </span>
            ) : null}
          </span>
          <span className="mt-2 block truncate pe-2 text-xs leading-5 text-foreground">
            <bdi dir="auto">{node.label}</bdi>
          </span>
          <span className="block truncate pe-2 text-xs leading-4 text-muted">
            <bdi dir="ltr">{node.sub}</bdi>
          </span>
        </li>
      ))}
    </ol>
  );
}
