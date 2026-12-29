import { useMemo, useState } from "react";
import { Chart, type Cursor } from "./chart";
import { delta, MONTHS, rate, simulate, totalSize, weightedRate } from "./cohort-data";
import { Counter, CurveLegend, Delta, HeatLegend, Segmented } from "./parts";
import {
  DEFAULT_LABELS,
  type CohortRetentionProps,
  type CohortView,
} from "./types";

const pct = (n: number) => `${n.toFixed(1)}%`;
const count = (n: number) => Math.round(n).toLocaleString("en-US");

export function CohortRetention({
  segments = simulate(),
  defaultSegmentId,
  defaultView = "heatmap",
  labels: labelOverrides,
  className = "",
}: CohortRetentionProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const [segmentId, setSegmentId] = useState(defaultSegmentId ?? segments[0]!.id);
  const [view, setView] = useState<CohortView>(defaultView);
  const [cursor, setCursor] = useState<Cursor | null>(null);
  const segment = segments.find((s) => s.id === segmentId) ?? segments[0]!;

  const headline = useMemo(
    () => ({
      month1: weightedRate(segment, 0),
      month1Delta: delta(segment, 0),
      month6: weightedRate(segment, 5),
      month6Delta: delta(segment, 5),
      total: totalSize(segment),
    }),
    [segment],
  );

  const moveCursor = (row: number, col: number) => {
    const clampedRow = Math.max(0, Math.min(segment.cohorts.length - 1, row));
    const maxCol = segment.cohorts[clampedRow]!.retained.filter((v) => v != null).length - 1;
    setCursor({ row: clampedRow, col: Math.max(0, Math.min(maxCol, col)) });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const current = cursor ?? { row: 0, col: 0 };
    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        moveCursor(current.row, current.col + (rtl ? -1 : 1));
        break;
      case "ArrowLeft":
        e.preventDefault();
        moveCursor(current.row, current.col + (rtl ? 1 : -1));
        break;
      case "ArrowDown":
        e.preventDefault();
        moveCursor(current.row + 1, current.col);
        break;
      case "ArrowUp":
        e.preventDefault();
        moveCursor(current.row - 1, current.col);
        break;
      case "Home":
        e.preventDefault();
        moveCursor(current.row, 0);
        break;
      case "End":
        e.preventDefault();
        moveCursor(current.row, MONTHS - 1);
        break;
      case "Escape":
        setCursor(null);
        break;
    }
  };

  const kpis = [
    {
      label: labels.month1,
      value: <Counter value={headline.month1} format={pct} />,
      sub: <Delta value={headline.month1Delta} labels={labels} />,
    },
    {
      label: labels.month6,
      value: <Counter value={headline.month6} format={pct} />,
      sub: <Delta value={headline.month6Delta} labels={labels} />,
    },
    {
      label: labels.newWorkspaces,
      value: <Counter value={headline.total} format={count} />,
      sub: (
        <span className="text-xs leading-[1.45] text-muted">
          <bdi>{labels.signedUp}</bdi>
        </span>
      ),
    },
  ];

  const activeCohort = cursor ? segment.cohorts[cursor.row] : null;
  const liveText =
    cursor && activeCohort
      ? `${activeCohort.label} ${labels.cohortSuffix}, ${labels.month} ${cursor.col + 1}, ${rate(activeCohort, cursor.col)?.toFixed(1)}%`
      : "";

  return (
    <div className={`@container w-full ${className}`}>
      <section className="w-full text-[13px] leading-[1.45] text-foreground @min-[560px]:rounded-3xl @min-[560px]:border @min-[560px]:border-border @min-[560px]:bg-surface">
        <div className="flex flex-col gap-6 p-4 @min-[560px]:p-6">
          <header className="flex flex-col gap-3 @min-[560px]:flex-row @min-[560px]:items-start @min-[560px]:justify-between @min-[560px]:gap-x-6">
            <div>
              <h2 className="font-[Geist_Variable,Geist,sans-serif] text-[15px] leading-[1.1] font-medium tracking-[-0.03em]">
                <bdi>{labels.title}</bdi>
              </h2>
              <p className="mt-[2px] text-xs leading-[1.45] text-muted">
                <bdi>{labels.description}</bdi>
              </p>
            </div>
            <Segmented
              options={segments.map((s) => ({ id: s.id, label: s.label }))}
              value={segmentId}
              onChange={(id) => {
                setSegmentId(id);
                setCursor(null);
              }}
              label={labels.segmentGroup}
              layoutId="cohort-retention-segment"
            />
          </header>

          <dl className="grid grid-cols-1 gap-y-4 @min-[560px]:grid-cols-3 @min-[560px]:gap-y-0">
            {kpis.map((kpi, i) => (
              <div
                key={kpi.label}
                className={`flex items-start justify-between gap-4 @min-[560px]:flex-col @min-[560px]:justify-start @min-[560px]:gap-[2px] ${
                  i === 0
                    ? "@min-[560px]:pe-5"
                    : "@min-[560px]:border-s @min-[560px]:border-border-subtle @min-[560px]:ps-5 @min-[560px]:pe-5"
                }`}
              >
                <div className="flex flex-col gap-[2px] @min-[560px]:contents">
                  <dt className="text-[13px] font-medium text-secondary @min-[560px]:order-1">
                    <bdi>{kpi.label}</bdi>
                  </dt>
                  <dd className="@min-[560px]:order-3">{kpi.sub}</dd>
                </div>
                <dd className="text-xl leading-[1.25] font-medium tracking-[-0.005em] @min-[560px]:order-2">
                  {kpi.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3 @min-[560px]:flex-row @min-[560px]:items-start @min-[560px]:justify-between @min-[560px]:gap-x-4">
            <div className="order-2 @min-[560px]:order-1">
              {view === "heatmap" ? <HeatLegend labels={labels} /> : <CurveLegend labels={labels} />}
            </div>
            <div className="order-1 @min-[560px]:order-2">
              <Segmented
                options={[
                  { id: "heatmap" as const, label: labels.heatmap },
                  { id: "curves" as const, label: labels.curves },
                ]}
                value={view}
                onChange={setView}
                label={labels.viewGroup}
                layoutId="cohort-retention-view"
              />
            </div>
          </div>

          <div
            role="group"
            tabIndex={0}
            aria-label={labels.chartLabel}
            aria-describedby="cohort-retention-keys"
            onKeyDown={onKeyDown}
            onBlur={() => setCursor(null)}
            className="rounded-lg @min-[560px]:-mt-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Chart
              segment={segment}
              view={view}
              labels={labels}
              cursor={cursor}
              onCursor={setCursor}
            />
          </div>
          <p id="cohort-retention-keys" className="sr-only">
            {labels.keyboardHint}
          </p>
          <p aria-live="polite" className="sr-only">
            {liveText}
          </p>

          <div className="sr-only">
            <table>
            <caption>{labels.tableCaption}</caption>
            <thead>
              <tr>
                <th>{labels.tableCohort}</th>
                <th>{labels.tableWorkspaces}</th>
                {Array.from({ length: MONTHS }, (_, m) => (
                  <th key={m}>
                    {labels.tableMonth} {m + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {segment.cohorts.map((cohort) => (
                <tr key={cohort.label}>
                  <th>{cohort.label}</th>
                  <td>{cohort.size.toLocaleString("en-US")}</td>
                  {cohort.retained.map((_, m) => {
                    const value = rate(cohort, m);
                    return <td key={m}>{value == null ? labels.notMeasured : pct(value)}</td>;
                  })}
                </tr>
              ))}
              <tr>
                <th>{labels.average}</th>
                <td>{headline.total.toLocaleString("en-US")}</td>
                {Array.from({ length: MONTHS }, (_, m) => (
                  <td key={m}>{pct(weightedRate(segment, m))}</td>
                ))}
              </tr>
            </tbody>
          </table>
          </div>
        </div>
      </section>
    </div>
  );
}
