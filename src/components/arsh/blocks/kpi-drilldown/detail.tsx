import { X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DetailChart } from "./chart";
import { formatChange, formatValue, type Windows } from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import { ChangeBadge, Rolling, Segmented } from "./parts";
import type { BreakdownDimension, Kpi } from "./types";

export function KpiDetail({
  kpi,
  win,
  days,
  end,
  compare,
  dimensions,
  onClose,
}: {
  kpi: Kpi;
  win: Windows;
  days: number;
  end: string;
  compare: boolean;
  dimensions: BreakdownDimension[];
  onClose: () => void;
}) {
  const reduced = useReducedMotion();
  const [dim, setDim] = useState(dimensions[0]?.value ?? "plan");
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
  }, []);
  const rows = kpi.breakdowns[dim] ?? [];
  const dimLabel = dimensions.find((d) => d.value === dim)?.label ?? dim;
  const fade = pickTransition(reduced, {
    duration: motionTokens.duration.standard,
    ease: motionTokens.ease.standard,
  });

  return (
    <div className="px-4 pt-[15px] pb-4">
      <div className="flex flex-col gap-1.5">
        <div className="flex h-8 items-center gap-2">
          <h3 className="min-w-0 flex-1 truncate font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] tracking-[-0.39px] text-(--kd-label)">
            {kpi.label}
          </h3>
          <button
            ref={closeRef}
            type="button"
            aria-label="Back to overview"
            onClick={onClose}
            className="flex h-8 w-[42px] shrink-0 items-center justify-center rounded-[13px] border border-transparent text-(--kd-label) transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--kd-accent)"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="font-[family-name:var(--font-display)] text-[20px] leading-[22px] font-medium tracking-[-0.6px]">
            <Rolling text={formatValue(kpi, win.value)} slotClass="w-[0.565em]" />
          </span>
          <ChangeBadge kpi={kpi} change={win.change} />
          <span className="text-[12px] leading-[17.4px] text-(--kd-muted)">
            <bdi dir="ltr">
              vs <Rolling text={formatValue(kpi, win.previousValue)} /> the {days} days before
            </bdi>
          </span>
        </div>
      </div>

      <p className="mt-2.5 text-[12px] leading-[17.4px] text-(--kd-muted)">{kpi.description}</p>

      <div className="mt-4">
        <DetailChart kpi={kpi} win={win} days={days} end={end} compare={compare} rtl={false} />
      </div>

      <div className="mt-3 flex gap-4 text-[12px] leading-[17.4px] text-(--kd-muted)">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-[2px] w-3.5 rounded-full bg-(--kd-accent)" />
          <bdi dir="ltr">Last {days} days</bdi>
        </span>
        <motion.span
          initial={false}
          animate={{ opacity: compare ? 1 : 0 }}
          transition={fade}
          aria-hidden={!compare}
          className="inline-flex items-center gap-1.5"
        >
          <span
            aria-hidden="true"
            className="h-[2px] w-3.5 bg-[repeating-linear-gradient(90deg,var(--kd-muted)_0_4px,transparent_4px_8px)]"
          />
          <bdi dir="ltr">Previous {days} days</bdi>
        </motion.span>
      </div>

      <section
        aria-label={`${kpi.label} by ${dimLabel.toLowerCase()}`}
        className="mt-5 border-t border-[color-mix(in_oklab,var(--foreground)_4%,var(--surface))] pt-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-[13px] leading-[14.3px] font-medium">Breakdown</h4>
          <Segmented
            options={dimensions}
            value={dim}
            onChange={setDim}
            ariaLabel="Break down by"
            layoutId="kpi-drilldown-dim"
          />
        </div>
        <table className="mt-2 w-full border-collapse">
          <colgroup>
            <col className="w-[30%]" />
            <col className="max-[519px]:hidden" />
            <col className="w-24" />
            <col className="w-[88px]" />
          </colgroup>
          <thead>
            <tr className="text-[12px] leading-[17.4px] text-(--kd-muted)">
              <th scope="col" className="pt-1 pe-3 pb-[9px] text-start font-normal">
                {dimLabel}
              </th>
              <th scope="col" className="pt-1 pe-3 pb-[9px] text-start font-normal max-[519px]:hidden">
                {kpi.kind === "rate" ? "Accounts" : "Share"}
              </th>
              <th scope="col" className="pt-1 pb-[9px] text-end font-normal">
                Value
              </th>
              <th scope="col" className="pt-1 ps-3 pb-[9px] text-end font-normal">
                Change
              </th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence mode="popLayout" initial={false}>
              {rows.map((row, i) => {
                const value = row.value ?? (win.value * row.share) / 100;
                const good = row.change === 0 ? null : row.change > 0 !== Boolean(kpi.lowerIsBetter);
                return (
                  <motion.tr
                    key={`${dim}-${row.label}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ ...fade, delay: reduced ? 0 : i * 0.04 }}
                    className="border-t border-[color-mix(in_oklab,var(--foreground)_4%,var(--surface))] text-[13px] leading-[18.85px]"
                  >
                    <th scope="row" className="py-[9px] pe-3 text-start font-medium">
                      {row.label}
                    </th>
                    <td className="py-[9px] pe-3 max-[519px]:hidden">
                      <span className="flex items-center">
                        <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-muted">
                          <motion.span
                            initial={{ width: 0 }}
                            animate={{ width: `${row.share}%` }}
                            transition={{
                              ...pickTransition(reduced, motionTokens.spring.smooth),
                              delay: reduced ? 0 : i * 0.05,
                            }}
                            className="block h-full rounded-full bg-(--kd-accent)"
                          />
                        </span>
                        <span className="w-11 shrink-0 text-end text-[12px] leading-[17.4px] text-(--kd-muted)">
                          <Rolling text={`${row.share}%`} />
                        </span>
                      </span>
                    </td>
                    <td className="py-[9px] text-end tabular-nums">
                      <Rolling text={formatValue(kpi, value)} />
                    </td>
                    <td
                      className={`py-[9px] ps-3 text-end tabular-nums ${
                        good === null
                          ? "text-(--kd-muted)"
                          : good
                            ? "text-(--kd-good)"
                            : "text-(--kd-bad)"
                      }`}
                    >
                      <Rolling text={formatChange(kpi, row.change)} />
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </section>
    </div>
  );
}
