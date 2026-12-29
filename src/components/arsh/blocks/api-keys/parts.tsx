import { useEffect, useRef, useState } from "react";
import { Check, Copy, Trash2, TriangleAlert } from "lucide-react";
import type { ApiKeyEnvironment, ApiKeysLabels } from "./types";

export function EnvBadge({ env, labels }: { env: ApiKeyEnvironment; labels: ApiKeysLabels }) {
  const live = env === "live";
  return (
    <span
      className={
        "inline-flex h-[22px] shrink-0 items-center rounded-full border px-2 text-xs leading-4 font-medium " +
        (live
          ? "border-[color-mix(in_oklab,var(--tone-green)_28%,transparent)] bg-[color-mix(in_oklab,var(--tone-green)_9%,var(--surface))] text-tone-green"
          : "border-border bg-surface-muted text-secondary")
      }
    >
      {live ? labels.live : labels.test}
    </span>
  );
}

export function ScopePill({ scope }: { scope: string }) {
  return (
    <span className="inline-flex h-[22px] items-center rounded-full border border-border bg-surface-muted px-2 font-mono text-xs leading-4 text-secondary">
      {scope}
    </span>
  );
}

const ORB_HUES = [255, 232, 278, 214, 246, 292];
export function AvatarOrb({ name }: { name: string }) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  const hue = ORB_HUES[hash % ORB_HUES.length] ?? 255;
  return (
    <span
      aria-hidden="true"
      className="size-6 shrink-0 rounded-full ring-1 ring-border-strong/40"
      style={{
        background: `radial-gradient(circle at 32% 26%, oklch(92% 0.04 ${hue}) 0%, oklch(76% 0.1 ${hue}) 45%, oklch(50% 0.15 ${hue + 36}) 100%)`,
      }}
    />
  );
}

export function IdleMark() {
  return <TriangleAlert aria-hidden="true" className="size-3.5 shrink-0 text-tone-amber" />;
}

const HOLD_MS = 1200;

export function HoldToRevoke({
  labels,
  onConfirm,
}: {
  labels: ApiKeysLabels;
  onConfirm: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [rtl, setRtl] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef(0);
  const doneRef = useRef(false);

  const stop = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (!doneRef.current) setProgress(0);
  };
  const start = () => {
    if (doneRef.current || rafRef.current !== null) return;
    startRef.current = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - startRef.current) / HOLD_MS);
      setProgress(p);
      if (p >= 1) {
        doneRef.current = true;
        rafRef.current = null;
        onConfirm();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => stop(), []);

  const label = (
    <>
      <Trash2 aria-hidden="true" className="size-4" />
      {labels.holdToRevoke}
    </>
  );
  return (
    <button
      type="button"
      ref={(el) => {
        if (el) setRtl(getComputedStyle(el).direction === "rtl");
      }}
      aria-describedby="api-keys-hold-hint"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        start();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") stop();
      }}
      onClick={(e) => e.preventDefault()}
      className="relative h-[38px] shrink-0 cursor-pointer overflow-hidden rounded-[14px] bg-surface px-4 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-foreground shadow-[0_0_0_1px_var(--border)] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span className="relative flex items-center gap-2">{label}</span>
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center gap-2 bg-accent text-white"
        style={{
          clipPath: rtl
            ? `inset(0 0 0 ${100 - progress * 100}%)`
            : `inset(0 ${100 - progress * 100}% 0 0)`,
        }}
      >
        {label}
      </span>
      <span id="api-keys-hold-hint" className="sr-only">
        {labels.holdHint}
      </span>
    </button>
  );
}

export function CopySecretButton({
  secret,
  labels,
  onResult,
}: {
  secret: string;
  labels: ApiKeysLabels;
  onResult: (ok: boolean) => void;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(secret);
    } catch {
      ok = false;
    }
    setState(ok ? "copied" : "failed");
    onResult(ok);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="absolute end-1.5 flex h-[30px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] bg-surface px-2.5 text-[13px] leading-[18.85px] font-medium text-foreground shadow-[0_0_0_1px_var(--border)] transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {state === "copied" ? (
        <Check aria-hidden="true" className="size-3.5 text-tone-green" />
      ) : (
        <Copy aria-hidden="true" className="size-3.5" />
      )}
      {state === "copied" ? labels.copied : state === "failed" ? labels.copyFailed : labels.copy}
    </button>
  );
}
