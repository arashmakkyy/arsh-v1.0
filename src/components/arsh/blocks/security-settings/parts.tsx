import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "./cn";
import { QR_ROWS } from "./data";

export const btnBase =
  "inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-[12px] border px-3 text-[13px] font-medium leading-[18.2px] tracking-[-0.01em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:pointer-events-none disabled:opacity-50";
export const btnPrimary = "border-foreground bg-foreground text-background hover:opacity-90";
export const btnOutline = "border-border bg-surface text-foreground hover:bg-surface-muted";
export const btnGhost = "border-transparent text-secondary hover:bg-surface-muted hover:text-foreground focus:bg-surface-muted focus:text-foreground";

export function SectionHead({ icon, title, count, desc, children }: {
  icon: ReactNode; title: string; count?: number; desc: ReactNode; children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-3">
      <div className="min-w-[220px] flex-1">
        <h3 className="flex h-[19.3px] items-center gap-2 font-[family-name:var(--font-display)] text-[13px] font-medium leading-[14.3px] tracking-[-0.03em] text-foreground">
          <span className="shrink-0 text-foreground [&>svg]:size-4" aria-hidden>{icon}</span>
          <span>{title}</span>
          {count !== undefined && <span className="font-normal text-muted">{count}</span>}
        </h3>
        <p className="mt-1 text-[12px] leading-[16.8px] tracking-[-0.01em] text-secondary">{desc}</p>
      </div>
      {children}
    </div>
  );
}

export function CopyButton({ text, label, onCopied, className }: {
  text: string; label: string; onCopied?: () => void; className?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
      onCopied?.();
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };
  return (
    <button type="button" aria-label={label} onClick={copy} className={cn(btnBase, btnOutline, className)}>
      {state === "copied" ? <Check className="size-4" strokeWidth={1.75} aria-hidden /> : <Copy className="size-4" strokeWidth={1.75} aria-hidden />}
      <span className="relative">
        <span className={state === "idle" ? undefined : "invisible"}>{label}</span>
        <span aria-hidden className={cn("absolute inset-0", state === "copied" ? undefined : "invisible")}>Copied</span>
        <span aria-hidden className={cn("absolute inset-0", state === "failed" ? undefined : "invisible")}>Failed</span>
      </span>
    </button>
  );
}

function QrEye({ className }: { className: string }) {
  return (
    <span aria-hidden className={cn("absolute size-[42px] rounded-[10px] border-[6px] border-[color:color-mix(in_oklab,var(--neutral-11)_88%,var(--neutral-0))]", className)}>
      <span className="absolute inset-0 m-auto size-[18px] rounded-[3px] bg-[color:color-mix(in_oklab,var(--neutral-11)_88%,var(--neutral-0))]" />
    </span>
  );
}

export function QrCode() {
  return (
    <div role="img" aria-label="QR code for authenticator setup"
      className="relative size-[176px] shrink-0 rounded-[12px] border border-border bg-[var(--neutral-0)] p-3">
      <div className="relative size-[150px]" dir="ltr">
        {QR_ROWS.map((row, r) =>
          [...row].map((cell, c) =>
            cell === "#" ? (
              <span key={`${r}-${c}`} aria-hidden
                className="absolute size-[6px] rounded-[1px] bg-[color:color-mix(in_oklab,var(--neutral-11)_88%,var(--neutral-0))]"
                style={{ insetInlineStart: c * 6, top: r * 6 }} />
            ) : null,
          ),
        )}
        <QrEye className="start-0 top-0" />
        <QrEye className="end-0 top-0" />
        <QrEye className="bottom-0 start-0" />
      </div>
    </div>
  );
}

export type BtnProps = ButtonHTMLAttributes<HTMLButtonElement>;
