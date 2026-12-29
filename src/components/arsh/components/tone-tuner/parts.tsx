import { useRef } from "react";
import * as Switch from "@radix-ui/react-switch";
import { Check, CircleAlert, Copy, HeartHandshake, LoaderCircle, PenLine, Smile, Zap } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ToneLevel, TonePreset, ToneTunerLabels } from "./types";

/** Accent lifted for dark surfaces so blue stays readable (cap L 0.63). */
export const ACCENT =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))";
/** Accent as text: lifted further in dark (cap L 0.72). */
export const ACCENT_TEXT =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.18), 0.72)) c h))";

const PRESET_ICONS = { friendly: Smile, confident: Zap, empathetic: HeartHandshake } as const;

/** Two-digit count that rolls vertically when it changes. */
export function RollingCount({ value }: { value: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="relative inline-grid h-[1em] w-[2ch] overflow-hidden align-[-0.12em] tabular-nums" aria-hidden="true">
      <motion.span
        className="absolute inset-0 flex flex-col"
        animate={{ y: `-${value}em` }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 }}
      >
        {Array.from({ length: 100 }, (_, n) => (
          <span key={n} className="h-[1em] leading-none">{n}</span>
        ))}
      </motion.span>
    </span>
  );
}

export function VoiceChip({ preset, pressed, onPress }: {
  preset: TonePreset;
  pressed: boolean;
  onPress: () => void;
}) {
  const Icon = PRESET_ICONS[preset.voice];
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onPress}
      className={`flex h-8 items-center justify-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @max-[520px]:grow @max-[520px]:px-[5px] @max-[520px]:text-xs ${
        pressed
          ? "border-transparent"
          : "border-border text-secondary hover:bg-surface-muted"
      }`}
      style={pressed ? {
        color: ACCENT_TEXT,
        backgroundColor: `color-mix(in oklab, ${ACCENT} 12%, transparent)`,
        borderColor: `color-mix(in oklab, ${ACCENT} 45%, transparent)`,
        outline: `2px solid ${ACCENT}`, outlineOffset: "2px",
      } : undefined}
    >
      <Icon size={14} aria-hidden="true" className="@max-[330px]:hidden" />
      <span>{preset.label}</span>
    </button>
  );
}

export function ToneSlider({ label, levels, value, onChange }: {
  label: string;
  levels: [string, string, string];
  value: ToneLevel;
  onChange: (value: ToneLevel) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const percent = value * 50;

  const fromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rtl = getComputedStyle(trackRef.current!).direction === "rtl";
    const ratio = (clientX - rect.left) / rect.width;
    const step = Math.round((rtl ? 1 - ratio : ratio) * 2);
    onChange(Math.min(2, Math.max(0, step)) as ToneLevel);
  };

  return (
    <div className="min-w-0">
      <span id={`tone-${label}`} className="block text-[13px] font-medium leading-[19px] text-foreground">
        {label}
      </span>
      <div
        ref={trackRef}
        className="relative mt-[7px] h-[22px] touch-pan-y select-none"
        onPointerDown={(event) => {
          (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
          fromPointer(event.clientX);
        }}
        onPointerMove={(event) => {
          if (event.buttons > 0) fromPointer(event.clientX);
        }}
      >
        <div className="absolute inset-x-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-control-track" />
        <motion.div
          className="absolute start-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full"
          style={{ backgroundColor: ACCENT }}
          animate={{ width: `calc(${percent}% + ${11 - (percent / 100) * 22}px)` }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 32 }}
        />
        <span className="absolute start-1/2 top-1/2 size-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/25 rtl:translate-x-1/2" aria-hidden="true" />
        <motion.div
          role="slider"
          tabIndex={0}
          aria-labelledby={`tone-${label}`}
          aria-valuemin={0}
          aria-valuemax={2}
          aria-valuenow={value}
          aria-valuetext={levels[value]}
          className="absolute top-1/2 size-[22px] -translate-y-1/2 cursor-grab rounded-full bg-control-thumb shadow-[0_0_0_0.5px_oklch(0%_0_0/0.07),0_1px_2px_oklch(0%_0_0/0.14),0_2px_6px_oklch(0%_0_0/0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:cursor-grabbing"
          animate={{ insetInlineStart: `calc(${percent}% - ${(percent / 100) * 22}px)` }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 32 }}
          onKeyDown={(event) => {
            const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
            const forward = rtl ? "ArrowLeft" : "ArrowRight";
            const back = rtl ? "ArrowRight" : "ArrowLeft";
            if (event.key === forward) onChange(Math.min(2, value + 1) as ToneLevel);
            else if (event.key === back) onChange(Math.max(0, value - 1) as ToneLevel);
            else if (event.key === "Home") onChange(0);
            else if (event.key === "End") onChange(2);
            else return;
            event.preventDefault();
          }}
        />
      </div>
      <div className="relative mt-[4px] h-[17px] text-xs leading-[17px]" aria-hidden="true">
        {levels.map((level, i) => (
          <span
            key={level}
            className={`absolute whitespace-nowrap transition-colors duration-150 ${
              i === 0 ? "start-0" : i === 1 ? "start-1/2 -translate-x-1/2 rtl:translate-x-1/2" : "end-0"
            } ${i <= value ? "text-secondary" : "text-muted"}`}
          >
            {level}
          </span>
        ))}
      </div>
    </div>
  );
}

