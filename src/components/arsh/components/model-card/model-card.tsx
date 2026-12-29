import { useMemo, useState } from "react";
import * as Switch from "@radix-ui/react-switch";
import { Check } from "lucide-react";
import { Benchmarks } from "./benchmarks";
import { CompareTable, buildRows } from "./compare";
import { RollingNumber, SwapText } from "./number";
import { ACCENT_FILL, CopyIdButton, HalftoneMark, ModalityIcons, VolumeSlider } from "./parts";
import { sampleBenchmarks, sampleModels } from "./sample-data";
import {
  DEFAULT_LABELS, MONTHLY_STOPS, formatKnowledge, formatTokens, monthlyCost,
  type ModelCardProps, type ModelCardView,
} from "./types";
export type {
  ModelCardBenchmark, ModelCardLabels, ModelCardModel, ModelCardModality,
  ModelCardProps, ModelCardView,
} from "./types";
export function ModelCard(props: ModelCardProps) {
  const {
    model = sampleModels[0]!,
    rivals: rivalsProp,
    benchmarks = sampleBenchmarks,
    defaultView = "details", defaultMonthlyTokens = 100_000_000,
    inputShare = 0.75, currency = "USD", sample = true, loading = false,
    error, onRetry, onCopyId, onSelect, selected = false,
    selectLabel = "Use model", className, style,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const rivals = useMemo(
    () => (rivalsProp ?? sampleModels).filter((r) => r.id !== model.id),
    [rivalsProp, model.id],
  );
  const [viewState, setViewState] = useState<ModelCardView>(defaultView);
  const view = props.view ?? viewState;
  const setView = (v: ModelCardView) => { setViewState(v); props.onViewChange?.(v); };
  const [rivalState, setRivalState] = useState(props.defaultCompareWith);
  const rivalId = props.compareWith ?? rivalState;
  const rival = rivals.find((r) => r.id === rivalId) ?? rivals[0];
  const pickRival = (id: string) => {
    setRivalState(id); props.onCompareWithChange?.(id); setView("compare");
  };
  const nearestStop = MONTHLY_STOPS.reduce(
    (best, s, i) => (Math.abs(s - defaultMonthlyTokens) < Math.abs(MONTHLY_STOPS[best]! - defaultMonthlyTokens) ? i : best), 0,
  );
  const [stop, setStop] = useState(nearestStop);
  const tokens = MONTHLY_STOPS[stop]!;
  const setStopAndNotify = (i: number) => {
    setStop(i); props.onMonthlyTokensChange?.(MONTHLY_STOPS[i]!);
  };
  const money = (n: number) => new Intl.NumberFormat("en-US", {
    style: "currency", currency,
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2,
  }).format(n);
  const cost = Math.round(monthlyCost(model, tokens, inputShare));
  const money2 = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const rows = rival
    ? buildRows(model, rival, benchmarks, tokens, inputShare, labels, (n) => (n < 100 ? money2(n) : money(n)))
    : [];
  const panel = (active: boolean) =>
    `col-start-1 row-start-1 transition-opacity duration-200 ${
      active ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
    }`;
  const specs: Array<[string, string]> = [
    [labels.context, formatTokens(model.contextWindow)],
    [labels.maxOutput, formatTokens(model.maxOutput)],
    [labels.knowledge, formatKnowledge(model.knowledgeCutoff)],
  ];
  const prices: Array<[string, number | undefined]> = [
    [labels.input, model.pricing?.input],
    [labels.output, model.pricing?.output],
    [labels.cached, model.pricing?.cachedInput],
  ];
  return (
    <div className="@container w-full max-w-[640px]">
    <article
      aria-label={model.name}
      aria-busy={loading || undefined}
      className={`w-full rounded-[24px] border border-border-subtle bg-surface p-6 text-[13px] text-foreground shadow-sm @max-[480px]:border-0 @max-[480px]:bg-transparent @max-[480px]:p-3 @max-[480px]:shadow-none ${className ?? ""}`}
      style={style}
    >
      <header className="relative flex gap-6 @max-[480px]:flex-col @max-[480px]:gap-3">
        <div className="@max-[480px]:[&_div]:!h-[80px] @max-[480px]:[&_div]:!w-[80px]">
          <HalftoneMark mark={model.mark} size={112} />
        </div>
        <div className="flex min-w-0 flex-col gap-1 pt-[15px] @max-[480px]:pt-0">
          <h3 className="truncate [font-family:Geist,Inter,sans-serif] text-[28px] font-medium leading-[30.8px] tracking-[-0.84px]">
            <bdi dir="ltr"><SwapText value={model.name} /></bdi>
          </h3>
          <p className="truncate text-secondary @max-[480px]:min-h-[37.7px] @max-[480px]:overflow-visible @max-[480px]:whitespace-normal">
            <span className="text-foreground"><bdi dir="ltr">{model.provider}</bdi></span>
            {model.summary && <> <bdi dir="ltr"><SwapText value={model.summary} /></bdi></>}
          </p>
          <div className="pt-2 @max-[480px]:absolute @max-[480px]:end-0 @max-[480px]:top-[64px] @max-[480px]:pt-0">
            <ModalityIcons supported={model.modalities ?? []} labels={labels} />
          </div>
        </div>
        {rivals.length > 0 && (
          <label className="ms-auto flex h-[38px] shrink-0 cursor-pointer items-center gap-3 @max-[480px]:absolute @max-[480px]:end-0 @max-[480px]:top-0">
            <Switch.Root
              checked={view === "compare"}
              disabled={loading}
              onCheckedChange={(on) => setView(on ? "compare" : "details")}
              aria-label={labels.compare}
              className="relative h-6 w-[42px] rounded-full bg-control-track outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-50"
              style={view === "compare" ? { background: ACCENT_FILL } : undefined}
            >
              <Switch.Thumb className="block h-5 w-5 translate-x-[2px] rounded-full bg-control-thumb shadow transition-transform data-[state=checked]:translate-x-[20px] rtl:-scale-x-100" />
            </Switch.Root>
            <span>{labels.compare}</span>
          </label>
        )}
      </header>
      <div className="mt-4 grid @max-[480px]:mt-3">
        <div className={panel(view === "details" && !loading && !error)} inert={view !== "details" || loading || !!error} aria-hidden={view !== "details"}>
          <dl className="grid grid-cols-3 gap-4 border-t border-border-subtle py-5 @max-[480px]:py-[19px]">
            {specs.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="font-medium text-muted">{label}</dt>
                <dd className="mt-1 text-[22px] font-medium leading-[27.5px] @max-[480px]:text-[18px] @max-[480px]:leading-[22.5px]">
                  <bdi dir="ltr"><SwapText value={value} /></bdi>
                </dd>
              </div>
            ))}
          </dl>
          <section aria-label="Pricing" className="border-t border-border-subtle py-5">
            <div className="grid grid-cols-[186px_1fr] items-center gap-4 @max-[480px]:grid-cols-1 @max-[480px]:gap-3">
              <p className="flex items-baseline gap-1 text-[32px] font-medium leading-[38.4px]">
                <span className="sr-only">{money(cost)} /mo</span>
                <bdi dir="ltr" className="flex items-baseline gap-1"><RollingNumber value={money(cost)} /><span className="text-sm font-normal text-muted">/mo</span></bdi>
              </p>
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-medium">{labels.monthlyVolume}</span>
                  <span className="text-secondary">
                    <bdi dir="ltr">
                      <RollingNumber value={formatTokens(tokens)} /> {labels.tokens}
                    </bdi>
                  </span>
                </div>
                <VolumeSlider
                  index={stop}
                  onIndex={setStopAndNotify}
                  label={labels.monthlyVolume}
                  valueText={`${formatTokens(tokens)} ${labels.tokens}`}
                />
              </div>
            </div>
            <dl className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-1 @max-[480px]:grid @max-[480px]:grid-cols-3">
              {prices.filter(([, v]) => v != null).map(([label, value]) => (
                <div key={label} className="flex items-baseline gap-1.5 @max-[480px]:flex-col @max-[480px]:items-start @max-[480px]:gap-0">
                  <dt className="whitespace-nowrap text-secondary">
                    {label}
                    <span className="@max-[480px]:hidden"> </span>
                    <span className="hidden @max-[480px]:inline"> per 1M</span>
                  </dt>
                  <dd><bdi dir="ltr">{money2(value!)}</bdi></dd>
                </div>
              ))}
              <dt className="ms-auto font-medium text-muted @max-[480px]:hidden">{labels.perMillion}</dt>
            </dl>
          </section>
          <Benchmarks
            model={model} rivals={rivals} benchmarks={benchmarks}
            sample={sample} labels={labels} onCompareWith={pickRival}
          />
        </div>
        {rival && (
          <div className={panel(view === "compare" && !loading && !error)} inert={view !== "compare" || loading || !!error} aria-hidden={view !== "compare"}>
            <div className="border-t border-border-subtle">
              <CompareTable
                model={model} rival={rival} rivals={rivals} rows={rows}
                sample={sample} labels={labels} onPickRival={pickRival}
              />
            </div>
          </div>
        )}
        {loading && (
          <div className={panel(true)} aria-hidden="true">
            <div className="animate-pulse border-t border-border-subtle py-5 motion-reduce:animate-none">
              <div className="grid grid-cols-3 gap-4">
                {[0, 1, 2].map((i) => (
                  <div key={i}>
                    <div className="h-[18px] w-16 rounded bg-surface-muted" />
                    <div className="mt-2 h-[28px] w-20 rounded bg-surface-muted" />
                  </div>
                ))}
              </div>
              <div className="mt-10 h-[38px] w-40 rounded bg-surface-muted" />
              <div className="mt-4 h-[6px] rounded-full bg-surface-muted" />
              <div className="mt-12 space-y-6">
                {[0, 1, 2].map((i) => <div key={i} className="h-[2px] rounded bg-surface-muted" />)}
              </div>
            </div>
          </div>
        )}
        {error && !loading && (
          <div className={panel(true)} role="alert">
            <div className="border-t border-border-subtle px-7 py-5">
              <p className="font-medium">Couldn't load model details</p>
              <p className="mt-1 text-secondary">{error}</p>
              {onRetry && (
                <button
                  type="button" onClick={onRetry}
                  className="mt-3 h-8 rounded-[13px] border border-border bg-surface px-3 font-medium outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {labels.retry}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      <footer className="mt-4 flex @max-[480px]:mt-3 flex-wrap items-center gap-3 border-t border-border-subtle pt-4">
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-secondary">
          <bdi dir="ltr">{model.id}</bdi>
        </span>
        <CopyIdButton id={model.id} labels={labels} onCopyId={onCopyId} />
        {onSelect && (
          <button
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(model)}
            className="flex h-8 items-center gap-1.5 @max-[480px]:h-11 rounded-[13px] px-3 font-medium text-control-thumb outline-none focus-visible:ring-2 focus-visible:ring-focus"
            style={{ background: ACCENT_FILL }}
          >
            {selected && <Check size={14} strokeWidth={1.5} />}
            {selected ? "Selected" : selectLabel}
          </button>
        )}
      </footer>
      <span className="sr-only" role="status">
        {loading
          ? labels.loading
          : view === "compare" && rival
            ? `Comparing ${model.name} with ${rival.name}`
            : `Showing ${model.name} details`}
      </span>
    </article>
    </div>
  );
}
export default ModelCard;
