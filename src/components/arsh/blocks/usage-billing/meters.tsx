import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { dayLabel, fill, formatMeter } from "./data";
import {
  ClockGlyph,
  CodeGlyph,
  GlobeGlyph,
  TriangleAlertGlyph,
  UsersGlyph,
} from "./glyphs";
import { motionTokens, pickTransition } from "./motion";
import { ACCENT_BG, HEAD, MUTED, PANEL } from "./styles";
import type { BillingPeriod, Meter, UsageBillingLabels } from "./types";

type Tone = "accent" | "warning" | "danger";

const TONE_BG: Record<Tone, string> = {
  accent: ACCENT_BG,
  warning: "bg-[oklch(from_var(--warning)_calc(l+0.02)_calc(c*1.25)_h)]",
  danger: "bg-[oklch(from_var(--danger)_calc(l+0.01)_calc(c*1.17)_calc(h+15))]",
};
const TONE_TEXT: Record<Tone, string> = {
  accent: "text-secondary",
  warning: "text-[oklch(from_var(--warning)_calc(l+0.02)_calc(c*1.25)_h)]",
  danger: "text-[oklch(from_var(--danger)_calc(l+0.01)_calc(c*1.17)_calc(h+15))]",
};

function MeterIcon({ meter, tone }: { meter: Meter; tone: Tone }) {
  if (tone !== "accent") return <TriangleAlertGlyph className={TONE_TEXT[tone]} />;
  const cls = "text-secondary";
  if (meter.unit === "minutes") return <ClockGlyph className={cls} />;
  if (meter.unit === "gigabytes") return <GlobeGlyph className={cls} />;
  if (meter.unit === "seats") return <UsersGlyph className={cls} />;
  return <CodeGlyph className={cls} />;
}

export function meterState(meter: Meter, limit: number, period: BillingPeriod) {
  const projected = (meter.used * period.days) / Math.max(1, period.today);
  const ratio = limit > 0 ? meter.used / limit : 0;
  const over = limit > 0 ? projected / limit - 1 : 0;
  let tone: Tone = "accent";
  if (meter.unit === "seats") {
    if (ratio >= 0.9) tone = "danger";
  } else if (over >= 0.1 || ratio >= 0.92) {
    tone = "danger";
  } else if (over > 0) {
    tone = "warning";
  }
  return { projected, ratio, over, tone };
}

function MeterRow({
  meter,
  limit,
  period,
  labels,
  index,
}: {
  meter: Meter;
  limit: number;
  period: BillingPeriod;
  labels: UsageBillingLabels;
  index: number;
}) {
  const reduced = useReducedMotion();
  const { projected, ratio, over, tone } = meterState(meter, limit, period);
  const usedPct = Math.min(100, ratio * 100);
  const aheadPct =
    meter.unit === "seats"
      ? usedPct
      : Math.min(100, (projected / Math.max(1, limit)) * 100);
  const left = Math.max(0, limit - meter.used);
  const note =
    meter.unit === "seats"
      ? tone === "danger"
        ? `${labels.nearLimit} ${fill(labels.seatsLeft, { count: left })}`
        : fill(labels.seatsLeft, { count: left })
      : `${labels.projected} ${formatMeter(meter, projected)}${
          over > 0 ? `, ${Math.round(over * 100)}% ${labels.over}` : ""
        }`;
  const bar = (pct: number, extra: string, delay: number) => (
    <motion.span
      className={cn("absolute inset-y-0 start-0 rounded-full", TONE_BG[tone], extra)}
      initial={reduced ? false : { width: 0 }}
      animate={{ width: `${pct}%` }}
      transition={pickTransition(reduced, {
        ...motionTokens.spring.smooth,
        delay: reduced ? 0 : delay,
      })}
    />
  );
  return (
    <li className="grid gap-2">
      <div className="flex h-[21.7px] items-baseline justify-between gap-3">
        <span className="flex items-center gap-1.5 text-[13px] leading-[18.85px] font-medium">
          <MeterIcon meter={meter} tone={tone} />
          <bdi dir="ltr">{meter.name}</bdi>
        </span>
        <span dir="ltr" className={cn("text-[13px] leading-[20.3px] whitespace-nowrap", MUTED)}>
          <strong className="text-[14px] font-medium text-foreground">
            {formatMeter(meter, meter.used)}
          </strong>{" "}
          {labels.of}{" "}
          <motion.span
            key={limit}
            initial={reduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
            className="inline-block"
          >
            {formatMeter(meter, limit)}
          </motion.span>
        </span>
      </div>
      <div
        role="meter"
        aria-label={meter.name}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(meter.used, limit)}
        aria-valuetext={`${formatMeter(meter, meter.used)} ${labels.of} ${formatMeter(meter, limit)}. ${note}`}
        className="relative h-2 overflow-hidden rounded-full bg-[color:color-mix(in_oklab,var(--foreground)_4%,var(--surface))] dark:bg-surface-muted"
      >
        {bar(aheadPct, "opacity-[0.22]", index * 0.06)}
        {bar(usedPct, "", index * 0.06)}
      </div>
      <div className="flex items-baseline justify-between gap-3 text-xs leading-[17.4px]">
        <span className={tone === "accent" ? MUTED : "text-secondary"}>
          <bdi dir="ltr">{note}</bdi>
        </span>
        {meter.overage ? (
          <span className={cn("hidden whitespace-nowrap @min-[900px]:block", MUTED)}>
            <bdi dir="ltr">{meter.overage}</bdi>
          </span>
        ) : null}
      </div>
    </li>
  );
}

export function MetersPanel({
  meters,
  limits,
  period,
  labels,
}: {
  meters: Meter[];
  limits: Record<string, number>;
  period: BillingPeriod;
  labels: UsageBillingLabels;
}) {
  return (
    <section aria-label={labels.usage} className={cn(PANEL, "min-w-0 p-5 @min-[700px]:col-span-2")}>
      <div className="flex h-5 items-start justify-between gap-3">
        <h3 className={cn(HEAD, "font-medium")}>{labels.usage}</h3>
        <span className={cn("text-xs leading-[17.4px]", MUTED)}>
          <bdi dir="ltr">
            {labels.resets} {dayLabel(period, period.days)}
          </bdi>
        </span>
      </div>
      <ul className="mt-4 grid gap-x-10 gap-y-5 @min-[560px]:grid-cols-2">
        {meters.map((meter, i) => (
          <MeterRow
            key={meter.id}
            meter={meter}
            limit={limits[meter.id] ?? meter.limit}
            period={period}
            labels={labels}
            index={i}
          />
        ))}
      </ul>
    </section>
  );
}
