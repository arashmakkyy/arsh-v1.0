import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { sentence } from "./format";
import { motionTokens, pickTransition } from "./motion";
import {
  ACCENT_TEXT,
  AmountCells,
  ChartCell,
  Chevron,
  GRID,
  OfLine,
  OwnerAvatar,
  VarianceBlock,
  type RowFigures,
} from "./rows";
import type { BudgetDepartment, BudgetVarianceLabels } from "./types";

export interface DepartmentRowProps {
  dept: BudgetDepartment;
  index: number;
  figures: RowFigures;
  open: boolean;
  periodId: string;
  phrase: string;
  scale: number;
  ranges: [number, number];
  currency: string;
  threshold: number;
  labels: BudgetVarianceLabels;
  tabIndex: number;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onToggle: () => void;
  onFocus: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

export function DepartmentRow(props: DepartmentRowProps) {
  const {
    dept, index: di, figures: fig, open, periodId, phrase, scale, ranges,
    currency, threshold: onPlanThreshold, labels,
  } = props;
  const reduced = useReducedMotion();
  return (
    <li
      key={dept.id}
      className={`rounded-lg transition-colors ${
        open ? "bg-[color-mix(in_oklab,var(--accent)_7%,transparent)]" : ""
      }`}
    >
      <h3>
        <button
          ref={props.buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls={`budget-variance-lines-${dept.id}`}
          aria-label={sentence(dept.name, fig.actual, fig.budget, phrase, currency, onPlanThreshold, labels)}
          tabIndex={props.tabIndex}
          onFocus={props.onFocus}
          onClick={props.onToggle}
          onKeyDown={props.onKeyDown}
          className={`${GRID} min-h-[60px] w-full cursor-pointer gap-y-[10px] rounded-lg px-3 py-3 text-start transition-colors focus-visible:bg-[color-mix(in_oklab,var(--accent)_8%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent @min-[760px]:py-0 ${open ? "" : "hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]"}`}
        >
          <span className="flex min-w-0 items-center gap-3">
            <OwnerAvatar avatar={dept.owner.avatar} index={di} />
            <span className="min-w-0">
              <span
                className={`block text-[13px] leading-[1.1] font-medium ${open ? ACCENT_TEXT : ""}`}
              >
                <bdi>{dept.name}</bdi>
              </span>
              <span className="hidden text-xs leading-[1.1] text-muted @min-[760px]:block">
                <bdi>{dept.owner.name}</bdi>
              </span>
              <span className="@min-[760px]:hidden">
                <OfLine figures={fig} currency={currency} labels={labels} tight />
              </span>
            </span>
          </span>
          <ChartCell figures={fig} scale={scale} ranges={ranges} size="department" />
          <AmountCells figures={fig} currency={currency} size="department" />
          <VarianceBlock
            figures={fig}
            currency={currency}
            threshold={onPlanThreshold}
            labels={labels}
            size="department"
          />
          <Chevron open={open} />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`budget-variance-lines-${dept.id}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(
              reduced,
              motionTokens.spring.gentle,
              motionTokens.reduced.instant,
            )}
            className="overflow-hidden"
          >
            <div className="pt-1 pb-2.5">
              {dept.lines.map((l) => {
                const lf = {
                  actual: l.actual[periodId] ?? 0,
                  budget: l.budget[periodId] ?? 0,
                };
                return (
                  <div
                    key={l.id}
                    className={`${GRID} gap-y-2 px-3 py-2.5 @min-[760px]:h-[52px] @min-[760px]:py-0`}
                  >
                    <span className="block min-w-0 @min-[760px]:ps-10">
                      <span className="block text-[13px] leading-[1.45] text-secondary">
                        <bdi>{l.name}</bdi>
                      </span>
                      <span className="@min-[760px]:hidden">
                        <OfLine figures={lf} currency={currency} labels={labels} />
                      </span>
                    </span>
                    <ChartCell figures={lf} scale={scale} ranges={ranges} size="line" />
                    <AmountCells figures={lf} currency={currency} size="line" />
                    <VarianceBlock
                      figures={lf}
                      currency={currency}
                      threshold={onPlanThreshold}
                      labels={labels}
                      size="line"
                    />
                    <span className="hidden @min-[760px]:block" />
                    <span className="sr-only">
                      {sentence(l.name, lf.actual, lf.budget, phrase, currency, onPlanThreshold, labels)}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
