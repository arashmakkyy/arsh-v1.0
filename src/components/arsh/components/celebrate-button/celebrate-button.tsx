import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { BURST_REACH, createConfetti, resolveThemeColors, type ConfettiEngine } from "./confetti";
import { LabelSlot } from "./label-slot";

export type CelebrateStatus = "idle" | "pending" | "success" | "error";

export interface CelebrateButtonProps extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "onClick" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"
  > {
  /** The resting label. */
  children: ReactNode;
  /** Runs on press. A promise shows the pending state; a rejection shows the error label without a burst. */
  onAction?: () => void | Promise<unknown>;
  /** Controlled status. Moving to success plays the burst. */
  status?: CelebrateStatus;
  /** Called on every status change, including the reset to idle. */
  onStatusChange?: (status: CelebrateStatus) => void;
  /** Label after success, shown with a check. */
  successLabel?: ReactNode;
  /** Label while the action runs, shown with a spinner. Defaults to the resting label. */
  pendingLabel?: ReactNode;
  /** Label after a failure. */
  errorLabel?: ReactNode;
  /** Milliseconds before returning to rest. 0 stays done. */
  resetAfter?: number;
  /** Shortest time in ms between two bursts. */
  cooldown?: number;
  /** Confetti colours. Defaults to the accent in three tones, a sunny yellow, and a little ink. */
  colors?: string[];
  /** Pieces per burst. */
  particles?: number;
  /** Extra class on the wrapper. */
  className?: string;
  /** Click handler, called before the action runs. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

const BUTTON_RADIUS = 14;

export function CelebrateButton({
  children,
  onAction,
  status: controlledStatus,
  onStatusChange,
  successLabel = "Done",
  pendingLabel,
  errorLabel = "Try again",
  resetAfter = 2400,
  cooldown = 1200,
  colors,
  particles = 44,
  className,
  onClick,
  disabled,
  type = "button",
  ...rest
}: CelebrateButtonProps) {
  const [internalStatus, setInternalStatus] = useState<CelebrateStatus>("idle");
  const status = controlledStatus ?? internalStatus;
  const reduceMotion = useReducedMotion();
  const kick = useAnimationControls();

  const wrapRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ConfettiEngine | null>(null);
  const lastBurstRef = useRef(0);
  const prevStatusRef = useRef(status);
  const statusRef = useRef(status);
  statusRef.current = status;

  const setStatus = useCallback(
    (next: CelebrateStatus) => {
      if (controlledStatus === undefined) setInternalStatus(next);
      onStatusChange?.(next);
    },
    [controlledStatus, onStatusChange],
  );

  const burst = useCallback(() => {
    const button = buttonRef.current;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!button || !canvas || !wrap || reduceMotion) return;
    const now = performance.now();
    if (now - lastBurstRef.current < cooldown) return;
    lastBurstRef.current = now;
    engineRef.current ??= createConfetti(canvas);
    const rect = button.getBoundingClientRect();
    engineRef.current.burst(
      { width: rect.width, height: rect.height, radius: BUTTON_RADIUS },
      colors ?? resolveThemeColors(wrap),
      particles,
    );
    void kick.start({
      scale: [1, 1.07, 1],
      transition: { ...motionTokens.spring.snappy, times: [0, 0.35, 1] },
    });
  }, [colors, cooldown, kick, particles, reduceMotion]);

  // Controlled (or internal) arrival at success plays the burst.
  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;
    if (status === "success" && prev !== "success") burst();
  }, [burst, status]);

  // Return to rest after success or error.
  useEffect(() => {
    if ((status !== "success" && status !== "error") || resetAfter <= 0) return;
    const timer = window.setTimeout(() => setStatus("idle"), resetAfter);
    return () => window.clearTimeout(timer);
  }, [resetAfter, setStatus, status]);

  useEffect(() => () => engineRef.current?.stop(), []);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    if (statusRef.current === "pending" || statusRef.current === "success") return;
    if (!onAction) {
      setStatus("success");
      return;
    }
    let result: void | Promise<unknown>;
    try {
      result = onAction();
    } catch {
      setStatus("error");
      return;
    }
    if (result && typeof result.then === "function") {
      setStatus("pending");
      result.then(
        () => setStatus("success"),
        () => setStatus("error"),
      );
    } else {
      setStatus("success");
    }
  };

  const label =
    status === "pending"
      ? (pendingLabel ?? children)
      : status === "success"
        ? successLabel
        : status === "error"
          ? errorLabel
          : children;
  const announce =
    status === "success" && typeof successLabel === "string"
      ? successLabel
      : status === "error" && typeof errorLabel === "string"
        ? errorLabel
        : "";

  return (
    <span ref={wrapRef} className={`relative inline-flex ${className ?? ""}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-10"
        style={{ insetInlineStart: -BURST_REACH.side, top: -BURST_REACH.top }}
      />
      <motion.button
        ref={buttonRef}
        type={type}
        disabled={disabled}
        aria-busy={status === "pending" || undefined}
        onClick={handleClick}
        animate={kick}
        whileTap={reduceMotion || disabled ? undefined : { scale: 0.97 }}
        className="relative inline-flex h-[38px] cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-accent bg-accent px-4 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-control-thumb transition-colors duration-150 hover:border-accent-strong hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 dark:border-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:hover:border-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)] dark:hover:bg-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)]"
        {...rest}
      >
        <LabelSlot status={status} label={label} reduceMotion={!!reduceMotion} />
      </motion.button>
      <span aria-live="polite" className="sr-only">
        {announce}
      </span>
    </span>
  );
}
