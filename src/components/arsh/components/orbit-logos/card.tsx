import { motion } from "motion/react";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, LoaderCircle, X } from "lucide-react";
import type { ConnectState, OrbitLogo } from "./types";
import { LogoMark } from "./parts";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

interface CardProps {
  logo: OrbitLogo;
  connected: boolean;
  connectState: ConnectState;
  direction: number;
  reduced: boolean;
  onConnect: () => void;
  onClose: () => void;
  onStep: (delta: number) => void;
}

const iconButton =
  "grid size-8 cursor-pointer place-items-center rounded-[13px] text-secondary transition-colors duration-150 hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function DetailCard(p: CardProps) {
  const { logo } = p;
  return (
    <div
      role="region"
      aria-label={logo.name}
      className="w-full rounded-[22px] border border-border bg-surface p-4 shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)]"
    >
      <motion.div
        key={logo.id ?? logo.name}
        initial={p.reduced ? { opacity: 0 } : { opacity: 0, x: p.direction * 14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={pickTransition(p.reduced, motionTokens.spring.smooth)}
      >
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-foreground [&_img]:size-5 [&_svg]:size-5">
            <LogoMark logo={logo} size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm leading-5 font-medium text-foreground"><bdi>{logo.name}</bdi></p>
            {logo.category ? (
              <p className="truncate text-[13px] leading-[18.85px] text-muted"><bdi>{logo.category}</bdi></p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <button type="button" aria-label="Previous integration" className={iconButton} onClick={() => p.onStep(-1)}>
              <ChevronLeft className="size-4 rtl:-scale-x-100" aria-hidden />
            </button>
            <button type="button" aria-label="Next integration" className={iconButton} onClick={() => p.onStep(1)}>
              <ChevronRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </button>
            <button type="button" aria-label="Close" className={iconButton} onClick={p.onClose}>
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>
        {logo.description ? (
          <p className="mt-3 min-h-[37px] text-[13px] leading-[18.85px] text-secondary"><bdi>{logo.description}</bdi></p>
        ) : null}
        <div className="mt-3 flex items-center gap-2 border-t border-border-subtle pt-3">
          <span
            className={[
              "inline-flex h-[22px] items-center gap-1 rounded-pill border px-2.5 text-xs leading-4 font-medium whitespace-nowrap",
              p.connected
                ? "border-success/25 bg-success/10 text-success"
                : "border-border-subtle bg-surface-muted text-secondary",
            ].join(" ")}
          >
            {p.connected ? <Check className="size-3" strokeWidth={1.6} aria-hidden /> : null}
            {p.connected ? "Connected" : "Not connected"}
          </span>
          <span className="flex-1" />
          {logo.href ? (
            <a
              href={logo.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1 rounded-pill px-3 text-[13px] font-normal text-secondary transition-colors duration-150 hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Docs
              <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
            </a>
          ) : null}
          {!p.connected ? (
            <button
              type="button"
              onClick={p.onConnect}
              disabled={p.connectState === "connecting"}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pill border border-accent bg-accent px-4 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-control-thumb transition-colors duration-150 hover:border-accent-strong hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 dark:border-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:hover:border-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)] dark:hover:bg-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)]"
            >
              {p.connectState === "connecting" ? (
                <LoaderCircle className="size-3.5 animate-spin" aria-hidden />
              ) : null}
              {p.connectState === "connecting" ? "Connecting" : p.connectState === "error" ? "Try again" : "Connect"}
            </button>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
}

export function IdlePanel({ label, total, connected }: { label: string; total: number; connected: number }) {
  return (
    <div className="text-center @min-[760px]:text-start">
      <p className="text-[15px] leading-[21.75px] font-medium text-foreground"><bdi>{label}</bdi></p>
      <p className="mt-1 text-[13px] leading-[18.85px] text-secondary">
        <bdi dir="ltr">
          <span className="text-foreground">{total}</span> integrations,{" "}
          <span className="text-foreground">{connected}</span> connected
        </bdi>
      </p>
      <p className="mt-3 text-[13px] leading-[18.85px] text-muted">Choose an integration.</p>
    </div>
  );
}

