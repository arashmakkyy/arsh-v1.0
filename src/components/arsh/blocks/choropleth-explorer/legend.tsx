import { formatTick, type Bin } from "./math";
import type { ChoroplethMetric } from "./types";

export function binColor(bin: Bin, scale = 1): string {
  const base = bin.negative
    ? "light-dark(oklch(from var(--tone-amber) calc(l + 0.13) calc(c + 0.04) calc(h + 12)), oklch(from var(--tone-amber) calc(l - 0.14) calc(c + 0.03) calc(h + 5)))"
    : "light-dark(var(--accent), oklch(from var(--accent) calc(l + 0.05) calc(c + 0.01) h))";
  return `color-mix(in srgb, ${base} ${Math.round(bin.alpha * scale * 100)}%, transparent)`;
}

export const NO_DATA_COLOR =
  "color-mix(in oklab, var(--foreground) 7%, var(--surface))";

export function Legend({
  bins,
  metric,
  hasNoData,
  noAccounts,
  activeBin,
  onBin,
  noun,
}: {
  bins: Bin[];
  metric: ChoroplethMetric;
  hasNoData: boolean;
  noAccounts: string;
  activeBin: number | null;
  onBin: (index: number | null) => void;
  noun: string;
}) {
  const ticks = bins.slice(1).map((bin) => formatTick(bin.lo, metric));
  return (
    <div>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <div dir="ltr" className="w-full max-w-[420px] pe-4 @max-[819px]:max-w-none @max-[819px]:pe-0">
          <div className="flex" role="group" aria-label={`Shaded by ${metric.label.toLowerCase()}`}>
            {bins.map((bin, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={activeBin === i}
                aria-label={`${bin.count} ${noun}, ${
                  i === 0
                    ? `under ${formatTick(bin.hi, metric)}`
                    : i === bins.length - 1
                      ? `${formatTick(bin.lo, metric)} and over`
                      : `${formatTick(bin.lo, metric)} to ${formatTick(bin.hi, metric)}`
                }`}
                onMouseEnter={() => onBin(i)}
                onMouseLeave={() => onBin(null)}
                onFocus={() => onBin(i)}
                onBlur={() => onBin(null)}
                onClick={() => onBin(activeBin === i ? null : i)}
                className="h-7 flex-1 px-px outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span
                  aria-hidden
                  className={`block h-2.5 w-full transition-opacity ${
                    i === 0 ? "rounded-s-[5px] rounded-e-[2px]" : ""
                  } ${i === bins.length - 1 ? "rounded-e-[5px] rounded-s-[2px]" : "rounded-[2px]"} ${
                    activeBin !== null && activeBin !== i ? "opacity-40" : ""
                  }`}
                  style={{ background: binColor(bin) }}
                />
              </button>
            ))}
          </div>
          <div className="relative h-4 w-[calc(100%-16px)] text-xs leading-4 text-muted @max-[819px]:w-full" dir="ltr">
            {ticks.map((tick, i) => (
              <span
                key={i}
                className="absolute -translate-x-full tabular-nums"
                style={{ insetInlineStart: `${((i + 1) / bins.length) * 100}%` }}
              >
                {tick}
              </span>
            ))}
          </div>
        </div>
        {hasNoData && (
          <button
            type="button"
            aria-pressed={activeBin === -1}
            onMouseEnter={() => onBin(-1)}
            onMouseLeave={() => onBin(null)}
            onFocus={() => onBin(-1)}
            onBlur={() => onBin(null)}
            onClick={() => onBin(activeBin === -1 ? null : -1)}
            className="flex h-7 items-center gap-2 text-xs text-secondary outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span
              aria-hidden
              className="block h-2.5 w-[18px] rounded-[5px]"
              style={{ background: NO_DATA_COLOR }}
            />
            <span dir="auto">{noAccounts}</span>
          </button>
        )}
      </div>
    </div>
  );
}
