import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { formatPart, formatPerRequest, formatPrice, formatTotal } from "./cost";
import { CountUp } from "./rolling";
import type { RankedModel } from "./rows";
import type { LlmCost } from "./types";

export type CalculatorState = "ready" | "loading" | "error" | "empty";

function useFade() {
  const reduced = useReducedMotion();
  return reduced ? { duration: 0 } : { duration: 0.16, ease: [0.22, 1, 0.36, 1] as const };
}

export function CalculatorHeader({
  title,
  titleId,
  description,
  state,
  shown,
  total,
}: {
  title: string;
  titleId: string;
  description: string;
  state: CalculatorState;
  shown: RankedModel | null;
  total: number;
}) {
  const fade = useFade();
  return (
    <header className="flex justify-between gap-4 @max-[520px]:flex-col @max-[520px]:gap-0">
      <div className="flex min-w-0 flex-col justify-end">
        <h2 id={titleId} className="font-display text-[15px] leading-[1.1] font-medium">
          {title}
        </h2>
        <p className="mt-[2px] text-xs leading-[1.45] text-muted">{description}</p>
      </div>
      <div className="shrink-0 text-end @max-[520px]:mt-3 @max-[520px]:text-start">
        {state === "loading" ? (
          <span
            aria-hidden="true"
            className="ms-auto block h-[22px] w-[120px] rounded-md bg-foreground/10 motion-safe:animate-pulse @max-[520px]:ms-0"
          />
        ) : (
          <CountUp
            value={total}
            format={formatTotal}
            className="block text-[20px] leading-[22px] tabular-nums"
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={shown ? shown.model.id : state}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="mt-[2px] text-xs leading-[1.45] text-muted"
          >
            {state === "loading" ? (
              "Loading prices"
            ) : state === "error" ? (
              "Prices unavailable"
            ) : shown ? (
              <bdi dir="ltr">{shown.model.name} per month</bdi>
            ) : (
              "No model selected"
            )}
          </motion.p>
        </AnimatePresence>
      </div>
    </header>
  );
}

export function CalculatorFooter({
  shown,
  breakdown,
  note,
}: {
  shown: RankedModel | null;
  breakdown: LlmCost;
  note?: string;
}) {
  const fade = useFade();
  const parts = [
    ["Input", breakdown.input, formatPart],
    ["Cached", breakdown.cachedInput, formatPart],
    ["Output", breakdown.output, formatPart],
    ["Per request", breakdown.perRequest, formatPerRequest],
  ] as const;
  return (
    <footer className="flex flex-col gap-3 border-t border-border-subtle pt-4">
      <dl className="grid grid-cols-4 gap-x-4 @max-[520px]:grid-cols-2 @max-[520px]:gap-y-3">
        {parts.map(([label, value, format], index) => (
          <div key={label} className={index === 3 ? "text-end @max-[520px]:text-start" : ""}>
            <dt className="text-xs leading-[1.45] font-medium text-muted">{label}</dt>
            <dd className="mt-[2px] text-[13px] leading-[1.45]">
              <CountUp
                value={value}
                format={format}
                className="text-[13px] leading-[1.45] tabular-nums"
              />
            </dd>
          </div>
        ))}
      </dl>
      {shown && (
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={shown.model.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="text-xs leading-[19.4px] text-secondary @max-[520px]:leading-[18.4px]"
          >
            <bdi dir="ltr">
              {shown.model.name}: {formatPrice(shown.model.input)} in
              {shown.model.cachedInput !== undefined &&
                `, ${formatPrice(shown.model.cachedInput)} cached`}
              , {formatPrice(shown.model.output)} out per 1M tokens.
            </bdi>
          </motion.p>
        </AnimatePresence>
      )}
      {!shown && <span aria-hidden="true" className="block h-[19.4px]" />}
      {note && (
        <p className="text-xs leading-[1.45] text-muted">
          <bdi>{note}</bdi>
        </p>
      )}
    </footer>
  );
}
