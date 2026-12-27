"use client";

import { useEffect, useRef } from "react";
import type { KeyboardEvent, ReactElement } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { motion, useReducedMotion } from "motion/react";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { cn } from "./cn";
import { DEFAULT_LABELS } from "./labels";
import type { AgentLoopStatus } from "./agent-loop-types";

export interface AgentLoopControlsProps {
  phase: AgentLoopStatus;
  speed: number;
  restartFocusSignal: number;
  rtl: boolean;
  hasIterations: boolean;
  portalLayer: HTMLElement | null;
  onTogglePlay: () => void;
  onStep: () => void;
  onRestart: () => void;
  onSpeedChange: (value: number) => void;
}

const SPEED_OPTIONS = [0.5, 1, 2] as const;

const BUTTON =
  "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-control px-2.5 text-xs font-medium [-webkit-tap-highlight-color:transparent] outline-none transition-[background-color,color,opacity,transform] focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:scale-100";
const PRIMARY =
  "border-0 bg-foreground text-background [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/90";
const SECONDARY =
  "border border-border bg-surface text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-muted";
const FINE_HOVER = "[@media(hover:hover)_and_(pointer:fine)]";

function formatSpeed(value: number): string {
  return `${value}×`;
}

function ControlTip({
  label,
  portalLayer,
  children,
}: {
  label: string;
  portalLayer: HTMLElement | null;
  children: ReactElement;
}) {
  const reduced = useReducedMotion() ?? false;
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal container={portalLayer}>
        <TooltipPrimitive.Content side="top" sideOffset={8} collisionPadding={10} className="z-50">
          <motion.span
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
            className="block whitespace-nowrap rounded-control border border-border bg-surface-raised px-2 py-1 text-xs font-medium leading-4 text-foreground shadow-raised"
          >
            {label}
          </motion.span>
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export function AgentLoopControls({
  phase,
  speed,
  restartFocusSignal,
  rtl,
  hasIterations,
  portalLayer,
  onTogglePlay,
  onStep,
  onRestart,
  onSpeedChange,
}: AgentLoopControlsProps) {
  const restartRef = useRef<HTMLButtonElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const lastSignal = useRef(restartFocusSignal);

  useEffect(() => {
    if (restartFocusSignal === lastSignal.current) return;
    lastSignal.current = restartFocusSignal;
    restartRef.current?.focus({ preventScroll: true });
  }, [restartFocusSignal]);

  if (!hasIterations) return null;

  const running = phase === "running";
  const ended = phase === "done" || phase === "stopped";
  const canRun = speed > 0;
  const selectedIndex = SPEED_OPTIONS.findIndex((option) => Math.abs(option - speed) < 0.001);
  const tabStop = selectedIndex >= 0 ? selectedIndex : 0;

  const onSpeedKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const count = SPEED_OPTIONS.length;
    const current = selectedIndex >= 0 ? selectedIndex : 0;
    let next = -1;
    if (event.key === "ArrowRight") {
      next = rtl ? (current - 1 + count) % count : (current + 1) % count;
    } else if (event.key === "ArrowLeft") {
      next = rtl ? (current + 1) % count : (current - 1 + count) % count;
    } else if (event.key === "ArrowDown") {
      next = (current + 1) % count;
    } else if (event.key === "ArrowUp") {
      next = (current - 1 + count) % count;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = count - 1;
    }
    if (next < 0) return;
    const option = SPEED_OPTIONS[next];
    if (option === undefined) return;
    event.preventDefault();
    onSpeedChange(option);
    groupRef.current
      ?.querySelector<HTMLButtonElement>(`[data-al-speed="${next}"]`)
      ?.focus({ preventScroll: true });
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border-subtle px-4 py-3">
      <div
        role="group"
        aria-label={DEFAULT_LABELS.controls.playback}
        className="flex min-w-0 flex-wrap items-center gap-1.5"
      >
        <ControlTip
          label={running ? DEFAULT_LABELS.tooltips.pause : DEFAULT_LABELS.tooltips.play}
          portalLayer={portalLayer}
        >
          <button
            type="button"
            className={cn(BUTTON, PRIMARY)}
            disabled={!canRun}
            onClick={onTogglePlay}
          >
            {running ? (
              <Pause size={13} strokeWidth={2.2} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={13} strokeWidth={2.2} fill="currentColor" aria-hidden="true" />
            )}
            <span>{running ? DEFAULT_LABELS.controls.pause : DEFAULT_LABELS.controls.play}</span>
          </button>
        </ControlTip>

        <ControlTip label={DEFAULT_LABELS.tooltips.step} portalLayer={portalLayer}>
          <button
            type="button"
            className={cn(BUTTON, SECONDARY)}
            disabled={!canRun || ended}
            onClick={onStep}
          >
            <StepForward size={13} strokeWidth={2.2} aria-hidden="true" />
            <span>{DEFAULT_LABELS.controls.step}</span>
          </button>
        </ControlTip>

        <ControlTip label={DEFAULT_LABELS.tooltips.restart} portalLayer={portalLayer}>
          <button
            ref={restartRef}
            type="button"
            className={cn(BUTTON, SECONDARY)}
            onClick={onRestart}
          >
            <RotateCcw size={13} strokeWidth={2.2} aria-hidden="true" />
            <span>{DEFAULT_LABELS.controls.restart}</span>
          </button>
        </ControlTip>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-muted [@container(max-width:400px)]:hidden">
          {DEFAULT_LABELS.controls.speed}
        </span>
        <div
          ref={groupRef}
          role="radiogroup"
          aria-label={DEFAULT_LABELS.controls.speed}
          onKeyDown={onSpeedKeys}
          className="inline-flex h-8 items-center gap-0.5 rounded-control border border-border bg-surface-muted/70 p-0.5"
        >
          {SPEED_OPTIONS.map((option, index) => {
            const checked = selectedIndex === index;
            const label = formatSpeed(option);
            return (
              <ControlTip
                key={option}
                label={DEFAULT_LABELS.tooltips.speed(label)}
                portalLayer={portalLayer}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  tabIndex={tabStop === index ? 0 : -1}
                  data-al-speed={index}
                  onClick={() => onSpeedChange(option)}
                  className={cn(
                    "inline-flex h-7 min-w-8 items-center justify-center rounded-[9px] px-2 text-xs font-medium leading-none tabular-nums outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset motion-reduce:transition-none",
                    checked
                      ? "bg-surface text-foreground shadow-resting ring-1 ring-border"
                      : cn("text-muted", `${FINE_HOVER}:hover:text-foreground`),
                  )}
                >
                  {label}
                </button>
              </ControlTip>
            );
          })}
        </div>
      </div>
    </div>
  );
}
