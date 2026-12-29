import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { WindowRange } from "../../components/arsh/components/window-range";
import type { WindowRangeValue } from "../../components/arsh/components/window-range";

/** Daily visitors, Apr 1 – Sep 29, with a launch spike in mid-July. */
const VISITS = [
  1692, 1900, 1773, 1411, 1509, 1853, 1817, 1919, 1930, 1892, 1545, 1544, 1982, 1859,
  1897, 1984, 1990, 1479, 1605, 1964, 2080, 2063, 1908, 2011, 1695, 1658, 2070, 2063,
  2154, 2163, 2039, 1631, 1739, 2056, 2019, 2065, 2107, 2080, 1804, 1733, 2220, 2268,
  2064, 2129, 2213, 1766, 1755, 2142, 2343, 2122, 2214, 2218, 1851, 1915, 2291, 2204,
  2279, 2254, 2285, 1848, 1834, 2359, 2391, 2292, 2493, 2374, 2000, 1955, 2452, 2427,
  2432, 2495, 2578, 1942, 2023, 2402, 2511, 2449, 2452, 2479, 2088, 2116, 2421, 2646,
  2427, 2537, 2468, 1963, 2198, 2515, 2652, 2508, 2615, 2667, 2026, 2233, 2788, 2799,
  2807, 2824, 2786, 2110, 2048, 2646, 5465, 5047, 5110, 4609, 3728, 3461, 4261, 3903,
  4094, 3698, 3682, 3076, 2761, 3567, 3324, 3679, 3539, 3638, 2600, 2882, 3301, 3617,
  3448, 3494, 3325, 2647, 2645, 3455, 3249, 3550, 3527, 3539, 2766, 2617, 3310, 3655,
  3333, 3575, 3669, 2654, 2946, 3682, 3747, 3739, 3668, 3529, 2772, 2943, 3754, 3556,
  3493, 3575, 3794, 2928, 2863, 3706, 3764, 3598, 3780, 3654, 2851, 2898, 3931, 3945,
  3792, 3909, 3939, 2900, 3068, 3613, 3786, 3822, 3930, 4018, 3052, 2951, 3816, 1577,
];
const LAST = VISITS.length - 1;
const FIRST = Date.UTC(2026, 3, 1);
const day = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const month = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const TICKS = [30, 61, 91, 122, 153].map((value) => ({
  value,
  label: month.format(FIRST + value * 86_400_000),
}));
const PRESETS = [7, 30, 90];

/**
 * Reference scene: a live visitors report card. The window picks the report
 * period, presets glide it, and today's visitors keep arriving.
 */
export function WindowRangeDemo() {
  const [visits, setVisits] = useState(VISITS);
  const [range, setRange] = useState<WindowRangeValue>([LAST - 29, LAST]);

  useEffect(() => {
    const id = setInterval(() => {
      setVisits((v) => {
        const next = [...v];
        next[LAST] = next[LAST]! + 6 + Math.round(Math.random() * 26);
        return next;
      });
    }, 1600);
    return () => clearInterval(id);
  }, []);

  const { total, change, days } = useMemo(() => {
    const [s, e] = range;
    const sum = (a: number, b: number) =>
      visits.slice(Math.max(a, 0), b + 1).reduce((t, v) => t + v, 0);
    const total = sum(s, e);
    const prev = sum(s - (e - s + 1), s - 1);
    return {
      total,
      change: prev > 0 ? (total / prev - 1) * 100 : 0,
      days: e - s + 1,
    };
  }, [range, visits]);
  const up = change >= 0;
  const Trend = up ? TrendingUp : TrendingDown;

  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center px-6 py-2 sm:p-8"
    >
      <div className="w-full max-w-[744px] px-[18px] pb-[18px] pt-5 text-foreground sm:rounded-3xl sm:border sm:border-border sm:bg-surface">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3.5">
          <div>
            <div className="text-[13px] leading-[1.45] text-secondary">Visitors</div>
            <div className="text-2xl font-medium leading-[1.1] tracking-[-0.01em] tabular-nums">
              {total.toLocaleString("en-US")}
            </div>
            <div className="flex items-center gap-1 pt-[2px] text-xs leading-[1.45]">
              <Trend
                size={16}
                strokeWidth={1.6}
                className={up ? "text-[var(--tone-green)]" : "text-[var(--tone-rose)]"}
              />
              <span
                dir="ltr"
                className={`font-medium tabular-nums ${up ? "text-[var(--tone-green)]" : "text-[var(--tone-rose)]"}`}
              >
                {up ? "+" : "−"}
                {Math.abs(change).toFixed(1)}%
              </span>
              <span dir="ltr" className="text-muted">
                vs previous {days} days
              </span>
            </div>
          </div>
          <div
            role="group"
            aria-label="Report period"
            className="flex h-9 items-center rounded-full bg-surface-muted p-[3px]"
          >
            {PRESETS.map((preset) => {
              const active = days === preset && range[1] === LAST;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRange([LAST - preset + 1, LAST])}
                  className={`relative h-[30px] rounded-full px-3 text-[13px] leading-[1.45] transition-colors ${
                    active ? "text-accent" : "text-secondary hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="window-range-preset"
                      className="absolute inset-0 rounded-full bg-surface shadow-[0_1px_2px_oklch(0_0_0/0.04),0_0_0_1px_var(--border)]"
                      transition={{ type: "spring", stiffness: 440, damping: 34 }}
                    />
                  )}
                  <span className="relative">
                    <bdi dir="ltr">{preset}d</bdi>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-[18px]">
          <WindowRange
            label="Report dates"
            data={visits}
            value={range}
            onValueChange={setRange}
            minSpan={6}
            height={144}
            format={(index) => day.format(FIRST + index * 86_400_000)}
            formatSpan={(span) => `${span + 1} days`}
            ticks={TICKS}
            live
          />
        </div>
      </div>
    </div>
  );
}
