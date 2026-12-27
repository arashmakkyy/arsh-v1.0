import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

const base =
  "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[13px] border px-3 text-[13px] font-medium leading-[18.85px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none";

export function OutlineButton(props: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      className={`${base} border-border-subtle bg-surface text-foreground hover:bg-surface-muted`}
    >
      {props.children}
    </button>
  );
}

export function GhostButton(props: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      className={`${base} border-transparent bg-transparent text-secondary hover:bg-surface-muted hover:text-foreground`}
    >
      {props.children}
    </button>
  );
}

export function PrimaryButton(props: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      className={`${base} border-accent bg-accent text-accent-foreground hover:bg-accent-strong hover:border-accent-strong`}
    >
      {props.children}
    </button>
  );
}

/**
 * Progress ring drawn just outside the inset photo. `progress` is null while
 * waiting (the ring turns without a value), 0..1 once reported, and the ring
 * turns to the danger color when `failed`.
 */
export function ProgressRing(props: {
  size: number;
  progress: number | null;
  failed?: boolean;
  settled?: boolean;
}) {
  const reduced = useReducedMotion();
  const r = (props.size + 8) / 2; // ring sits 4px outside the avatar box
  const box = props.size + 12;
  const circumference = 2 * Math.PI * r;
  const value = props.progress ?? 0.25;
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ width: box, height: box, insetInlineStart: -6, top: -6 }}
      viewBox={`0 0 ${box} ${box}`}
    >
      <circle
        cx={box / 2}
        cy={box / 2}
        r={r}
        fill="none"
        strokeWidth={2}
        className="stroke-border-subtle"
      />
      <motion.circle
        cx={box / 2}
        cy={box / 2}
        r={r}
        fill="none"
        strokeWidth={2}
        strokeLinecap="round"
        className={props.failed ? "stroke-[oklch(from_var(--danger)_l_calc(c*1.05)_25)]" : "stroke-accent"}
        strokeDasharray={circumference}
        initial={false}
        animate={{
          strokeDashoffset: circumference * (1 - value),
          rotate: props.progress === null && !props.failed ? [-90, 270] : -90,
        }}
        transition={
          props.progress === null && !props.failed
            ? { duration: reduced ? 2.4 : 1.1, repeat: Infinity, ease: "linear" }
            : pickTransition(reduced, motionTokens.spring.smooth)
        }
        style={{ originX: "50%", originY: "50%" }}
      />
      {props.settled && !reduced ? (
        <motion.circle
          cx={box / 2}
          cy={box / 2}
          r={r}
          fill="none"
          strokeWidth={2}
          className="stroke-accent"
          initial={{ scale: 1, opacity: 0.9 }}
          animate={{ scale: 1.12, opacity: 0 }}
          transition={{ duration: 0.48, ease: motionTokens.ease.standard }}
          style={{ originX: "50%", originY: "50%" }}
        />
      ) : null}
    </svg>
  );
}
