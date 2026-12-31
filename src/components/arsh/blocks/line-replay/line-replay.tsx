import { useEffect, useRef, useState } from "react";
import { Chart } from "./chart";
import { formatClock, formatCount, formatHour, MOMENTS, POINTS } from "./data";
import { interpolate, peakSoFar } from "./geometry";
import { Moments } from "./moments";
import { Legend, Readout, Transport, type ReadoutItem } from "./parts";
import type { LineReplayProps } from "./types";
import { useReplay } from "./use-replay";

export function LineReplay({
  data = POINTS,
  moments = MOMENTS,
  title = "Launch day",
  description = "People on site every five minutes on Tuesday 8 September 2026, Pacific time.",
  seriesLabel = "Launch day",
  baselineLabel = "Typical Tuesday",
  valueLabel = "On site",
  formatTime = formatClock,
  formatTick = formatHour,
  formatValue = formatCount,
  duration = 16,
  defaultSpeed = 1,
  defaultPosition = "end",
  autoPlay = false,
  onMomentReached,
  className = "",
}: LineReplayProps) {
  const rootRef = useRef<HTMLElement>(null);
  const t0 = data[0]?.time ?? 0;
  const t1 = data[data.length - 1]?.time ?? 1;
  const [rootW, setRootW] = useState(650);
  const compact = rootW < 560;
  const wide = rootW >= 1000;
  const hasBaseline = data.some((p) => p.baseline !== undefined);
  const { position, playing, speed, announce, setSpeed, toggle, jump, sliderKey, scrub } =
    useReplay({
      data,
      moments,
      t0,
      t1,
      duration,
      defaultSpeed,
      defaultPosition,
      autoPlay,
      formatTime,
      formatValue,
      onMomentReached,
      rootRef,
    });
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRootW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const value = interpolate(data, position, "value");
  const baseline = interpolate(data, position, "baseline");
  const peak = peakSoFar(data, position);
  const reached = moments.filter((m) => m.time <= position);
  const latest = reached[reached.length - 1];
  const versusLabel = `Versus ${baselineLabel.charAt(0).toLowerCase()}${baselineLabel.slice(1)}`;
  const readout: ReadoutItem[] = [
    { label: "Time", value: formatTime(position), minW: 67.5 },
    { label: valueLabel, value: formatValue(value), strong: true, minW: 49.5 },
    ...(hasBaseline
      ? [{ label: versusLabel, value: baseline ? `${(value / baseline).toFixed(1)}×` : "—" }]
      : []),
    {
      label: "Peak so far",
      value: `${formatValue(peak.value)} at ${formatTime(peak.time)}`,
      wide: true,
    },
  ];

  return (
    <section
      ref={rootRef}
      className={`@container overflow-hidden rounded-[24px] border border-border bg-surface text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground [--lr-accent:var(--accent)] dark:[--lr-accent:oklch(from_var(--accent)_calc(l_+_0.05)_c_h)] ${className}`}
    >
      <div className={wide ? "grid grid-cols-[minmax(0,1fr)_320px]" : "grid"}>
        <div className={`grid min-w-0 ${compact ? "gap-4 p-4" : "gap-5 p-6"}`}>
          <header className="flex flex-wrap items-start gap-x-6 gap-y-2">
            <div className={`min-w-0 flex-1 ${compact ? "basis-full" : ""}`}>
              <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.075px]">
                <bdi>{title}</bdi>
              </h2>
              <p className="mt-[4px] text-[12px] leading-[17.4px] text-secondary">
                <bdi>{description}</bdi>
              </p>
            </div>
            <Legend seriesLabel={seriesLabel} baselineLabel={baselineLabel} hasBaseline={hasBaseline} />
          </header>
          <Readout items={readout} compact={compact} />
          <Chart
            data={data}
            moments={moments}
            position={position}
            compact={compact}
            hasBaseline={hasBaseline}
            formatTime={formatTime}
            formatTick={formatTick}
            formatValue={formatValue}
            onScrub={scrub}
          />
          <Transport
            playing={playing}
            atEnd={position >= t1}
            compact={compact}
            fraction={(position - t0) / (t1 - t0 || 1)}
            moments={moments}
            t0={t0}
            t1={t1}
            speed={speed}
            sliderLabel="Replay position"
            valueNow={position}
            valueText={`${formatTime(position)}, ${formatValue(value)} ${valueLabel.toLowerCase()}`}
            onToggle={toggle}
            onScrubFraction={(f) => scrub(t0 + f * (t1 - t0))}
            onSliderKey={sliderKey}
            onSpeed={setSpeed}
          />
        </div>
        <Moments
          data={data}
          moments={moments}
          position={position}
          latestId={latest?.id}
          compact={compact}
          wide={wide}
          formatTime={formatTime}
          formatValue={formatValue}
          onJump={jump}
        />
      </div>
      <span aria-live="polite" className="sr-only">
        {announce}
      </span>
    </section>
  );
}
