import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Check, CircleAlert, CircleDashed, LoaderCircle } from "lucide-react";
import {
  AnthropicLogo,
  GeminiLogo,
  XaiLogo,
  MistralLogo,
  OpenAILogo,
} from "../../lib/brand-icons";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { PROVIDERS, last4Of } from "./providers";
import type { ProviderId, ProviderKey } from "./types";

export function ProviderLogo({ provider }: { provider: ProviderId }) {
  const cls = "size-5 shrink-0";
  switch (provider) {
    case "anthropic":
      return <AnthropicLogo size={20} className={`${cls} text-foreground`} />;
    case "openai":
      return <OpenAILogo size={20} className={`${cls} text-foreground`} />;
    case "google":
      return <GeminiLogo size={20} className={cls} />;
    case "mistral":
      return <MistralLogo size={20} className={cls} />;
    case "xai":
      return <XaiLogo size={20} className={`${cls} text-foreground`} />;
  }
}

/** Crossfades swapped text in a shared grid cell so nothing resizes. */
export function Crossfade({
  value,
  className = "",
  truncate = false,
  children,
}: {
  value: string;
  className?: string;
  truncate?: boolean;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <span className={`grid min-w-0 ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          className={`col-start-1 row-start-1 min-w-0 ${truncate ? "truncate" : ""}`}
          initial={{ opacity: 0, y: reduced ? 0 : 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.standard })}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export type PillState = "connected" | "invalid" | "unset" | "testing";

const PILL_STYLES: Record<PillState, string> = {
  connected:
    "border-success/25 bg-success/10 text-success dark:border-success/30 dark:bg-success/15",
  invalid: "border-danger/25 bg-danger/10 text-danger dark:border-danger/30 dark:bg-danger/15",
  unset: "border-border bg-surface-muted text-secondary",
  testing: "border-border bg-surface-muted text-secondary",
};

export function StatusPill({
  state,
  label,
}: {
  state: PillState;
  label: string;
}) {
  const reduced = useReducedMotion();
  const icon =
    state === "connected" ? (
      <Check size={12} strokeWidth={2} aria-hidden />
    ) : state === "invalid" ? (
      <CircleAlert size={12} strokeWidth={1.5} aria-hidden />
    ) : state === "testing" ? (
      <LoaderCircle
        size={12}
        strokeWidth={1.5}
        aria-hidden
        className={reduced ? "animate-spin [animation-duration:2.4s]" : "animate-spin"}
      />
    ) : (
      <CircleDashed size={12} strokeWidth={1.5} aria-hidden />
    );
  return (
    <span
      className={`inline-flex h-[22px] items-center gap-1 rounded-full border px-2 text-xs leading-4 font-medium whitespace-nowrap ${PILL_STYLES[state]}`}
    >
      {icon}
      <Crossfade value={label}>{label}</Crossfade>
    </span>
  );
}

export function IconAction({
  label,
  tooltip,
  onClick,
  pressed,
  expanded,
  buttonRef,
  children,
}: {
  label: string;
  tooltip: string;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  pressed?: boolean;
  expanded?: boolean;
  buttonRef?: (el: HTMLButtonElement | null) => void;
  children: ReactNode;
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button
          ref={buttonRef}
          type="button"
          aria-label={label}
          aria-pressed={pressed}
          aria-expanded={expanded}
          onClick={onClick}
          className="relative grid size-10 cursor-pointer place-items-center rounded-full text-secondary transition-colors outline-none hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent active:scale-95 @[560px]:size-8"
        >
          {children}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={6}
          className="z-50 rounded-lg bg-foreground px-2 py-1 text-xs font-medium text-background shadow-floating"
        >
          {tooltip}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function MaskedKey({ provider, entry }: { provider: ProviderId; entry: ProviderKey }) {
  const meta = PROVIDERS[provider];
  return (
    <bdi dir="ltr" className="font-mono text-[12.5px] leading-[18px] whitespace-nowrap">
      <span className="text-muted">{meta.maskPrefix}••••</span>
      <span className="text-secondary">{last4Of(entry)}</span>
    </bdi>
  );
}

export function useNowTick(active: boolean) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [active]);
}

export function CountdownRing({ duration }: { duration: number }) {
  const reduced = useReducedMotion();
  const ref = useRef<SVGCircleElement>(null);
  useEffect(() => {
    if (reduced || !ref.current) return;
    const circumference = 2 * Math.PI * 14;
    const animation = ref.current.animate(
      [{ strokeDashoffset: 0 }, { strokeDashoffset: circumference }],
      { duration, easing: "linear", fill: "forwards" },
    );
    return () => animation.cancel();
  }, [duration, reduced]);
  if (reduced) return null;
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      className="pointer-events-none absolute inset-0 size-full -rotate-90 text-accent"
    >
      <circle
        ref={ref}
        cx="16"
        cy="16"
        r="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray={2 * Math.PI * 14}
        strokeLinecap="round"
      />
    </svg>
  );
}
