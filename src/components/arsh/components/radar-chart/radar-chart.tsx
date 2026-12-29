import { useRef } from "react";
import { tooltipPos } from "./geometry";
import { RadarLegend, RadarSrData, RadarTooltip, formatDefault } from "./parts";
import { DEFAULT_LABELS, type RadarChartProps } from "./types";
import { useRadar } from "./use-radar";
import { RadarWeb } from "./web";

export function RadarChart({
  axes,
  series: allSeries,
  label,
  max = 100,
  rings = 4,
  size = 320,
  formatValue,
  activeAxis,
  onActiveAxisChange,
  legend = true,
  emptyLabel = "No data",
  labels: labelOverrides,
  ref,
  className,
}: RadarChartProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const series = allSeries.slice(0, 3);
  const format = formatValue ?? ((value: number) => formatDefault(value));
  const radar = useRadar(axes, series, max, size, activeAxis, onActiveAxisChange);
  const { layout, dirs, activeIndex } = radar;
  const draggingRef = useRef(false);
  const empty = axes.length < 3 || series.length === 0;
  const active = activeIndex === null ? null : axes[activeIndex];
  const tooltipHeight = 37.4 + 22.9 * series.length;
  const names = series.map((s) => s.label).join(" and ");

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!axes.length) return;
    const current = activeIndex ?? 0;
    const step = (delta: number) =>
      radar.setActive((current + delta + axes.length) % axes.length);
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        step(radar.rtl && event.key === "ArrowRight" ? -1 : 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        step(radar.rtl && event.key === "ArrowLeft" ? 1 : -1);
        break;
      case "Home":
        event.preventDefault();
        radar.setActive(0);
        break;
      case "End":
        event.preventDefault();
        radar.setActive(axes.length - 1);
        break;
      case "Escape":
        radar.setActive(null);
        break;
    }
  };

  return (
    <figure ref={ref} className={`@container w-full min-w-0 ${className ?? ""}`}>
      <div className="flex flex-col gap-4">
        <div
          ref={radar.stageRef}
          role="group"
          tabIndex={empty ? undefined : 0}
          aria-roledescription={labels.roleDescription}
          aria-label={`${label}, ${names}. ${labels.instructions}`}
          onKeyDown={onKeyDown}
          onFocus={() => {
            if (activeIndex === null && axes.length) radar.setActive(0);
          }}
          onPointerMove={(event) => {
            if (event.pointerType === "mouse" || draggingRef.current) {
              radar.pointerAxis(event.clientX, event.clientY);
            }
          }}
          onPointerDown={(event) => {
            draggingRef.current = true;
            radar.pointerAxis(event.clientX, event.clientY);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerLeave={() => {
            draggingRef.current = false;
            radar.setActive(null);
          }}
          className="relative w-full touch-pan-y outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          style={{ height: layout.height }}
        >
          {empty ? (
            <p className="absolute inset-0 grid place-items-center text-sm text-muted">
              {emptyLabel}
            </p>
          ) : (
            <>
              <RadarWeb
                axes={axes}
                series={series}
                rings={rings}
                layout={layout}
                dirs={dirs}
                activeIndex={activeIndex}
                focusSlot={radar.focusSlot}
                pathRefs={radar.pathRefs}
                markerRefs={radar.markerRefs}
              />
              {active && activeIndex !== null ? (
                <RadarTooltip
                  axis={active}
                  series={series}
                  format={format}
                  pos={tooltipPos(
                    layout,
                    dirs[activeIndex] ?? { x: 0, y: -1 },
                    tooltipHeight,
                  )}
                />
              ) : null}
            </>
          )}
        </div>
        {legend && !empty ? (
          <RadarLegend
            series={series}
            focusSlot={radar.focusSlot}
            onHover={radar.setFocusSlot}
            onPin={radar.pinSlot}
          />
        ) : null}
      </div>
      <div aria-live="polite" className="sr-only">
        {active
          ? `${active.label}. ${series
              .map(
                (profile) =>
                  `${profile.label} ${format(profile.values[active.key] ?? 0, active)}`,
              )
              .join(", ")}`
          : ""}
      </div>
      {!empty ? (
        <RadarSrData
          label={label}
          axes={axes}
          series={series}
          measureLabel={labels.measure}
          format={format}
        />
      ) : null}
    </figure>
  );
}
