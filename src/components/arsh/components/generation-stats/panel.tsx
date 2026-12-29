import { useState, type ReactNode } from "react";
import { AlertCircle, Check, Copy, RotateCcw } from "lucide-react";
import { fmtCost, fmtInt, fmtMs, fmtRate } from "./format";
import type {
  GenerationModel, GenerationPricing, GenerationUsage,
} from "./types";

export function ErrorRow({
  error, onRetry,
}: {
  error: string;
  onRetry?: () => void;
}) {
  return (
    <div className="mx-2 mb-2 flex items-center gap-2.5 rounded-[14px] bg-[color-mix(in_oklab,var(--danger)_8%,var(--surface))] py-1.5 ps-2.5 pe-2">
      <AlertCircle
        size={16} strokeWidth={1.5} aria-hidden="true"
        className="flex-none text-[oklch(from_var(--danger)_calc(min(l,0.58))_calc(min(c_*_1.4,0.21))_25)]"
      />
      <p className="min-w-0 flex-1 text-[13px] leading-5 text-foreground">
        <bdi>{error}</bdi>
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-9 flex-none cursor-pointer items-center gap-1.5 rounded-[13px] bg-surface px-3 text-[13px] font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border)] transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}

interface Row {
  label: string;
  tokens: number;
  rate?: number;
  cost?: number;
}

export function Breakdown({
  model, usage, pricing, ttftMs, durationMs, note, copyJson,
}: {
  model: GenerationModel;
  usage: GenerationUsage;
  pricing?: GenerationPricing;
  ttftMs?: number;
  durationMs?: number;
  note?: ReactNode;
  copyJson: string;
}) {
  const [copied, setCopied] = useState(false);
  const input = usage.inputTokens ?? 0;
  const cached = Math.min(usage.cachedTokens ?? 0, input);
  const output = usage.outputTokens ?? 0;
  const reasoning = usage.reasoningTokens ?? 0;
  const rows: Row[] = [
    {
      label: "Input", tokens: Math.max(0, input - cached),
      rate: pricing?.input,
      cost: pricing ? ((input - cached) * pricing.input) / 1e6 : undefined,
    },
    {
      label: "Cached input", tokens: cached,
      rate: pricing ? (pricing.cachedInput ?? pricing.input) : undefined,
      cost: pricing
        ? (cached * (pricing.cachedInput ?? pricing.input)) / 1e6
        : undefined,
    },
    {
      label: "Output", tokens: output, rate: pricing?.output,
      cost: pricing ? (output * pricing.output) / 1e6 : undefined,
    },
  ];
  if (reasoning > 0) {
    rows.push({
      label: "Reasoning", tokens: reasoning, rate: pricing?.output,
      cost: pricing ? (reasoning * pricing.output) / 1e6 : undefined,
    });
  }
  const totalTokens = input + output + reasoning;
  const totalCost = rows.reduce((a, r) => a + (r.cost ?? 0), 0);
  const showRate = pricing != null;
  const showCost = pricing != null || usage.costUsd != null;
  const gen =
    durationMs != null && ttftMs != null
      ? Math.max(0, durationMs - ttftMs)
      : undefined;
  const ttftShare =
    durationMs && ttftMs != null
      ? Math.min(100, Math.max(2, (ttftMs / durationMs) * 100))
      : 0;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 border-t border-border-subtle px-[18px] pt-4 pb-2.5">
      {ttftMs != null && durationMs != null && gen != null && (
        <section aria-label="Latency">
          <div aria-hidden="true" className="flex h-1.5 gap-0.5">
            <span
              className="rounded-full bg-[color-mix(in_oklab,var(--text-muted)_50%,transparent)]"
              style={{ width: `${ttftShare}%` }}
            />
            <span className="flex-1 rounded-full bg-accent" />
          </div>
          <dl className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs leading-4">
            <div className="flex items-center gap-1.5">
              <dt className="flex items-center gap-1.5 font-medium text-muted">
                <span aria-hidden="true" className="size-2 rounded-full bg-[color-mix(in_oklab,var(--text-muted)_50%,transparent)]" />
                First token
              </dt>
              <dd className="tabular-nums text-foreground">{fmtMs(ttftMs)}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <dt className="flex items-center gap-1.5 font-medium text-muted">
                <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
                Generation
              </dt>
              <dd className="tabular-nums text-foreground">{fmtMs(gen)}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <dt className="font-medium text-muted">Total</dt>
              <dd className="tabular-nums text-foreground">{fmtMs(durationMs)}</dd>
            </div>
          </dl>
        </section>
      )}
      <table className="w-full border-collapse text-[13px]">
        <caption className="sr-only">Token usage and cost</caption>
        <thead>
          <tr className="shadow-[inset_0_-1px_0_var(--border-subtle)]">
            <th scope="col" className="h-7 text-start align-middle text-xs font-normal text-muted">Type</th>
            <th scope="col" className="h-7 ps-6 text-end align-middle text-xs font-normal text-muted">Tokens</th>
            {showRate && (
              <th scope="col" className="h-7 ps-6 text-end align-middle text-xs font-normal text-muted max-[439px]:hidden">Rate</th>
            )}
            {showCost && (
              <th scope="col" className="h-7 ps-6 text-end align-middle text-xs font-normal text-muted">Cost</th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="h-8">
              <th scope="row" className="text-start align-middle font-normal text-secondary">{r.label}</th>
              <td className="ps-6 text-end align-middle tabular-nums text-foreground">{fmtInt(r.tokens)}</td>
              {showRate && (
                <td className="ps-6 text-end align-middle tabular-nums text-muted max-[439px]:hidden">
                  {r.rate != null ? <bdi>{fmtRate(r.rate)}</bdi> : "–"}
                </td>
              )}
              {showCost && (
                <td className="ps-6 text-end align-middle tabular-nums text-foreground">
                  {r.cost != null ? fmtCost(r.cost) : "–"}
                </td>
              )}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="h-8 shadow-[inset_0_1px_0_var(--border-subtle)]">
            <th scope="row" className="text-start align-middle font-normal text-foreground">Total</th>
            <td className="ps-6 text-end align-middle tabular-nums text-foreground">{fmtInt(totalTokens)}</td>
            {showRate && <td className="ps-6 max-[439px]:hidden" />}
            {showCost && (
              <td className="ps-6 text-end align-middle tabular-nums text-foreground">
                {fmtCost(usage.costUsd ?? totalCost)}
              </td>
            )}
          </tr>
        </tfoot>
      </table>
      <div className="flex min-h-7 items-center gap-3">
        {note != null && (
          <p className="min-w-0 flex-1 truncate text-xs leading-4 text-muted">
            <bdi>{note}</bdi>
          </p>
        )}
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : `Copy ${model.name} stats as JSON`}
          className="ms-auto grid size-7 flex-none cursor-pointer place-items-center rounded-[9px] text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {copied
            ? <Check size={15} strokeWidth={1.5} aria-hidden="true" />
            : <Copy size={15} strokeWidth={1.5} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
