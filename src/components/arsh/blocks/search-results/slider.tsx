import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { monthLabel } from "./search";

export function EditedSlider({
  start,
  count,
  value,
  onChange,
}: {
  start: Date;
  count: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const max = count - 1;

  const fromPointer = (e: PointerEvent, thumb: 0 | 1) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rtl = getComputedStyle(trackRef.current as Element).direction === "rtl";
    const ratio = (e.clientX - rect.left) / rect.width;
    const v = Math.round((rtl ? 1 - ratio : ratio) * max);
    const next: [number, number] = [...value];
    next[thumb] =
      thumb === 0 ? Math.min(Math.max(v, 0), value[1]) : Math.max(Math.min(v, max), value[0]);
    onChange(next);
  };

  const onKey = (thumb: 0 | 1) => (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1
      : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!step && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const next: [number, number] = [...value];
    const target = e.key === "Home" ? 0 : e.key === "End" ? max : value[thumb] + step;
    next[thumb] =
      thumb === 0 ? Math.min(Math.max(target, 0), value[1]) : Math.max(Math.min(target, max), value[0]);
    onChange(next);
  };

  const thumb = (index: 0 | 1, label: string) => (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value[index]}
      aria-valuetext={monthLabel(start, value[index])}
      onKeyDown={onKey(index)}
      onPointerDown={(e) => {
        (e.target as Element).setPointerCapture(e.pointerId);
        fromPointer(e, index);
      }}
      onPointerMove={(e) => {
        if (e.buttons > 0) fromPointer(e, index);
      }}
      className="absolute top-1/2 z-10 size-[22px] -translate-y-1/2 cursor-grab rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)] outline-none focus-visible:ring-2 focus-visible:ring-focus active:cursor-grabbing"
      style={{ insetInlineStart: `calc((100% - 22px) * ${value[index] / max})` }}
    />
  );

  return (
    <div>
      <div className="flex items-baseline gap-[26px]">
        <span className="text-[13px] leading-[1.4] font-medium text-foreground">Edited</span>
        <span dir="ltr" className="text-[13px] leading-[1.4] text-secondary tabular-nums">
          {monthLabel(start, value[0])} – {monthLabel(start, value[1])}
        </span>
      </div>
      <div ref={trackRef} className="relative mt-0 h-10">
        <div className="absolute inset-x-[11px] top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-control-track" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-control-fill"
          style={{
            insetInlineStart: `calc(11px + (100% - 22px) * ${value[0] / max})`,
            width: `calc((100% - 22px) * ${(value[1] - value[0]) / max})`,
          }}
        />
        {thumb(0, "Edited after")}
        {thumb(1, "Edited before")}
      </div>
      <p className="mt-2 text-[12px] leading-[1.4] text-muted">Applies to docs and files</p>
    </div>
  );
}

