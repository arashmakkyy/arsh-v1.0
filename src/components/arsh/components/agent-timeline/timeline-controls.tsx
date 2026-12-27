"use client";

import { useRef } from "react";
import type { KeyboardEvent } from "react";
import { CircleX, CornerDownRight, RotateCcw } from "lucide-react";
import { cn } from "./cn";
import { styles } from "./agent-timeline.classes";
import type { AgentTimelineLabels } from "./labels";

export interface TimelineControlsProps {
  labels: AgentTimelineLabels;
  playing: boolean;
  finished: boolean;
  live: boolean;
  speed: number;
  speedOptions: number[];
  rtl: boolean;
  onToggle: () => void;
  onRestart: () => void;
  onSpeedChange: (value: number) => void;
}

export function TimelineControls({
  labels,
  playing,
  finished,
  live,
  speed,
  speedOptions,
  rtl,
  onToggle,
  onRestart,
  onSpeedChange,
}: TimelineControlsProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const primaryLabel = finished ? labels.replay : playing ? labels.pause : labels.play;
  const selectedIndex = speedOptions.findIndex((option) => Math.abs(option - speed) < 0.001);
  const tabStop = selectedIndex >= 0 ? selectedIndex : 0;

  const selectSpeed = (next: number) => {
    const option = speedOptions[next];
    if (option === undefined) return;
    onSpeedChange(option);
    groupRef.current
      ?.querySelector<HTMLButtonElement>(`[data-at-speed="${next}"]`)
      ?.focus({ preventScroll: true });
  };

  const handleSpeedKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const count = speedOptions.length;
    if (count === 0) return;
    const current = selectedIndex >= 0 ? selectedIndex : 0;
    let next = -1;
    if (event.key === "ArrowRight") next = rtl ? (current - 1 + count) % count : (current + 1) % count;
    else if (event.key === "ArrowLeft") next = rtl ? (current + 1) % count : (current - 1 + count) % count;
    else if (event.key === "ArrowDown") next = (current + 1) % count;
    else if (event.key === "ArrowUp") next = (current - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    if (next < 0) return;
    event.preventDefault();
    selectSpeed(next);
  };

  return (
    <footer className={styles.footer}>
      {live ? null : (
        <div className={styles.controls}>
          <button
            type="button"
            className={cn(styles.button, styles.buttonSecondary)}
            onClick={onToggle}
            aria-label={primaryLabel}
          >
            <span className={styles.glyph} data-playing={playing ? "true" : undefined} aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.glyphPlay}
                aria-hidden="true"
              >
                <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
              </svg>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.glyphPause}
                aria-hidden="true"
              >
                <rect x="14" y="3" width="5" height="18" rx="1" />
                <rect x="5" y="3" width="5" height="18" rx="1" />
              </svg>
            </span>
          </button>
          <button
            type="button"
            className={cn(styles.button, styles.buttonGhost)}
            onClick={onRestart}
            aria-label={labels.restart}
            title={labels.restart}
          >
            <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>

          {speedOptions.length > 1 ? (
            <div
              ref={groupRef}
              role="group"
              aria-label={labels.speed}
              className={styles.segmented}
              onKeyDown={handleSpeedKeys}
            >
              {speedOptions.map((option, index) => {
                const checked = Math.abs(option - speed) < 0.001;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={checked}
                    tabIndex={tabStop === index ? 0 : -1}
                    data-at-speed={index}
                    onClick={() => onSpeedChange(option)}
                    className={cn(styles.segment, checked ? styles.segmentOn : styles.segmentOff)}
                  >
                    {checked ? <span className={styles.segmentSelection} aria-hidden="true" /> : null}
                    <span className={styles.segmentLabel}>{labels.speedValue(option)}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      )}

      <ul className={styles.legend} aria-label={labels.legendLabel}>
        <li>
          <span className={styles.swatch} data-kind="thinking" aria-hidden="true" />
          {labels.legend.thinking}
        </li>
        <li>
          <span className={styles.swatch} data-kind="tool" aria-hidden="true" />
          {labels.legend.tool}
        </li>
        <li>
          <span className={styles.swatch} data-kind="waiting" aria-hidden="true" />
          {labels.legend.waiting}
        </li>
        <li>
          <CornerDownRight
            className={styles.legendIcon}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {labels.legend.handoff}
        </li>
        <li>
          <CircleX className={styles.legendFailed} strokeWidth={1.75} aria-hidden="true" />
          {labels.legend.failed}
        </li>
      </ul>
    </footer>
  );
}
