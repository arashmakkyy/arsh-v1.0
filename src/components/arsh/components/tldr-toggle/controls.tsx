import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import type { TldrLabels, TldrLength, TldrMode } from "./types";
import { ACCENT_FILL, ACCENT_TEXT, RollingValue } from "./header";

const MODES: TldrMode[] = ["full", "summary", "points"];

export function ModeSwitch({
  mode,
  labels,
  onChange,
}: {
  mode: TldrMode;
  labels: TldrLabels;
  onChange: (mode: TldrMode) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const text: Record<TldrMode, string> = {
    full: labels.full,
    summary: labels.summary,
    points: labels.keyPoints,
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const index = MODES.indexOf(mode);
    let next: number | null = null;
    if (event.key === "ArrowRight") next = index + (rtl ? -1 : 1);
    if (event.key === "ArrowLeft") next = index + (rtl ? 1 : -1);
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = MODES.length - 1;
    if (next === null) return;
    event.preventDefault();
    const clamped = Math.max(0, Math.min(MODES.length - 1, next));
    onChange(MODES[clamped]!);
    refs.current[clamped]?.focus();
  };
  return (
    <div
      role="group"
      aria-label={labels.modeGroup}
      onKeyDown={onKeyDown}
      className="flex w-fit rounded-[14px] border border-border bg-surface-muted p-[3px]"
    >
      <div className="flex gap-0.5">
        {MODES.map((item, index) => {
          const selected = item === mode;
          return (
            <button
              key={item}
              ref={(element) => {
                refs.current[index] = element;
              }}
              type="button"
              aria-pressed={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(item)}
              className={`relative h-[30px] rounded-[10px] px-3 text-[13px] font-medium leading-none outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                selected ? "" : "text-muted hover:text-foreground"
              }`}
              style={selected ? { color: ACCENT_TEXT } : undefined}
            >
              {selected ? (
                <motion.span
                  layoutId="tldr-mode-pill"
                  className="pointer-events-none absolute inset-0 rounded-[10px] border border-border-subtle shadow-resting"
                  style={{
                    background: "light-dark(var(--surface), var(--background))",
                  }}
                  transition={{ type: "spring", visualDuration: 0.26, bounce: 0 }}
                />
              ) : null}
              <span className="relative">{text[item]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function LengthSlider({
  length,
  mode,
  labels,
  onPreview,
  onCommit,
}: {
  length: TldrLength;
  mode: TldrMode;
  labels: TldrLabels;
  onPreview: (length: TldrLength) => void;
  onCommit: (length: TldrLength) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [preview, setPreview] = useState<TldrLength | null>(null);
  const value = preview ?? length;
  const disabled = mode === "full";
  const valueText =
    mode === "points"
      ? labels.points(value + 2)
      : labels.targetWords([35, 60, 85, 100, 130][value - 1]!);

  const fromPointer = (clientX: number): TldrLength => {
    const rect = trackRef.current!.getBoundingClientRect();
    const rtl = getComputedStyle(trackRef.current!).direction === "rtl";
    let ratio = (clientX - rect.left - 11) / (rect.width - 22);
    if (rtl) ratio = 1 - ratio;
    return Math.max(1, Math.min(5, Math.round(ratio * 4) + 1)) as TldrLength;
  };

  useEffect(() => {
    if (preview === null) return;
    onPreview(preview);
  }, [onPreview, preview]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (disabled) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next: number | null = null;
    if (event.key === "ArrowRight") next = length + (rtl ? -1 : 1);
    if (event.key === "ArrowLeft") next = length + (rtl ? 1 : -1);
    if (event.key === "ArrowUp") next = length + 1;
    if (event.key === "ArrowDown") next = length - 1;
    if (event.key === "Home") next = 1;
    if (event.key === "End") next = 5;
    if (next === null) return;
    event.preventDefault();
    onCommit(Math.max(1, Math.min(5, next)) as TldrLength);
  };

  const percent = ((value - 1) / 4) * 100;
  return (
    <div className="grid w-[220px] max-[520px]:w-full">
      <div className="flex h-[19px] items-center justify-between gap-4">
        <span className="text-[13px] font-medium leading-none text-foreground">
          {labels.length}
        </span>
        <span className="text-[13px] leading-none text-secondary">
          <span className="sr-only">{valueText}</span>
          <RollingValue value={valueText} />
        </span>
      </div>
      <div
        ref={trackRef}
        role="slider"
        aria-label={labels.length}
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={value}
        aria-valuetext={valueText}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          if (disabled) return;
          draggingRef.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          setPreview(fromPointer(event.clientX));
        }}
        onPointerMove={(event) => {
          if (draggingRef.current) setPreview(fromPointer(event.clientX));
        }}
        onPointerUp={(event) => {
          if (!draggingRef.current) return;
          draggingRef.current = false;
          const next = fromPointer(event.clientX);
          setPreview(null);
          onCommit(next);
        }}
        className={`relative h-[38px] touch-none outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          disabled ? "cursor-default" : "cursor-pointer"
        }`}
      >
        <span className="absolute inset-x-[11px] top-1/2 h-[4px] -translate-y-1/2 rounded-full bg-control-track" />
        <span
          className="absolute start-[11px] top-1/2 h-[4px] -translate-y-1/2 rounded-full transition-[width] duration-200"
          style={{
            width: `calc((100% - 22px) * ${percent / 100} + 11px)`,
            background: ACCENT_FILL,
            opacity: disabled ? 0.35 : 1,
          }}
        />
        {[0, 1, 2, 3, 4].map((tick) => (
          <span
            key={tick}
            className="absolute top-1/2 size-[3px] -translate-y-1/2 rounded-full bg-border-strong"
            style={{ insetInlineStart: `calc(11px + (100% - 22px) * ${tick / 4} - 1.5px)` }}
          />
        ))}
        <span
          className="absolute top-1/2 size-[22px] -translate-y-1/2 rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)] transition-[inset-inline-start] duration-200"
          style={{ insetInlineStart: `calc((100% - 22px) * ${percent / 100})` }}
        />
      </div>
    </div>
  );
}

