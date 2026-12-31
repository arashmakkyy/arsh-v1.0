import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { cn } from "./cn";
import { clampThreshold, money } from "./logic";
import type { Derived } from "./logic";
import { ELLIPSIS, FOCUS, META } from "./parts";
import type { SpendAlertLabels, SpendPeriod } from "./types";

interface BarProps {
  threshold: number;
  markers: number[];
  spend: number;
  derived: Derived;
  period: SpendPeriod;
  currency: string;
  labels: SpendAlertLabels;
  onThreshold: (value: number) => void;
}

export function SpendBar({ threshold, markers, spend, derived, period, currency, labels, onThreshold }: BarProps) {
  const reduced = useReducedMotion();
  const railRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const el = railRef.current;
    if (!el || reduced) {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!revealed || reduced) return;
    const id = setTimeout(() => setSettled(true), 760);
    return () => clearTimeout(id);
  }, [revealed, reduced]);

  const valueFromPointer = (clientX: number) => {
    const rect = railRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return threshold;
    let pct = ((clientX - rect.x) / rect.width) * 100;
    for (const marker of markers) if (Math.abs(pct - marker) <= 2) pct = marker;
    return clampThreshold(pct);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    onThreshold(valueFromPointer(event.clientX));
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging) onThreshold(valueFromPointer(event.clientX));
  };
  const stopDrag = () => setDragging(false);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 1;
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = threshold + step;
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = threshold - step;
    else if (event.key === "Home") next = 10;
    else if (event.key === "End") next = 100;
    else if (event.key === "PageUp") next = markers.find((m) => m > threshold) ?? 100;
    else if (event.key === "PageDown") next = [...markers].reverse().find((m) => m < threshold) ?? 10;
    if (next !== null) {
      event.preventDefault();
      onThreshold(clampThreshold(next));
    }
  };

  const clip = (pct: number) => `inset(0 ${100 - Math.min(100, Math.max(0, pct))}% 0 0 round 999px)`;
  const fillStyle = (pct: number) => ({
    clipPath: revealed ? clip(pct) : clip(0),
    transition: reduced ? undefined : `clip-path ${settled ? "0.16s" : revealed ? "0.72s" : "0s"} cubic-bezier(0.22,1,0.36,1)`,
  });
  const overPct = Math.max(0, Math.min(derived.spendPct, 100) - threshold);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] leading-[18.85px] font-medium">{labels.alertAt}</span>
        <span className={cn("flex items-center gap-1.5 text-[13px] leading-[18.85px] text-secondary")}>
          <bdi dir="ltr" className="font-medium text-foreground">
            {threshold}%
          </bdi>
          <span aria-hidden="true" className={META}>
            ·
          </span>
          <bdi dir="ltr">{money(derived.thresholdAmount, currency)}</bdi>
        </span>
      </div>

      <div className="flex flex-col gap-1.5 pt-0.5">
        <div
          ref={railRef}
          dir="ltr"
          className="relative h-7 touch-pan-y"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
        >
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-control-track">
            <span aria-hidden="true" className="absolute inset-0 rounded-full bg-(--sa-forecast)" style={fillStyle(derived.forecastPct)} />
            <span aria-hidden="true" className="absolute inset-0 rounded-full bg-(--sa-accent)" style={fillStyle(derived.spendPct)} />
            {overPct > 0 && (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 rounded-full bg-tone-amber"
                style={{ insetInlineStart: `${threshold}%`, width: `${overPct}%` }}
              />
            )}
            {markers
              .filter((m) => m < 100)
              .map((m) => (
                <span
                  key={m}
                  aria-hidden="true"
                  className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-surface"
                  style={{ insetInlineStart: `${m}%` }}
                />
              ))}
          </div>
          <div
            role="slider"
            tabIndex={0}
            aria-label={labels.alertAt}
            aria-valuemin={10}
            aria-valuemax={100}
            aria-valuenow={threshold}
            aria-valuetext={`${threshold}%, ${money(derived.thresholdAmount, currency)}`}
            onKeyDown={onKeyDown}
            className={cn(
              "absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full bg-control-thumb shadow-(--control-thumb-shadow) active:cursor-grabbing",
              FOCUS,
            )}
            style={{
              insetInlineStart: `${threshold}%`,
              transition: dragging || reduced ? undefined : "inset-inline-start 0.16s cubic-bezier(0.22,1,0.36,1)",
            }}
          />
        </div>

        <div dir="ltr" className="relative h-[18px]">
          {markers.map((marker) => (
            <button
              key={marker}
              type="button"
              aria-label={`${labels.alertAt} ${marker}%`}
              onClick={() => onThreshold(clampThreshold(marker))}
              className={cn(
                "absolute top-0 flex h-[22px] cursor-pointer items-center justify-center rounded-[13px] px-0.5 text-[12px] leading-[18px]",
                marker === threshold ? "font-medium text-(--sa-accent)" : META,
                FOCUS,
              )}
              style={{
                insetInlineStart: `${marker}%`,
                transform: marker >= 100 ? "translateX(-100%)" : "translateX(-50%)",
              }}
            >
              {marker}%
            </button>
          ))}
        </div>
      </div>

      <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] leading-[17.4px] @max-[440px]:flex-col @max-[440px]:items-start", META)}>
        <span className="flex min-w-0 items-center gap-1.5">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-[2px] bg-(--sa-accent)" />
          <bdi dir="ltr" className={ELLIPSIS}>
            {labels.spent} {money(spend, currency, true)}
          </bdi>
        </span>
        <span className="flex min-w-0 items-center gap-1.5">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-[2px] bg-(--sa-forecast)" />
          <bdi dir="ltr" className={ELLIPSIS}>
            {labels.forecast} {money(derived.forecast, currency)} by {period.short} {period.days}
          </bdi>
        </span>
        <span className="ms-auto shrink-0 @max-[440px]:hidden">
          <bdi dir="ltr">
            {derived.usedPct}% {labels.usedSuffix}
          </bdi>
        </span>
      </div>
    </div>
  );
}
