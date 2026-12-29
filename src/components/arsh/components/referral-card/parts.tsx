import { useEffect, useRef } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { Check, Mail, UserCheck } from "lucide-react";
import type { Referral, ReferralCardLabels, ReferralStage } from "./types";

/** Crossfade swap: old out 100ms, new in 160ms with a 2px rise, one grid cell. */
export function Swap({ k, children, className = "" }: { k: string; children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={`grid ${className}`}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={k}
          className="col-start-1 row-start-1 inline-flex min-w-0 items-center gap-2"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={{ duration: 0.16, ease: "easeOut" }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Rolling number written through a motion value — no re-renders while rolling. */
export function RollNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const reduced = useReducedMotion();
  useEffect(() => {
    const from = shown.current;
    if (from === value || reduced) {
      shown.current = value;
      if (ref.current) ref.current.textContent = format(value);
      return;
    }
    const controls = animate(from, value, {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        shown.current = v;
        if (ref.current) ref.current.textContent = format(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [value, format, reduced]);
  return (
    <span ref={ref} className="tabular-nums">
      {format(value)}
    </span>
  );
}

const STAGE_STYLE: Record<ReferralStage, string> = {
  invited: "border-border bg-surface-muted text-secondary",
  "signed-up":
    "border-transparent bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))] text-[oklch(from_var(--accent)_calc(max(l,min(l,0.52)))_c_h)] dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.17,0.72)))_c_h)]",
  earned:
    "border-transparent bg-[color-mix(in_oklab,var(--tone-green)_12%,var(--surface))] text-[oklch(from_var(--tone-green)_calc(0.52_+_max(l_-_0.52,0)_*_0.96)_calc(c_*_1.35)_calc(h_-_12))]",
};

export function StagePill({
  stage,
  rewardLabel,
  labels,
}: {
  stage: ReferralStage;
  rewardLabel: string;
  labels: ReferralCardLabels;
}) {
  const Icon = stage === "earned" ? Check : stage === "signed-up" ? UserCheck : Mail;
  const text = stage === "earned" ? `${labels.earned} ${rewardLabel}` : stage === "signed-up" ? labels.signedUp : labels.invited;
  return (
    <Swap k={stage} className="justify-items-end">
      <span
        className={`inline-flex h-[22px] items-center gap-1 whitespace-nowrap rounded-full border px-2 text-xs font-medium leading-4 ${STAGE_STYLE[stage]}`}
      >
        <Icon size={12} aria-hidden />
        <bdi dir="ltr">{text}</bdi>
      </span>
    </Swap>
  );
}

export function ReferralAvatar({ referral }: { referral: Referral }) {
  const name = referral.name ?? referral.email;
  const initials = name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <span
      role="img"
      aria-label={name}
      className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface-muted text-[10px] font-medium text-secondary"
    >
      {referral.avatar ? (
        <img src={referral.avatar} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
      ) : (
        initials
      )}
    </span>
  );
}
