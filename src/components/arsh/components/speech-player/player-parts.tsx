"use client";

import { useRef, useState, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SquareActivity, Check, ChevronDown, CircleAlert } from "lucide-react";
import { formatTime } from "./engine";
import { ACCENT_BG, GHOST, Tip } from "./parts";
import type { SpeechPlayerLabels, SpeechSpeed, SpeechStatus, SpeechVoice } from "./types";

export function Scrub({
  position, duration, labels, progressRef, onSeek, onToggle,
}: {
  position: number;
  duration: number;
  labels: SpeechPlayerLabels;
  progressRef: React.RefObject<{ fill: HTMLElement | null; thumb: HTMLElement | null }>;
  onSeek: (ms: number, fire?: boolean) => void;
  onToggle: () => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const seekFromPointer = (clientX: number, fire: boolean) => {
    const el = trackRef.current;
    if (!el || !duration) return;
    const rect = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl";
    let ratio = (clientX - rect.left) / rect.width;
    if (rtl) ratio = 1 - ratio;
    onSeek(Math.min(1, Math.max(0, ratio)) * duration, fire);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const step = rtl ? -1 : 1;
    if (e.key === "ArrowRight") { e.preventDefault(); onSeek(position + 2000 * step); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); onSeek(position - 2000 * step); }
    else if (e.key === "PageUp") { e.preventDefault(); onSeek(position + 10000); }
    else if (e.key === "PageDown") { e.preventDefault(); onSeek(position - 10000); }
    else if (e.key === "Home") { e.preventDefault(); onSeek(0); }
    else if (e.key === "End") { e.preventDefault(); onSeek(duration); }
    else if (e.key === " " || e.key.toLowerCase() === "k") { e.preventDefault(); onToggle(); }
  };
  return (
    <div className="flex h-6 min-w-0 flex-1 items-center gap-2">
      <span dir="ltr" className="w-[29px] shrink-0 text-xs leading-4 text-muted tabular-nums">
        {formatTime(position)}
      </span>
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={labels.seek ?? "Seek"}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration / 1000)}
        aria-valuenow={Math.round(position / 1000)}
        aria-valuetext={`${formatTime(position)} of ${formatTime(duration)}`}
        onKeyDown={onKey}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          seekFromPointer(e.clientX, false);
        }}
        onPointerMove={(e) => dragging.current && seekFromPointer(e.clientX, false)}
        onPointerUp={(e) => { dragging.current = false; seekFromPointer(e.clientX, true); }}
        className="group relative flex h-6 min-w-0 flex-1 cursor-pointer touch-none items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="relative h-1 w-full overflow-visible rounded-full bg-foreground/12 transition-[height] duration-150 group-hover:h-1.5 group-focus-visible:h-1.5">
          <span
            ref={(el) => { progressRef.current.fill = el; }}
            className={`absolute inset-y-0 start-0 rounded-full ${ACCENT_BG}`}
            style={{ width: duration ? `${(position / duration) * 100}%` : "0%" }}
          />
        </span>
        <span
          ref={(el) => { progressRef.current.thumb = el; }}
          className={`absolute top-1/2 -ms-[5px] h-2.5 w-2.5 scale-50 rounded-full opacity-0 transition-[opacity,transform] duration-150 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 ${ACCENT_BG}`}
          style={{ insetInlineStart: duration ? `${(position / duration) * 100}%` : "0%", translate: "0 -50%" }}
        />
      </div>
      <span dir="ltr" className="w-[29px] shrink-0 text-xs leading-4 text-muted tabular-nums @max-[440px]:hidden">
        {formatTime(duration)}
      </span>
    </div>
  );
}

