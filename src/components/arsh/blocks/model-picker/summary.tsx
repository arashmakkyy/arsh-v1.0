import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EFFORT_META } from "./data";
import { motionTokens, pickTransition } from "./motion";
import type { Effort, PickerModel } from "./types";

function FadeValue({ value }: { value: string }) {
  const reduced = useReducedMotion();
  return (
    <span className="relative inline-block">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={pickTransition(reduced, { duration: motionTokens.duration.fast })}
          className="inline-block whitespace-nowrap"
        >
          <bdi dir="ltr">{value}</bdi>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function ModelSummary({
  model, effort, switchedFrom,
}: {
  model: PickerModel;
  effort: Effort;
  switchedFrom: string | null;
}) {
  const reduced = useReducedMotion();
  const cells: Array<[string, string]> = [
    ["Context", model.context],
    ["Input", `$${model.price.input.toFixed(2)}`],
    ["Output", `$${model.price.output.toFixed(2)}`],
    ["Effort", model.effort ? EFFORT_META[effort].label : "Fixed"],
  ];
  return (
    <section aria-label="Model summary" className="flex w-full flex-col items-center gap-3">
      <div className="flex h-[40.5px] w-full max-w-[380px] items-start justify-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={model.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={pickTransition(reduced, { duration: motionTokens.duration.fast })}
            dir="auto"
            className="text-center text-[13px] leading-[19.5px] tracking-[-0.07px] text-secondary"
          >
            {model.description}
          </motion.p>
        </AnimatePresence>
      </div>
      <dl className="mt-1 grid w-full grid-cols-4 overflow-hidden rounded-[14px] border border-[color-mix(in_oklab,var(--foreground)_3.8%,var(--surface))] dark:border-[color-mix(in_oklab,var(--foreground)_2%,var(--surface))] @max-[400px]:grid-cols-2">
        {cells.map(([label, value], i) => (
          <div
            key={label}
            className={`flex flex-col items-center gap-[3px] px-2 pt-[11px] pb-3 ${
              i % 2 === 1 ? "@max-[400px]:border-s @max-[400px]:border-[color-mix(in_oklab,var(--foreground)_3.8%,var(--surface))] dark:@max-[400px]:border-[color-mix(in_oklab,var(--foreground)_2%,var(--surface))]" : ""
            } ${i >= 2 ? "@max-[400px]:border-t @max-[400px]:border-[color-mix(in_oklab,var(--foreground)_3.8%,var(--surface))] dark:@max-[400px]:border-[color-mix(in_oklab,var(--foreground)_2%,var(--surface))]" : ""}`}
          >
            <dt className="text-[12px] leading-[15.6px] font-medium tracking-[-0.07px] text-muted">
              {label}
            </dt>
            <dd className="text-[13px] leading-[16.9px] font-medium tracking-[-0.07px] text-foreground">
              <FadeValue value={value} />
            </dd>
          </div>
        ))}
      </dl>
      <p dir="auto" className="text-center text-[12px] leading-[17.4px] tracking-[-0.07px] text-muted">
        Prices per million tokens. Non-Anthropic prices are sample values
      </p>
      <div className="flex h-5 items-center justify-center" aria-hidden="true">
        <AnimatePresence mode="wait" initial={false}>
          {switchedFrom ? (
            <motion.span
              key={switchedFrom + model.id}
              initial={{ opacity: 0, y: reduced ? 0 : 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={pickTransition(reduced, { duration: motionTokens.duration.fast })}
              className="text-[12px] leading-5 tracking-[-0.07px] text-muted"
            >
              Switched from <bdi dir="ltr">{switchedFrom}</bdi>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}
