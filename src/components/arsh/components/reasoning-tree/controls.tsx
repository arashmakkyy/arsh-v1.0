"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import type { ReasoningTreeLabels } from "./types";

function IconButton({
  label,
  onClick,
  primary,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button
          type="button"
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
          className={`relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--rt-accent-strong)] focus-visible:ring-offset-1 disabled:cursor-default ${
            primary
              ? "border-transparent bg-[var(--rt-accent-strong)] text-[var(--control-thumb)]"
              : "border-border bg-surface text-secondary hover:bg-surface-muted disabled:opacity-45"
          }`}
        >
          {children}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={8}
          className="z-50 rounded-[10px] bg-foreground px-2.5 py-1.5 text-xs text-surface shadow-floating"
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export interface ControlsProps {
  labels: ReasoningTreeLabels;
  playing: boolean;
  finished: boolean;
  beamWidth: number;
  narrow: boolean;
  onPlayPause: () => void;
  onStep: () => void;
  onRestart: () => void;
  onBeamWidth: (beamWidth: number) => void;
}

export function Controls(props: ControlsProps) {
  const { labels, playing, finished, beamWidth, narrow } = props;
  const onBeamKeyDown = (event: KeyboardEvent) => {
    const forward = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!forward) return;
    event.preventDefault();
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const next = Math.min(3, Math.max(1, beamWidth + (rtl ? -forward : forward)));
    if (next !== beamWidth) props.onBeamWidth(next);
  };
  return (
    <div
      className={`flex flex-wrap items-center gap-y-3 ${narrow ? "justify-center gap-x-2 px-4 pt-8 pb-3" : "justify-between gap-x-4 border-t border-border-subtle px-5 py-4"}`}
    >
      <div role="group" aria-label={labels.playback} className="flex items-center gap-2">
        <IconButton
          label={playing ? labels.pause : finished ? labels.replay : labels.play}
          onClick={props.onPlayPause}
          primary
        >
          <Play
            aria-hidden="true"
            className="absolute size-4 transition-opacity duration-150"
            style={{ opacity: playing ? 0 : 1 }}
          />
          <Pause
            aria-hidden="true"
            className="absolute size-4 transition-opacity duration-150"
            style={{ opacity: playing ? 1 : 0 }}
          />
        </IconButton>
        <IconButton label={labels.step} onClick={props.onStep} disabled={finished}>
          <StepForward aria-hidden="true" className="size-4" />
        </IconButton>
        <IconButton label={labels.restart} onClick={props.onRestart}>
          <RotateCcw aria-hidden="true" className="size-4" />
        </IconButton>
      </div>
      <div className="flex items-center gap-3">
        {!narrow ? (
          <span className="text-[13px] text-secondary">
            <bdi>{labels.beamWidth}</bdi>
          </span>
        ) : null}
        <div
          role="radiogroup"
          aria-label={labels.beamWidth}
          onKeyDown={onBeamKeyDown}
          className="flex rounded-[13px] bg-surface-muted p-1"
        >
          {[1, 2, 3].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={beamWidth === value}
              tabIndex={beamWidth === value ? 0 : -1}
              onClick={() => props.onBeamWidth(value)}
              className={`h-[30px] min-w-8 cursor-pointer rounded-[10px] px-3 text-[13px] font-medium tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--rt-accent-strong)] ${
                beamWidth === value
                  ? "bg-surface text-[var(--rt-accent-strong)] shadow-resting"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <bdi dir="ltr">{value}</bdi>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
