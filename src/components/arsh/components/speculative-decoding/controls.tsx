"use client";

import * as Switch from "@radix-ui/react-switch";
import { useRef } from "react";

export function DraftSlider({
  value,
  disabled,
  label,
  valueLabel,
  onChange,
}: {
  value: number;
  disabled: boolean;
  label: string;
  valueLabel: string;
  onChange: (value: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pct = ((value - 2) / 6) * 100;
  const fromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rtl = getComputedStyle(trackRef.current!).direction === "rtl";
    const ratio = (clientX - rect.left) / rect.width;
    const value01 = rtl ? 1 - ratio : ratio;
    onChange(Math.max(2, Math.min(8, Math.round(2 + value01 * 6))));
  };
  return (
    <div className="w-full max-w-80 @max-[560px]:max-w-none">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[13px] font-medium text-(--foreground)">{label}</span>
        <span className="text-[13px] text-(--text-secondary) tabular-nums">
          <bdi dir="ltr">{value} {valueLabel}</bdi>
        </span>
      </div>
      <div
        ref={trackRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={2}
        aria-valuemax={8}
        aria-valuenow={value}
        aria-disabled={disabled || undefined}
        className="group relative flex h-[38px] cursor-pointer touch-none items-center outline-none focus-visible:ring-2 focus-visible:ring-(--focus-outline) rounded-full"
        onPointerDown={(event) => {
          if (disabled) return;
          (event.target as HTMLElement).setPointerCapture(event.pointerId);
          fromPointer(event.clientX);
        }}
        onPointerMove={(event) => {
          if (!disabled && event.buttons) fromPointer(event.clientX);
        }}
        onKeyDown={(event) => {
          if (disabled) return;
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
          const step = rtl ? -1 : 1;
          if (event.key === "ArrowRight") onChange(Math.min(8, Math.max(2, value + step)));
          else if (event.key === "ArrowLeft") onChange(Math.min(8, Math.max(2, value - step)));
          else if (event.key === "Home") onChange(2);
          else if (event.key === "End") onChange(8);
          else return;
          event.preventDefault();
        }}
      >
        <span className="absolute inset-x-[11px] h-1.5 rounded-full bg-(--border-strong) opacity-60" />
        <span
          className="absolute start-[11px] h-1.5 rounded-full"
          style={{ width: `calc((100% - 22px) * ${pct / 100})`, background: "var(--sd-target)" }}
        />
        <span
          className="absolute size-5 -translate-x-1/2 rounded-full border border-(--border) bg-white shadow-[0_1px_4px_rgb(0_0_0/0.18)] rtl:translate-x-1/2"
          style={{ insetInlineStart: `calc(11px + (100% - 22px) * ${pct / 100})` }}
        />
      </div>
    </div>
  );
}

export function CompareSwitch({
  checked,
  disabled,
  label,
  onChange,
}: {
  checked: boolean;
  disabled: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex h-[38px] cursor-pointer items-center gap-2.5">
      <Switch.Root
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
        aria-label={label}
        className="relative h-6 w-10 shrink-0 rounded-full bg-(--border-strong) transition-colors outline-none focus-visible:ring-2 focus-visible:ring-(--focus-outline) disabled:opacity-50 data-[state=checked]:bg-(--sd-target)"
      >
        <Switch.Thumb className="block size-[18px] translate-x-[3px] rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[19px] rtl:-translate-x-[3px] rtl:data-[state=checked]:-translate-x-[19px]" />
      </Switch.Root>
      <span className="text-[13px] text-(--foreground)">{label}</span>
    </label>
  );
}
