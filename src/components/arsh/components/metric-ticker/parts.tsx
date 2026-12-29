import { AnimatePresence } from "motion/react";
import type { Ref, RefObject } from "react";
import { DeltaPill } from "./delta";
import { formatValue } from "./format";
import { RollingNumber } from "./number";
import type { DeltaInfo, TickerMetric } from "./types";

export interface MetricButtonProps {
  metric: TickerMetric;
  locale: string;
  delta?: DeltaInfo;
  direction: -1 | 0 | 1;
  active: boolean;
  reduced: boolean;
  tabIndex: number;
  panelId: string;
  plain?: boolean;
  decorative?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
  onHover?: () => void;
  onFocusMetric?: () => void;
  onClickMetric?: () => void;
}

export function MetricButton({
  metric,
  locale,
  delta,
  direction,
  active,
  reduced,
  tabIndex,
  panelId,
  plain = false,
  decorative = false,
  buttonRef,
  onHover,
  onFocusMetric,
  onClickMetric,
}: MetricButtonProps) {
  const formatted = formatValue(metric, metric.value, locale);
  const ariaLabel = delta
    ? `${metric.label}, ${formatted}, ${delta.ariaText}`
    : `${metric.label}, ${formatted}`;
  return (
    <button
      ref={buttonRef}
      type="button"
      data-metric={metric.id}
      tabIndex={tabIndex}
      aria-label={plain || decorative ? undefined : ariaLabel}
      aria-expanded={plain || decorative ? undefined : active}
      aria-controls={plain || decorative ? undefined : panelId}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onHover?.();
      }}
      onFocus={onFocusMetric}
      onClick={onClickMetric}
      className={`flex w-full flex-col gap-0.5 rounded-[10px] px-3.5 pt-2 pb-[9px] text-start transition-colors duration-200 outline-none @max-[420px]:px-2.5 @max-[420px]:pt-1.5 @max-[420px]:pb-[7px] ${
        active
          ? "bg-[color-mix(in_oklab,var(--accent)_8%,transparent)] dark:bg-[color-mix(in_oklab,var(--accent)_14%,transparent)]"
          : "hover:bg-[color-mix(in_oklab,var(--accent)_5%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--accent)_10%,transparent)]"
      } focus-visible:ring-2 focus-visible:ring-(--mt-accent) focus-visible:ring-inset`}
    >
      <span
        className={`block max-w-full truncate text-xs leading-[1.45] transition-colors duration-200 ${
          active ? "text-(--mt-accent)" : "text-text-muted"
        }`}
      >
        <bdi>{metric.label}</bdi>
      </span>
      <span className="flex h-[22.2px] items-center gap-2">
        <span className="text-sm font-medium whitespace-nowrap text-foreground">
          {plain ? (
            <span className="leading-[1.3] tabular-nums">
              <bdi dir="ltr">{formatted}</bdi>
            </span>
          ) : (
            <bdi dir="ltr">
              <RollingNumber text={formatted} direction={direction} reduced={reduced} />
            </bdi>
          )}
        </span>
        {plain ? (
          delta ? (
            <span className="inline-flex h-[22px] items-center gap-1 rounded-full border border-transparent px-2 text-xs leading-4 font-medium whitespace-nowrap">
              <span aria-hidden="true" className="inline-block w-3.5" />
              <span className="leading-[1.3] tabular-nums">{delta.text}</span>
            </span>
          ) : null
        ) : (
          <AnimatePresence initial={false}>
            {delta ? <DeltaPill key="delta" delta={delta} reduced={reduced} /> : null}
          </AnimatePresence>
        )}
      </span>
    </button>
  );
}

export interface MetricGroupProps {
  metrics: readonly TickerMetric[];
  locale: string;
  deltas: ReadonlyMap<string, DeltaInfo>;
  directions: ReadonlyMap<string, -1 | 0 | 1>;
  openId: string | null;
  reduced: boolean;
  focusIndex: number;
  panelId: string;
  mode: "fit" | "marquee" | "scroll";
  duplicate?: boolean;
  plain?: boolean;
  measureRef?: RefObject<HTMLUListElement | null>;
  registerButton: (id: string, element: HTMLButtonElement | null) => void;
  onHover: (id: string) => void;
  onFocusMetric: (index: number, id: string) => void;
  onClickMetric: (id: string) => void;
}

/** One copy of the metric list; the marquee renders a second, hidden copy. */
export function MetricGroup({
  metrics,
  locale,
  deltas,
  directions,
  openId,
  reduced,
  focusIndex,
  panelId,
  mode,
  duplicate = false,
  plain = false,
  measureRef,
  registerButton,
  onHover,
  onFocusMetric,
  onClickMetric,
}: MetricGroupProps) {
  const inertCopy = duplicate || plain;
  return (
    <ul
      ref={measureRef}
      aria-hidden={inertCopy || undefined}
      className={`flex ${mode === "fit" && !plain ? "w-full" : "w-max"} ${
        plain ? "invisible absolute start-0 top-0" : ""
      }`}
    >
      {metrics.map((metric, index) => (
        <li
          key={metric.id}
          className={`relative flex-none px-1 py-1 before:absolute before:start-0 before:top-[14px] before:bottom-[14px] before:w-px before:bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)] ${
            mode === "fit" ? "flex-1 first:before:hidden" : ""
          } ${mode === "scroll" ? "snap-start" : ""}`}
        >
          <MetricButton
            metric={metric}
            locale={locale}
            delta={deltas.get(metric.id)}
            direction={directions.get(metric.id) ?? 0}
            active={!inertCopy && openId === metric.id}
            reduced={reduced}
            tabIndex={inertCopy || index !== focusIndex ? -1 : 0}
            panelId={panelId}
            plain={plain}
            decorative={duplicate}
            buttonRef={
              inertCopy
                ? undefined
                : (element) => registerButton(metric.id, element)
            }
            onHover={inertCopy ? undefined : () => onHover(metric.id)}
            onFocusMetric={inertCopy ? undefined : () => onFocusMetric(index, metric.id)}
            onClickMetric={inertCopy ? undefined : () => onClickMetric(metric.id)}
          />
        </li>
      ))}
    </ul>
  );
}
