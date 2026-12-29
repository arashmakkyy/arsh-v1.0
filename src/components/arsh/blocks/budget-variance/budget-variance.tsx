import { useMemo, useRef, useState } from "react";
import { Header, Legend } from "./parts";
import { sentence } from "./format";
import { AmountCells, ChartCell, GRID, OfLine, VarianceBlock, type RowFigures } from "./rows";
import { DepartmentRow } from "./department";
import { budgetDepartments, budgetPeriods } from "./sample-data";
import { DEFAULT_LABELS, type BudgetVarianceProps } from "./types";

export function BudgetVariance({
  departments = budgetDepartments,
  periods = budgetPeriods,
  defaultPeriod,
  defaultExpanded = "engineering",
  ranges = [0.9, 1.1],
  onPlanThreshold = 0.005,
  currency = "$",
  title = "Budget vs actual",
  description,
  onPeriodChange,
  onDepartmentToggle,
  labels: labelOverrides,
  className,
}: BudgetVarianceProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const [periodId, setPeriodId] = useState(defaultPeriod ?? periods[0]?.id ?? "");
  const [expanded, setExpanded] = useState<string | null>(defaultExpanded);
  const [announcement, setAnnouncement] = useState("");
  const [focusIndex, setFocusIndex] = useState(0);
  const deptRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const period = periods.find((p) => p.id === periodId) ?? periods[0];

  const figures = useMemo(() => {
    const sum = (rows: RowFigures[]): RowFigures => ({
      actual: rows.reduce((s, r) => s + r.actual, 0),
      budget: rows.reduce((s, r) => s + r.budget, 0),
    });
    const byDept = departments.map((dept) =>
      sum(
        dept.lines.map((l) => ({
          actual: l.actual[periodId] ?? 0,
          budget: l.budget[periodId] ?? 0,
        })),
      ),
    );
    return { byDept, total: sum(byDept) };
  }, [departments, periodId]);

  const scale = useMemo(() => {
    let max = 0;
    for (const dept of departments)
      for (const l of dept.lines)
        for (const p of periods) {
          const b = l.budget[p.id] ?? 0;
          if (b > 0) max = Math.max(max, (l.actual[p.id] ?? 0) / b);
        }
    return Math.max(1.2, Math.ceil(max * 10) / 10);
  }, [departments, periods]);

  const changePeriod = (id: string) => {
    if (id === periodId) return;
    setPeriodId(id);
    onPeriodChange?.(id);
    const next = periods.find((p) => p.id === id);
    if (next) {
      const total: RowFigures = {
        actual: departments.reduce(
          (s, d) => s + d.lines.reduce((a, l) => a + (l.actual[id] ?? 0), 0),
          0,
        ),
        budget: departments.reduce(
          (s, d) => s + d.lines.reduce((a, l) => a + (l.budget[id] ?? 0), 0),
          0,
        ),
      };
      setAnnouncement(
        `${labels.showing} ${next.description}. ${sentence(labels.total, total.actual, total.budget, next.phrase, currency, onPlanThreshold, labels)}`,
      );
    }
  };

  const toggle = (id: string) => {
    const open = expanded !== id;
    if (expanded && expanded !== id) onDepartmentToggle?.(expanded, false);
    setExpanded(open ? id : null);
    onDepartmentToggle?.(id, open);
  };

  const onDeptKey = (e: React.KeyboardEvent, index: number) => {
    const last = departments.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowDown") next = Math.min(index + 1, last);
    else if (e.key === "ArrowUp") next = Math.max(index - 1, 0);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next !== null) {
      e.preventDefault();
      setFocusIndex(next);
      deptRefs.current[next]?.focus();
    }
  };

  const axisTicks = [0, 0.5, 1];
  const axis = (
    <span className="relative block h-4 text-xs text-muted tabular-nums">
      {axisTicks.map((t) => (
        <span
          key={t}
          className="absolute top-0 leading-4"
          style={{
            insetInlineStart: `${(t / scale) * 100}%`,
            transform: t === 0 ? undefined : "translateX(-50%)",
          }}
        >
          {Math.round(t * 100)}%
        </span>
      ))}
    </span>
  );

  return (
    <section className={`@container w-full text-[13px] text-foreground ${className ?? ""}`}>
      <div className="flex flex-col gap-4 px-4 pt-4 pb-5 @min-[760px]:gap-5 @min-[760px]:px-5">
        <Header
          title={title}
          description={description ?? period?.description}
          periods={periods}
          periodId={periodId}
          labels={labels}
          onChange={changePeriod}
        />

        <div>
          <div className={`${GRID} px-3 pb-[15px] text-xs text-muted @min-[760px]:pb-1.5`}>
            <span className="hidden @min-[760px]:block">{labels.department}</span>
            <span className="col-span-full block @min-[760px]:col-span-1">{axis}</span>
            <span className="hidden @min-[760px]:block">{labels.actual}</span>
            <span className="hidden @min-[760px]:block">{labels.budget}</span>
            <span className="hidden text-end @min-[760px]:block">{labels.variance}</span>
            <span className="hidden @min-[760px]:block" />
          </div>

          <div className={`${GRID} gap-y-[10px] border-b border-border-subtle px-3 py-3 @min-[760px]:py-[14px]`}>
            <span className="block min-w-0">
              <span className="block text-[13px] leading-[1.45] font-medium">
                <bdi>{labels.total}</bdi>
              </span>
              <span className="hidden text-xs leading-[1.45] text-muted @min-[760px]:block">
                <bdi>{labels.departments(departments.length)}</bdi>
              </span>
              <span className="@min-[760px]:hidden">
                <OfLine figures={figures.total} currency={currency} labels={labels} />
              </span>
            </span>
            <ChartCell figures={figures.total} scale={scale} ranges={ranges} size="total" />
            <AmountCells figures={figures.total} currency={currency} size="total" />
            <VarianceBlock
              figures={figures.total}
              currency={currency}
              threshold={onPlanThreshold}
              labels={labels}
              size="total"
            />
            <span className="hidden @min-[760px]:block" />
          </div>
          <p className="sr-only">
            {sentence(labels.total, figures.total.actual, figures.total.budget, period?.phrase ?? "", currency, onPlanThreshold, labels)}
          </p>

          <ul className="mt-[9px] flex flex-col gap-[2px] @min-[760px]:mt-1.5">
            {departments.map((dept, di) => (
              <DepartmentRow
                key={dept.id}
                dept={dept}
                index={di}
                figures={figures.byDept[di] ?? { actual: 0, budget: 0 }}
                open={expanded === dept.id}
                periodId={periodId}
                phrase={period?.phrase ?? ""}
                scale={scale}
                ranges={ranges}
                currency={currency}
                threshold={onPlanThreshold}
                labels={labels}
                tabIndex={focusIndex === di ? 0 : -1}
                buttonRef={(el) => {
                  deptRefs.current[di] = el;
                }}
                onToggle={() => toggle(dept.id)}
                onFocus={() => setFocusIndex(di)}
                onKeyDown={(e) => onDeptKey(e, di)}
              />
            ))}
          </ul>

          <Legend labels={labels} ranges={ranges} />
        </div>
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </section>
  );
}