export function MiddleSlot({
  status, preparingLabel, error, labels, children,
}: {
  status: SpeechStatus;
  preparingLabel: string;
  error: string;
  labels: SpeechPlayerLabels;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const mode = status === "preparing" ? "preparing" : status === "failed" ? "error" : "scrub";
  return (
    <div className="relative h-8 min-w-0 flex-1">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: reduced ? 0 : 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : -2 }}
          transition={{ duration: 0.16 }}
          className="absolute inset-0 flex items-center"
        >
          {mode === "scrub" ? children : mode === "preparing" ? (
            <span className={`truncate text-[13px] text-secondary ${reduced ? "" : "animate-pulse"}`}>
              <bdi>{preparingLabel}</bdi>
            </span>
          ) : (
            <span className="flex min-w-0 items-center gap-1 text-[13px] tracking-[-0.02em]">
              <CircleAlert size={14} aria-hidden className="shrink-0 text-danger" />
              <span className="shrink-0 text-foreground @max-[440px]:hidden">
                {labels.errorTitle ?? "Couldn't generate audio"}
              </span>
              <span className="hidden shrink-0 text-foreground @max-[440px]:inline">
                {labels.errorShort ?? "Audio failed"}
              </span>
              <span className="truncate text-xs text-secondary @max-[440px]:hidden"><bdi>{error}</bdi></span>
            </span>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function SpeedButton({
  speed, labels, onCycle,
}: {
  speed: SpeechSpeed;
  labels: SpeechPlayerLabels;
  onCycle: () => void;
}) {
  return (
    <Tip label={labels.playbackSpeed ?? "Playback speed"}>
      <button type="button" aria-label={`${labels.playbackSpeed ?? "Playback speed"} ${speed}×`}
        onClick={onCycle} className={`${GHOST} w-12`}>
        <span className="relative grid place-items-center">
          <span aria-hidden className="invisible col-start-1 row-start-1">1.5×</span>
          <span dir="ltr" className="col-start-1 row-start-1">{speed}×</span>
        </span>
      </button>
    </Tip>
  );
}

export function VoiceMenu({
  voices, voice, simulated, labels, onPick,
}: {
  voices: SpeechVoice[];
  voice: SpeechVoice;
  simulated: boolean;
  labels: SpeechPlayerLabels;
  onPick: (v: SpeechVoice) => void;
}) {
  const [openMenu, setOpenMenu] = useState(false);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (index + (e.key === "ArrowDown" ? 1 : -1) + voices.length) % voices.length;
      itemRefs.current[next]?.focus();
    }
  };
  return (
    <Popover.Root open={openMenu} onOpenChange={setOpenMenu}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={`${labels.voice ?? "Voice"}: ${voice.name}`}
          className={`${GHOST} px-1.5 @max-[440px]:h-11 ${openMenu ? "bg-surface-muted text-foreground" : ""}`}
        >
          <span className="relative grid">
            {voices.map((v) => (
              <span key={v.id} aria-hidden className="invisible col-start-1 row-start-1"><bdi>{v.name}</bdi></span>
            ))}
            <span className="col-start-1 row-start-1"><bdi>{voice.name}</bdi></span>
          </span>
          <ChevronDown size={14} aria-hidden className={`text-muted transition-transform duration-150 ${openMenu ? "rotate-180" : ""}`} />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="end"
          sideOffset={8}
          aria-label={labels.voiceMenu ?? "Voice menu"}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            itemRefs.current[voices.findIndex((v) => v.id === voice.id)]?.focus();
          }}
          className="z-50 w-60 rounded-[20px] border border-border bg-surface p-1.5 text-foreground shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)]"
        >
          <div role="menu" aria-label={labels.voiceMenu ?? "Voice menu"}>
            {voices.map((v, i) => (
              <button
                key={v.id}
                ref={(el) => { itemRefs.current[i] = el; }}
                type="button"
                role="menuitemradio"
                aria-checked={v.id === voice.id}
                onKeyDown={(e) => onKey(e, i)}
                onClick={() => { onPick(v); setOpenMenu(false); }}
                className="flex h-[50px] w-full cursor-pointer items-center gap-2.5 rounded-[13px] px-2.5 py-[7px] text-start transition-colors duration-150 hover:bg-surface-muted focus-visible:bg-surface-muted focus-visible:outline-none"
              >
                <SquareActivity size={16} aria-hidden className="shrink-0 text-secondary" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] leading-5 font-medium"><bdi>{v.name}</bdi></span>
                  {v.description ? (
                    <span className="block truncate text-xs leading-4 text-muted"><bdi>{v.description}</bdi></span>
                  ) : null}
                </span>
                {v.id === voice.id ? <Check size={14} aria-hidden className="shrink-0 text-accent" /> : null}
              </button>
            ))}
          </div>
          {simulated ? (
            <p className="border-t border-border-subtle px-2.5 pt-2 pb-1 text-xs leading-4 text-muted">
              {labels.simulatedNote ?? "Simulated voices, no audio plays."}
            </p>
          ) : null}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

