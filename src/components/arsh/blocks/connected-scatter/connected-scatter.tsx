import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Chart } from "./chart";
import { Legend, Segmented, Stats } from "./parts";
import { Scrubber } from "./scrubber";
import { useScatter } from "./use-scatter";
import { SERIES, X_AXIS, Y_AXIS } from "./sample-data";
import { DEFAULT_LABELS, type ConnectedScatterProps } from "./types";
const wholeDollars = (v: number) =>
  `$${Math.round(v).toLocaleString("en-US")}`;
export function ConnectedScatter({
  series = SERIES,
  defaultSeries,
  xAxis = X_AXIS,
  yAxis = Y_AXIS,
  targetRatio = 3,
  formatValue = wholeDollars,
  title = "CAC and LTV by channel",
  description,
  onMonthChange,
  labels: labelOverrides,
  className,
}: ConnectedScatterProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1262);
  const [rtl, setRtl] = useState(false);
  const chartHeight = width >= 900 ? 380 : width >= 560 ? 330 : 300;
  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setWidth(el.clientWidth);
      setRtl(getComputedStyle(el).direction === "rtl");
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { active, points, n, display, headT, month, hover, setHover, playing, settled, setSettled, announcement, changeSeries, togglePlay, pick, animateHead, settle, headRef, setHeadT } = useScatter({ series, defaultSeries, xAxis, yAxis, formatValue, onMonthChange, reduced, rootRef });
  const cur = display[month] ?? points[month];
  const first = points[0];
  const ratio = cur && cur.x !== 0 ? cur.y / cur.x : 0;
  const above = ratio >= targetRatio;
  const delta = (v: number, base: number) =>
    `${v - base < 0 ? "−" : "+"}${formatValue(Math.abs(v - base))} ${labels.vs} ${first?.label ?? ""}`;
  const desc =
    description ??
    `Monthly acquisition cost and ${yAxis.title.replace("12 month", "12-month")}.`;
  const hoverPt = hover !== null ? points[hover] : null;
  return (
    <section
      ref={rootRef}
      className={`@container grid gap-6 rounded-[24px] border border-border bg-surface p-4 min-[560px]:p-6 text-foreground ${className ?? ""}`}
      aria-label={title}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.075px]">
            <bdi dir="ltr">{title}</bdi>
          </h2>
          <p className="mt-[5px] text-[12px] @min-[300px]:whitespace-nowrap leading-[17.4px] tracking-[-0.065px] text-secondary">
            <bdi dir="ltr">{desc}</bdi>
          </p>
        </div>
        <Segmented series={series} activeId={active?.id ?? ""} onChange={changeSeries} />
      </header>
      <Stats
        cells={[
          {
            label: labels.month,
            value: cur?.label ?? "",
            sub: `${month + 1} ${labels.of} ${n}`,
          },
          {
            label: xAxis.name,
            value: cur ? formatValue(cur.x) : "",
            sub: cur && first ? delta(cur.x, first.x) : "",
          },
          {
            label: yAxis.name,
            value: cur ? formatValue(cur.y) : "",
            sub: cur && first ? delta(cur.y, first.y) : "",
          },
          {
            label: labels.ratio,
            value: `${ratio.toFixed(1)}x`,
            badge: {
              text: (above ? labels.aboveTarget : labels.belowTarget).replace(
                "{target}",
                String(targetRatio),
              ),
              above,
            },
          },
        ]}
      />
      <div className="grid gap-[7.6px]">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <span className="text-[12px] leading-[17.4px] tracking-[-0.065px] text-muted">
            <bdi dir="ltr">{yAxis.title}</bdi>
          </span>
          <Legend
            seriesName={active?.name ?? ""}
            xName={xAxis.name}
            targetRatio={targetRatio}
            labels={labels}
          />
        </div>
        <div ref={chartRef} className="relative">
          <Chart
            width={width}
            height={chartHeight}
            points={points}
            display={display}
            notes={active?.notes ?? []}
            xAxis={xAxis}
            yAxis={yAxis}
            targetRatio={targetRatio}
            headT={headT}
            hover={hover}
            settled={settled}
            rtl={rtl}
            formatValue={formatValue}
            labels={labels}
            onHover={setHover}
            onPick={pick}
          />
          {hoverPt && (
            <div
              role="tooltip"
              className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-[10px] border border-border bg-surface px-2.5 py-1.5 text-[12px] leading-[16px] whitespace-nowrap shadow-[var(--shadow-raised)]"
              style={{
                insetInlineStart: `${((hover ?? 0) / Math.max(1, n - 1)) * 100}%`,
                top: 0,
              }}
            >
              <bdi dir="ltr">
                {`${hoverPt.label} · ${xAxis.name} ${formatValue(hoverPt.x)} · ${yAxis.name} ${formatValue(hoverPt.y)}`}
              </bdi>
            </div>
          )}
        </div>
        <p className="text-end text-[12px] leading-[17.4px] tracking-[-0.065px] text-muted">
          <bdi dir="ltr">{xAxis.title}</bdi>
        </p>
      </div>
      <Scrubber
        points={points}
        headT={headT}
        month={month}
        playing={playing}
        labels={labels}
        rtl={rtl}
        valueText={
          cur
            ? `${cur.label}: ${xAxis.name} ${formatValue(cur.x)}, ${yAxis.name} ${formatValue(cur.y)}, ${ratio.toFixed(1)}x, ${above ? "above" : "below"} ${targetRatio}x target`
            : ""
        }
        onPlay={togglePlay}
        onScrub={(t) => {
          headRef.current = t;
          setHeadT(t);
          setSettled(true);
        }}
        onSettle={(t) => animateHead(Math.round(t), reduced ? 0 : 350, () => settle(t))}
        onKey={(index) => {
          setSettled(true);
          animateHead(index, reduced ? 0 : 300, () => settle(index));
        }}
      />
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
      <div className="sr-only">
        <table>
        <caption>
          {`${active?.name ?? ""}: ${xAxis.title} and ${yAxis.title} by month`}
        </caption>
        <thead>
          <tr>
            <th>{labels.month}</th>
            <th>{xAxis.name}</th>
            <th>{yAxis.name}</th>
            <th>Ratio</th>
          </tr>
        </thead>
        <tbody>
          {points.map((pt) => (
            <tr key={pt.label}>
              <td>{pt.label}</td>
              <td>{formatValue(pt.x)}</td>
              <td>{formatValue(pt.y)}</td>
              <td>{`${(pt.y / pt.x).toFixed(1)}x`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </section>
  );
}
