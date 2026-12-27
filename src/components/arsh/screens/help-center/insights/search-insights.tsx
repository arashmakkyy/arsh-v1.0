import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PencilLine } from "lucide-react";
import type { HelpModel } from "../state";
import { fill } from "../labels";
import { focusRing, scrollArea } from "../classes";
import { motionTokens, pickTransition } from "../motion";
import { Button } from "../ui/button";
import { Counter, EmptyState } from "../ui/bits";
import { Segmented } from "../ui/segmented";

type Range = "7" | "30" | "90";

export function SearchInsights({ model }: { model: HelpModel }) {
  const { labels } = model;
  const reduced = useReducedMotion();
  const [range, setRange] = useState<Range>("30");
  const factor = range === "7" ? 0.26 : range === "90" ? 2.8 : 1;
  const totals = model.props.insights ?? { searches: 18420, openedRate: 71, noResultsRate: 4.2, ticketsAvoided: 1312 };

  const kpis = [
    { label: labels.totalSearches, value: Math.round(totals.searches * factor), suffix: "", delta: labels.onLastPeriod, amber: false },
    { label: labels.openedResult, value: totals.openedRate, suffix: "%", delta: labels.pointsDelta, amber: false },
    { label: labels.noResults, value: totals.noResultsRate, suffix: "%", delta: fill(labels.queriesToCover, { count: model.missed.length }), amber: true },
    { label: labels.ticketsAvoided, value: Math.round(totals.ticketsAvoided * factor), suffix: "", delta: labels.didNotContact, amber: false },
  ];

  return (
    <div className={`${scrollArea} flex-1`}>
      <div className="px-4 pb-16 min-[600px]:px-[34px]">
        <div>
          <Segmented<Range>
            label={labels.searchInsights}
            value={range}
            onChange={setRange}
            options={[
              { value: "7", label: labels.range7 },
              { value: "30", label: labels.range30 },
              { value: "90", label: labels.range90 },
            ]}
          />
        </div>

        <div className="mt-9 grid grid-cols-2 overflow-hidden rounded-[12px] border border-border-subtle min-[900px]:grid-cols-4">
          {kpis.map((kpi, i) => (
            <div
              key={kpi.label}
              className={`px-5 py-4 ${i > 0 ? "border-s border-border-subtle" : ""} ${i >= 2 ? "max-[899px]:border-t max-[899px]:border-border-subtle" : ""} ${i === 2 ? "max-[899px]:border-s-0" : ""}`}
            >
              <p className="text-xs text-muted">{kpi.label}</p>
              <p className="mt-1 text-2xl font-medium leading-[28px] text-foreground">
                <Counter value={kpi.value} suffix={kpi.suffix} />
              </p>
              <p className={`mt-1 text-xs ${kpi.amber ? "text-tone-amber" : "text-muted"}`}>{kpi.delta}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid items-start gap-4 min-[900px]:grid-cols-[468px_1fr]">
          <section aria-label={labels.searchesWithNoResults} className="rounded-[12px] border border-border-subtle px-2 pb-2 pt-3.5">
            <h3 className="flex items-baseline gap-2 px-2 text-sm font-medium leading-[14px] text-foreground">
              {labels.searchesWithNoResults}
              <span className="ms-auto text-xs font-normal text-muted">{labels.readersFoundNothing}</span>
            </h3>
            {model.missed.length === 0 ? (
              <EmptyState title={labels.noFeedback} />
            ) : (
              <ul className="mt-2">
                <AnimatePresence initial={false}>
                  {model.missed.map((entry) => (
                    <motion.li
                      key={entry.query}
                      layout={!reduced}
                      exit={{ opacity: 0, height: 0 }}
                      transition={pickTransition(reduced, motionTokens.spring.smooth)}
                      className="overflow-hidden"
                    >
                      <div className="flex h-[53px] items-center gap-3 rounded-[14px] p-2 transition-colors hover:bg-surface-muted">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium leading-[19px] text-foreground">“{entry.query}”</span>
                          <span className="block truncate text-xs leading-[17px] tabular-nums text-muted">
                            {fill(labels.views, { count: Math.round(entry.count * factor) }).replace(" views", " searches")}, {entry.lastSeen}
                          </span>
                        </span>
                        <Button variant="secondary" onClick={() => model.draftFromMissed(entry.query)}>
                          <PencilLine className="size-4 text-secondary" aria-hidden />
                          {labels.draftArticle}
                        </Button>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </section>

          <section aria-label={labels.topSearches} className="rounded-[12px] border border-border-subtle px-2 pb-2 pt-3.5">
            <h3 className="flex items-baseline gap-2 px-2 text-sm font-medium leading-[14px] text-foreground">
              {labels.topSearches}
              <span className="ms-auto text-xs font-normal text-muted">{labels.openedResult}</span>
            </h3>
            <ul className="mt-2">
              {model.searches.map((entry) => {
                const landing = model.articles.find((a) => a.id === entry.articleId);
                const pct = Math.round(entry.clickRate * 100);
                return (
                  <li key={entry.query}>
                    <button
                      type="button"
                      disabled={!landing}
                      onClick={() => { if (landing) { model.setPage("articles"); model.openArticle(landing); } }}
                      className={`flex h-[53px] w-full items-center gap-3 rounded-[14px] p-2 text-start transition-colors hover:bg-surface-muted ${focusRing} disabled:cursor-default`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium leading-[19px] text-foreground">“{entry.query}”</span>
                        <span className="block truncate text-xs leading-[17px] text-muted">{landing?.title ?? labels.noLandingArticle}</span>
                      </span>
                      <span className="shrink-0 text-sm tabular-nums text-secondary">
                        <Counter value={Math.round(entry.count * factor)} />
                      </span>
                      <span className="hidden h-[3px] w-[72px] shrink-0 overflow-hidden rounded-pill bg-surface-muted min-[600px]:block" aria-hidden>
                        <motion.span
                          className="block h-full rounded-pill bg-accent"
                          initial={false}
                          animate={{ width: `${pct}%` }}
                          transition={pickTransition(reduced, motionTokens.spring.smooth)}
                        />
                      </span>
                      <span className={`w-9 shrink-0 text-end text-sm tabular-nums ${pct < 60 ? "text-tone-amber" : "text-secondary"}`}>
                        {pct}%
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