export type ToneStatus = "original" | "rewriting" | "rewritten" | "error";

export function StatusLine({ status, settingsText, model, labels, onRetry }: {
  status: ToneStatus;
  settingsText: string;
  model: string;
  labels: ToneTunerLabels;
  onRetry: () => void;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-[13px] leading-[19px] text-secondary">
      {status === "original" && <PenLine size={14} aria-hidden="true" className="shrink-0 text-muted" />}
      {status === "rewriting" && (
        <LoaderCircle size={14} aria-hidden="true" className="shrink-0 animate-spin" style={{ color: ACCENT_TEXT }} />
      )}
      {status === "rewritten" && <Check size={14} aria-hidden="true" className="shrink-0 text-tone-green" />}
      {status === "error" && <CircleAlert size={14} aria-hidden="true" className="shrink-0 text-tone-rose" />}
      <span className="truncate">
        {status === "original" && labels.originalDraft}
        {status === "rewriting" && labels.rewriting.replace("{model}", model)}
        {status === "rewritten" && (
          <>
            {labels.rewritten}
            <span className="text-muted @max-[520px]:hidden">{" "}{settingsText}</span>
          </>
        )}
        {status === "error" && labels.couldntRewrite}
      </span>
      {status === "error" && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-control px-1 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          style={{ color: ACCENT_TEXT }}
        >
          {labels.retry}
        </button>
      )}
    </div>
  );
}

export function ChangesSwitch({ checked, onChange, labels }: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  labels: ToneTunerLabels;
}) {
  return (
    <Switch.Root
      checked={checked}
      onCheckedChange={onChange}
      aria-label={labels.highlightChanges}
      className="flex h-[38px] items-center gap-3 text-[13px] text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span
        className="flex h-6 w-[42px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-200"
        style={{ backgroundColor: checked ? ACCENT : "var(--control-track)" }}
      >
        <Switch.Thumb
          className={`size-[18px] rounded-full bg-control-thumb shadow-resting transition-transform duration-200 ${
            checked ? "translate-x-[18px] rtl:-translate-x-[18px]" : ""
          }`}
        />
      </span>
      {labels.changes}
    </Switch.Root>
  );
}

export function CopyButton({ state, onCopy, labels }: {
  state: "idle" | "copied" | "failed";
  onCopy: () => void;
  labels: ToneTunerLabels;
}) {
  const options = [
    { key: "idle", text: labels.copy },
    { key: "copied", text: labels.copied },
    { key: "failed", text: labels.copyFailed },
  ] as const;
  return (
    <button
      type="button"
      aria-label={labels.copy}
      onClick={onCopy}
      className="flex h-8 items-center gap-2 rounded-[13px] border border-border bg-surface px-3 text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {state === "copied"
        ? <Check size={14} aria-hidden="true" className="text-tone-green" />
        : <Copy size={14} aria-hidden="true" />}
      <span className="grid" aria-hidden="true">
        {options.map((option) => (
          <span
            key={option.key}
            className={`col-start-1 row-start-1 whitespace-nowrap transition-opacity duration-150 ${
              state === option.key ? "opacity-100" : "opacity-0"
            }`}
          >
            {option.text}
          </span>
        ))}
      </span>
    </button>
  );
}
