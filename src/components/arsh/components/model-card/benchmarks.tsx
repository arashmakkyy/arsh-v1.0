import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { RollingNumber, SwapText } from "./number";
import type { ModelCardBenchmark, ModelCardLabels, ModelCardModel } from "./types";

interface Props {
  model: ModelCardModel;
  rivals: ModelCardModel[];
  benchmarks: ModelCardBenchmark[];
  sample: boolean;
  labels: ModelCardLabels;
  onCompareWith: (id: string) => void;
}

/** Benchmark rows: a hairline track with every model's mark placed by score. */
export function Benchmarks({ model, rivals, benchmarks, sample, labels, onCompareWith }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const pool = [model, ...rivals];
  const shown = benchmarks.filter((b) => model.scores?.[b.id] != null);
  const focus = pool.find((m) => m.id === hovered) ?? model;
  if (!shown.length) return null;
  return (
    <section aria-label={labels.benchmarks} className="border-t border-border-subtle px-0 pt-5">
      <div className="flex items-baseline gap-4 pb-2">
        <h4 className="text-[13px] font-medium text-foreground">{labels.benchmarks}</h4>
        {sample && <span className="text-[13px] text-muted">{labels.sampleData}</span>}
        <span className="ms-auto text-[13px] text-foreground">
          <bdi dir="ltr"><SwapText value={focus.name} /></bdi>
        </span>
      </div>
      {shown.map((bench) => {
        const scores = pool
          .map((m) => ({ m, score: m.scores?.[bench.id] }))
          .filter((s): s is { m: ModelCardModel; score: number } => s.score != null);
        const max = Math.max(...scores.map((s) => s.score));
        const frac = (score: number) => Math.min(1, Math.max(0, 1 - (max - score) / 10.5));
        const focusScore = focus.scores?.[bench.id];
        return (
          <div key={bench.id} className="flex h-10 items-center gap-4 @max-[480px]:h-11">
            <span className="w-[104px] shrink-0 truncate text-[13px] text-secondary @max-[480px]:w-[98px]">
              <bdi dir="ltr">{bench.shortName ?? bench.name}</bdi>
            </span>
            <span className="relative h-10 min-w-0 flex-1 @max-[480px]:h-11">
              <span className="absolute inset-x-0 top-1/2 h-px bg-border" aria-hidden="true" />
              {scores.map(({ m, score }) => {
                const active = m.id === focus.id;
                const isModel = m.id === model.id;
                const inner = (
                  <span
                    className={`pointer-events-none flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-surface transition-shadow [&_svg]:h-[14px] [&_svg]:w-[14px] ${
                      active ? "shadow-[inset_0_0_0_1px_var(--border-strong)]" : ""
                    } ${active ? "" : "opacity-55"}`}
                  >
                    {m.mark}
                  </span>
                );
                const style = {
                  insetInlineStart: `calc(14px + (100% - 28px) * ${frac(score)} - 14px)`,
                } as const;
                return isModel ? (
                  <motion.span
                    key={m.id}
                    className="absolute top-1/2 -translate-y-1/2"
                    style={style}
                    layout={!reduce}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    aria-hidden="true"
                  >
                    {inner}
                  </motion.span>
                ) : (
                  <motion.button
                    key={m.id}
                    type="button"
                    layout={!reduce}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-1/2 flex h-10 w-2 @max-[480px]:h-11 -translate-y-1/2 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    style={style}
                    aria-label={`Compare with ${m.name}. ${shown
                      .map((b) => `${b.shortName ?? b.name} ${m.scores?.[b.id] ?? "—"}`)
                      .join(", ")}`}
                    onMouseEnter={() => setHovered(m.id)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(m.id)}
                    onBlur={() => setHovered(null)}
                    onClick={() => onCompareWith(m.id)}
                  >
                    {inner}
                  </motion.button>
                );
              })}
            </span>
            <span className="w-11 shrink-0 text-end text-[13px] font-medium text-foreground">
              <span className="sr-only">{focusScore != null ? `${focusScore}${bench.unit ?? ""}` : labels.notListed}</span>
              {focusScore != null && <RollingNumber value={focusScore.toFixed(1)} />}
            </span>
          </div>
        );
      })}
    </section>
  );
}
