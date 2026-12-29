import { useId, useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { formatCount, nearestStop } from "./cost";
import { DigitReel } from "./rolling";
import type { LlmUsagePreset } from "./types";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function PresetControl({
  presets,
  activeId,
  disabled,
  onPick,
}: {
  presets: LlmUsagePreset[];
  activeId: string | null;
  disabled: boolean;
  onPick: (preset: LlmUsagePreset) => void;
}) {
  const uid = useId();
  const reduced = useReducedMotion();
  const groupRef = useRef<HTMLDivElement>(null);
  const segments = [...presets.map((p) => ({ id: p.id, label: p.label })), { id: "custom", label: "Custom" }];
  const activeIndex = Math.max(
    0,
    segments.findIndex((s) => s.id === activeId),
  );

  const onKeyDown = (event: KeyboardEvent) => {
    if (disabled) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next: number | null = null;
    if (event.key === "ArrowRight") next = activeIndex + (rtl ? -1 : 1);
    if (event.key === "ArrowLeft") next = activeIndex + (rtl ? 1 : -1);
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = presets.length - 1;
    if (next === null) return;
    event.preventDefault();
    const clamped = Math.min(presets.length - 1, Math.max(0, next));
    const preset = presets[clamped];
    if (!preset) return;
    onPick(preset);
    groupRef.current
      ?.querySelectorAll<HTMLButtonElement>("button")
      [clamped]?.focus();
  };

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label="Workload presets"
      onKeyDown={onKeyDown}
      className="inline-flex max-w-full self-start overflow-x-auto rounded-[14px] border border-border bg-surface-muted p-[3px]"
    >
      <div className="flex gap-[2px]">
        {segments.map((segment, index) => {
          const active = segment.id === activeId;
          const preset = presets.find((p) => p.id === segment.id);
          return (
            <button
              key={segment.id}
              type="button"
              aria-pressed={active}
              disabled={disabled}
              tabIndex={index === activeIndex ? 0 : -1}
              onClick={() => preset && onPick(preset)}
              className={`relative h-[30px] shrink-0 cursor-pointer rounded-[10px] px-3 text-[13px] font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed ${FOCUS} ${
                active ? "text-[var(--llm-accent)]" : "text-muted hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`${uid}-preset-pill`}
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                  className="absolute inset-0 rounded-[10px] bg-surface shadow-[0_1px_2px_oklch(0%_0_0/0.08),0_0_0_0.5px_oklch(0%_0_0/0.04)] dark:bg-background"
                />
              )}
              <span className="relative">{segment.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SliderField({
  label,
  stops,
  value,
  disabled,
  onChange,
}: {
  label: string;
  stops: number[];
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  const index = nearestStop(stops, value);
  const ratio = stops.length > 1 ? index / (stops.length - 1) : 0;
  const controlRef = useRef<HTMLDivElement>(null);

  const setFromPointer = (event: PointerEvent) => {
    const el = controlRef.current;
    if (!el || disabled) return;
    const rect = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl";
    const physical = (event.clientX - rect.left - 11) / Math.max(1, rect.width - 22);
    const logical = Math.min(1, Math.max(0, rtl ? 1 - physical : physical));
    const next = Math.round(logical * (stops.length - 1));
    if (stops[next] !== undefined && next !== index) onChange(stops[next]);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (disabled) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step = event.shiftKey ? 2 : 1;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = index + (rtl ? -step : step);
    if (event.key === "ArrowLeft") next = index + (rtl ? step : -step);
    if (event.key === "ArrowUp") next = index + step;
    if (event.key === "ArrowDown") next = index - step;
    if (event.key === "PageUp") next = index + 2;
    if (event.key === "PageDown") next = index - 2;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = stops.length - 1;
    if (next === null) return;
    event.preventDefault();
    const clamped = Math.min(stops.length - 1, Math.max(0, next));
    if (stops[clamped] !== undefined) onChange(stops[clamped]);
  };

  return (
    <div className="min-w-0">
      <div className="flex h-[18.85px] items-center justify-between gap-3 text-[13px] leading-none">
        <span className="font-medium">{label}</span>
        <DigitReel text={formatCount(value)} className="text-muted" />
      </div>
      <div
        ref={controlRef}
        className="relative h-[38px] touch-pan-y"
        onPointerDown={(event) => {
          if (disabled) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          setFromPointer(event);
        }}
        onPointerMove={(event) => {
          if (event.buttons > 0) setFromPointer(event);
        }}
      >
        <span className="absolute inset-x-[11px] top-1/2 h-1 -translate-y-1/2 rounded-full bg-foreground/10" />
        <span
          className="absolute start-[11px] top-1/2 h-1 -translate-y-1/2 rounded-full bg-[var(--llm-accent)]"
          style={{ width: `calc(${ratio} * (100% - 22px))` }}
        />
        <button
          type="button"
          role="slider"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={stops.length - 1}
          aria-valuenow={index}
          aria-valuetext={formatCount(value)}
          disabled={disabled}
          onKeyDown={onKeyDown}
          className={`absolute top-1/2 size-[22px] -translate-y-1/2 cursor-pointer rounded-full bg-control-thumb shadow-[0_0_0_0.5px_oklch(0%_0_0/0.07),0_1px_2px_oklch(0%_0_0/0.14),0_2px_6px_oklch(0%_0_0/0.06)] disabled:cursor-not-allowed ${FOCUS}`}
          style={{ insetInlineStart: `calc(${ratio} * (100% - 22px))` }}
        />
      </div>
    </div>
  );
}

export function CacheSwitch({
  checked,
  disabled,
  onChange,
}: {
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Cached input"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`flex h-[38px] cursor-pointer items-center gap-3 rounded-[10px] text-[13px] disabled:cursor-not-allowed ${FOCUS}`}
    >
      <span
        className={`relative h-6 w-[42px] shrink-0 rounded-full transition-colors duration-200 ${
          checked ? "bg-[var(--llm-accent)]" : "bg-control-track"
        }`}
      >
        <span
          className="absolute top-[3px] size-[18px] rounded-full bg-control-thumb shadow-[0_1px_2px_oklch(0%_0_0/0.18)] transition-[inset-inline-start] duration-200 ease-out"
          style={{ insetInlineStart: checked ? 21 : 3 }}
        />
      </span>
      <span>Cached input</span>
    </button>
  );
}
