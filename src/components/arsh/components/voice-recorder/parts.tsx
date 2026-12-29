"use client";

import type { PointerEvent } from "react";
import { Pause, Play } from "lucide-react";
import { formatTime } from "./engine";
import type { VoiceMessage, VoiceRecorderLabels } from "./types";

export const ACCENT_BG =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))";

export function Bars({
  peaks,
  progress,
  height = 22,
  flex = false,
  onScrub,
}: {
  peaks: number[];
  progress: number;
  height?: number;
  flex?: boolean;
  onScrub?: (ratio: number) => void;
}) {
  const layer = (filled: boolean) => (
    <span
      className="flex items-center gap-[2px]"
      style={flex ? { width: "100%" } : { width: peaks.length * 5 - 2 }}
    >
      {peaks.map((peak, i) => (
        <span
          key={i}
          className={`rounded-full bg-current ${flex ? "min-w-[1.5px] max-w-[3px] flex-1" : "w-[3px] shrink-0"}`}
          style={{
            height: Math.max(height * 0.12, peak * height),
            opacity: filled ? 1 : 0.28,
          }}
        />
      ))}
    </span>
  );
  const scrub = (event: PointerEvent<HTMLSpanElement>) => {
    if (!onScrub) return;
    const rect = event.currentTarget.getBoundingClientRect();
    let ratio = (event.clientX - rect.left) / rect.width;
    if (getComputedStyle(event.currentTarget).direction === "rtl") ratio = 1 - ratio;
    onScrub(Math.min(1, Math.max(0, ratio)));
  };
  return (
    <span
      aria-hidden="true"
      onPointerDown={scrub}
      className={`relative block touch-pan-y ${flex ? "min-w-0 flex-1" : "shrink-0"} ${onScrub ? "cursor-pointer" : ""}`}
      style={{ height, width: flex ? undefined : peaks.length * 5 - 2 }}
    >
      <span className="absolute inset-0 flex items-center">{layer(false)}</span>
      <span
        className="absolute inset-y-0 start-0 flex items-center overflow-hidden"
        style={{ width: `${Math.min(1, Math.max(0, progress)) * 100}%` }}
      >
        {layer(true)}
      </span>
    </span>
  );
}

export function Bubble({
  message,
  playing,
  progress,
  labels,
  onToggle,
  onScrub,
}: {
  message: VoiceMessage;
  playing: boolean;
  progress: number;
  labels: VoiceRecorderLabels;
  onToggle: () => void;
  onScrub: (ratio: number) => void;
}) {
  const incoming = Boolean(message.from || message.avatar);
  const shown = playing || progress > 0 ? progress * message.duration : message.duration;
  return (
    <li className={`flex gap-2 ${incoming ? "" : "justify-end"}`}>
      {incoming &&
        (message.avatar ? (
          <img
            src={message.avatar}
            alt=""
            className="mb-5 h-7 w-7 shrink-0 self-end rounded-full bg-surface-muted object-cover"
          />
        ) : (
          <span className="mb-5 flex h-7 w-7 shrink-0 items-center justify-center self-end rounded-full bg-surface-muted text-[11px] font-medium text-secondary">
            {message.from?.slice(0, 1)}
          </span>
        ))}
      <div className={`flex min-w-0 flex-col gap-1 ${incoming ? "items-start" : "items-end"}`}>
        <div
          className={`flex h-11 items-center gap-[10px] rounded-full py-1.5 ps-1.5 pe-3.5 ${
            incoming ? "bg-surface-muted text-foreground" : "text-white"
          }`}
          style={incoming ? undefined : { background: ACCENT_BG }}
        >
          <button
            type="button"
            onClick={onToggle}
            aria-label={
              playing
                ? labels.pauseMessage(message.from, formatTime(message.duration))
                : labels.playMessage(message.from, formatTime(message.duration))
            }
            className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              incoming ? "text-white" : "bg-surface text-foreground"
            }`}
            style={incoming ? { background: ACCENT_BG } : undefined}
          >
            {playing ? (
              <Pause size={14} />
            ) : (
              <Play size={14} className="ms-px" />
            )}
          </button>
          <Bars peaks={message.peaks} progress={progress} onScrub={onScrub} />
          <span dir="ltr" className="shrink-0 text-xs tabular-nums">
            {formatTime(shown)}
          </span>
        </div>
        {message.meta && (
          <span className="px-1.5 text-xs text-secondary">
            <bdi>{message.meta}</bdi>
          </span>
        )}
      </div>
    </li>
  );
}
