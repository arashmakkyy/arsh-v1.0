import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  DEFAULT_USAGE,
  INPUT_STOPS,
  OUTPUT_STOPS,
  REQUEST_STOPS,
  computeLlmCost,
  formatTotal,
  llmCostPresets,
  sameUsage,
} from "./cost";
import { CacheSwitch, PresetControl, SliderField } from "./controls";
import { CalculatorFooter, CalculatorHeader } from "./parts";
import { ListMessage, LoadingRows, ModelRow } from "./rows";
import type { RankedModel } from "./rows";
import { llmCostSampleModels } from "./sample-data";
import type { LlmCostCalculatorProps, LlmModelPrice, LlmUsage } from "./types";

const ZERO_COST = { input: 0, cachedInput: 0, output: 0, total: 0, perRequest: 0 };

export function LlmCostCalculator(props: LlmCostCalculatorProps) {
  const {
    models = llmCostSampleModels,
    cacheHitRate = 0.6,
    daysPerMonth = 30,
    loading = false,
    error,
    onRetry,
    title = "Estimated monthly cost",
    description = "Sample list prices per 1M tokens, October 2026",
    note = "Sample prices for illustration, not a quote. Calculated in your browser, nothing was sent.",
  } = props;
  const presets = props.presets === false ? null : (props.presets ?? llmCostPresets);
  const titleId = useId();
  const reduced = useReducedMotion();

  const [innerUsage, setInnerUsage] = useState<LlmUsage>(props.defaultUsage ?? DEFAULT_USAGE);
  const usage = props.usage ?? innerUsage;
  const [innerSelected, setInnerSelected] = useState<string | undefined>(
    props.defaultSelected ?? models[1]?.id ?? models[0]?.id,
  );
  const selectedId = props.selected ?? innerSelected;

  const ranked = useMemo<RankedModel[]>(
    () =>
      models
        .map((model) => ({
          model,
          cost: computeLlmCost(model, usage, { cacheHitRate, daysPerMonth }),
        }))
        .sort((a, b) => a.cost.total - b.cost.total)
        .map((entry, rank) => ({ ...entry, rank })),
    [models, usage, cacheHitRate, daysPerMonth],
  );
  const maxTotal = ranked.reduce((max, entry) => Math.max(max, entry.cost.total), 0);
  const selected =
    ranked.find((entry) => entry.model.id === selectedId) ?? ranked[0] ?? null;

  const state = loading ? "loading" : error ? "error" : models.length === 0 ? "empty" : "ready";
  const controlsDisabled = state !== "ready";
  const shown = state === "ready" ? selected : null;
  const breakdown = shown?.cost ?? ZERO_COST;

  // Row height follows the container-query breakpoint (58px stacked rows).
  const rootRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setNarrow(entry.contentRect.width <= 520);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const rowHeight = narrow ? 48 : 44;
  const listHeight =
    state === "loading"
      ? (models.length > 0 ? models.length : 8) * rowHeight
      : models.length > 0
        ? models.length * rowHeight
        : 252;

  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  const pick = (model: LlmModelPrice, focus = false) => {
    if (props.selected === undefined) setInnerSelected(model.id);
    props.onSelectedChange?.(model.id, model);
    if (focus) rowRefs.current.get(model.id)?.focus();
  };
  const changeUsage = (next: LlmUsage) => {
    if (props.usage === undefined) setInnerUsage(next);
    props.onUsageChange?.(next);
  };

  const onRowKeyDown = (event: KeyboardEvent, rank: number) => {
    let next: number | null = null;
    if (event.key === "ArrowDown") next = rank + 1;
    if (event.key === "ArrowUp") next = rank - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = ranked.length - 1;
    if (next === null) return;
    event.preventDefault();
    const entry = ranked[Math.min(ranked.length - 1, Math.max(0, next))];
    if (entry) pick(entry.model, true);
  };

  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => {
      setAnnouncement(
        `${shown.model.name} ${formatTotal(shown.cost.total)} per month, rank ${shown.rank + 1} of ${ranked.length}. Sample prices calculated in your browser.`,
      );
    }, 450);
    return () => clearTimeout(timer);
  }, [shown, ranked.length]);

  const activePreset = presets?.find((preset) => sameUsage(preset.usage, usage))?.id ?? "custom";
  const fade = reduced ? { duration: 0 } : { duration: 0.16, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div ref={rootRef} className="@container w-full max-w-[720px]">
      <section
        aria-labelledby={titleId}
        className={`flex flex-col gap-5 rounded-[20px] border border-border bg-surface p-6 text-foreground [--llm-accent:var(--accent)] dark:[--llm-accent:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] @max-[520px]:rounded-none @max-[520px]:border-0 @max-[520px]:bg-transparent @max-[520px]:px-0 @max-[520px]:py-5 ${props.className ?? ""}`}
      >
        <CalculatorHeader
          title={title}
          titleId={titleId}
          description={description}
          state={state}
          shown={shown}
          total={breakdown.total}
        />

        <div
          className={`flex flex-col gap-5 transition-opacity duration-200 ${
            controlsDisabled ? "opacity-60" : ""
          }`}
        >
          {presets && (
            <PresetControl
              presets={presets}
              activeId={activePreset}
              disabled={controlsDisabled}
              onPick={(preset) => changeUsage({ ...preset.usage })}
            />
          )}
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-x-5 gap-y-2 @max-[600px]:grid-cols-1">
              <SliderField
                label="Input tokens"
                stops={INPUT_STOPS}
                value={usage.inputTokens}
                disabled={controlsDisabled}
                onChange={(inputTokens) => changeUsage({ ...usage, inputTokens })}
              />
              <SliderField
                label="Output tokens"
                stops={OUTPUT_STOPS}
                value={usage.outputTokens}
                disabled={controlsDisabled}
                onChange={(outputTokens) => changeUsage({ ...usage, outputTokens })}
              />
              <SliderField
                label="Requests per day"
                stops={REQUEST_STOPS}
                value={usage.requestsPerDay}
                disabled={controlsDisabled}
                onChange={(requestsPerDay) => changeUsage({ ...usage, requestsPerDay })}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <CacheSwitch
                checked={usage.cached}
                disabled={controlsDisabled}
                onChange={(cached) => changeUsage({ ...usage, cached })}
              />
              <bdi dir="ltr" className="text-xs text-muted">
                {usage.cached
                  ? `${Math.round(cacheHitRate * 100)}% cache hits`
                  : "Full input rate"}
              </bdi>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border-subtle pt-4">
          <div className="flex items-baseline justify-between px-2 text-xs leading-[1.45] text-muted">
            <span>Model</span>
            <span>Per month</span>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={state}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
              style={{ height: listHeight }}
              className="relative -mx-2"
            >
              {state === "loading" ? (
                <LoadingRows count={models.length > 0 ? models.length : 8} rowHeight={rowHeight} />
              ) : state === "error" ? (
                <ListMessage kind="error" reason={error} onRetry={onRetry} />
              ) : state === "empty" ? (
                <ListMessage kind="empty" />
              ) : (
                <div role="radiogroup" aria-label="Models ranked by monthly cost, lowest first">
                  {ranked.map((entry) => (
                    <ModelRow
                      key={entry.model.id}
                      ref={(node) => {
                        if (node) rowRefs.current.set(entry.model.id, node);
                        else rowRefs.current.delete(entry.model.id);
                      }}
                      ranked={entry}
                      total={ranked.length}
                      share={maxTotal > 0 ? entry.cost.total / maxTotal : 0}
                      selected={entry.model.id === selected?.model.id}
                      rowHeight={rowHeight}
                      onSelect={() => pick(entry.model)}
                      onKeyDown={(event) => onRowKeyDown(event, entry.rank)}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <CalculatorFooter shown={shown} breakdown={breakdown} note={note} />

        <span role="status" className="sr-only">
          {announcement}
        </span>
      </section>
    </div>
  );
}

export default LlmCostCalculator;
