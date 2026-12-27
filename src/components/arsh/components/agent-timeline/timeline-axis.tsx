"use client";

import { useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { styles } from "./agent-timeline.classes";
import { clamp, formatDuration, formatTick, roundTime } from "./format";
import { buildTicks } from "./geometry";
import type { AgentTimelineLabels } from "./labels";

export interface TimelineAxisProps {
  axisDuration: number;
  time: number;
  rtl: boolean;
  labels: AgentTimelineLabels;
  live: boolean;
  onSeek: (time: number) => void;
  onBeginScrub: () => void;
  onEndScrub: () => void;
}

export function TimelineAxis({
  axisDuration,
  time,
  rtl,
  labels,
  live,
  onSeek,
  onBeginScrub,
  onEndScrub,
}: TimelineAxisProps) {
  const knobRef = useRef<HTMLSpanElement>(null);
  const draggingRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const ticks = useMemo(() => buildTicks(axisDuration), [axisDuration]);
  const now = roundTime(clamp(time, 0, axisDuration));
  const valueText = labels.scrubberValue(formatDuration(now), formatDuration(axisDuration));

  const timeFromPointer = (clientX: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const ratio = rtl ? (rect.right - clientX) / rect.width : (clientX - rect.left) / rect.width;
    return clamp(ratio, 0, 1) * axisDuration;
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (live || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    knobRef.current?.focus({ preventScroll: true });
    draggingRef.current = true;
    setDragging(true);
    onBeginScrub();
    onSeek(timeFromPointer(event.clientX, event.currentTarget));
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    onSeek(timeFromPointer(event.clientX, event.currentTarget));
  };

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    onEndScrub();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (live) return;
    const step = event.shiftKey ? 5 : 0.5;
    const direction = rtl ? -1 : 1;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = time + step * direction;
        break;
      case "ArrowLeft":
        next = time - step * direction;
        break;
      case "ArrowUp":
        next = time + step;
        break;
      case "ArrowDown":
        next = time - step;
        break;
      case "PageUp":
        next = time + 5;
        break;
      case "PageDown":
        next = time - 5;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = axisDuration;
        break;
      default:
        return;
    }
    event.preventDefault();
    onSeek(clamp(next, 0, axisDuration));
  };

  return (
    <div
      className={styles.axis}
      data-live={live ? "true" : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
    >
      {ticks.map((tick) => {
        const seconds = String(Number(tick.toFixed(6)));
        return (
          <span
            key={tick}
            className={styles.tick}
            style={{ insetInlineStart: `calc(${seconds} / var(--axis) * 100%)` } as CSSProperties}
            aria-hidden="true"
          >
            {formatTick(tick)}
          </span>
        );
      })}
      {live ? (
        <span className={styles.knob} aria-hidden="true" />
      ) : (
        <span
          ref={knobRef}
          className={styles.knob}
          data-active={dragging ? "true" : undefined}
          role="slider"
          tabIndex={0}
          aria-label={labels.scrubber}
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={axisDuration}
          aria-valuenow={now}
          aria-valuetext={valueText}
          onKeyDown={handleKeyDown}
        />
      )}
    </div>
  );
}
