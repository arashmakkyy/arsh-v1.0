"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { MrrPeriod } from "./data";
import { barLabel, domainFor, levels, movementAria, tickLabel, type MrrUnit } from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import { cn } from "./cn";

const KIND_FILL: Record<string, string> = {
  start: "var(--mrr-accent)",
  end: "var(--mrr-accent)",
  gain: "var(--mrr-pos)",
  loss: "var(--mrr-neg)",
};

function barPath(x: number, y: number, w: number, h: number, rTop: number, rBottom: number): string {
  const rt = Math.min(rTop, w / 2, h);
  const rb = Math.min(rBottom, w / 2, h - rt);
  return [
    `M${x} ${y + rt}`,
    `a${rt} ${rt} 0 0 1 ${rt} ${-rt}`,
    `h${w - 2 * rt}`,
    `a${rt} ${rt} 0 0 1 ${rt} ${rt}`,
    `v${h - rt - rb}`,
    rb > 0 ? `a${rb} ${rb} 0 0 1 ${-rb} ${rb}` : "",
    `h${-(w - 2 * rb)}`,
    rb > 0 ? `a${rb} ${rb} 0 0 1 ${-rb} ${-rb}` : "",
    "z",
  ].join("");
}

export function MrrChart({
  period,
  unit,
  selected,
  onSelect,
  onPreview,
}: {
  period: MrrPeriod;
  unit: MrrUnit;
  selected: number;
  onSelect: (i: number) => void;
  onPreview: (i: number | null) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(608);
  const reduced = useReducedMotion();
  const transition = pickTransition(reduced, { duration: 0.5, ease: motionTokens.ease.standard });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => { if (entry) setWidth(entry.contentRect.width); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const compact = width < 560;
  const height = compact ? 251 : 267;
  const baseline = height - (compact ? 48.5 : 34.5);
  const topPad = compact ? 27.5 : 29.5;
  const start = period.movements[0]?.amount ?? 0;
  const lv = levels(period);
  const display = lv.map((v) => (unit === "usd" ? v : (v / start) * 100));
  const domain = domainFor(display);
  const scale = (baseline - topPad) / (domain.max - domain.min);
  const y = (v: number) => Math.round(baseline + 0.5 - (v - domain.min) * scale);

  const plotLeft = 48;
  const slot = (width - plotLeft) / period.movements.length;
  const barW = Math.min(45, slot * 0.5625);
  const center = (i: number) => plotLeft + slot * (i + 0.5);
  const barX = (i: number) => center(i) - barW / 2;

  const bars = period.movements.map((m, i) => {
    const top = m.kind === "start" || m.kind === "end"
      ? y(display[i] ?? 0)
      : Math.min(y(display[i - 1] ?? 0), y(display[i] ?? 0));
    const bottom = m.kind === "start" || m.kind === "end"
      ? Math.round(baseline + 0.5)
      : Math.max(y(display[i - 1] ?? 0), y(display[i] ?? 0));
    return { m, i, top, bottom, h: Math.max(bottom - top, 2) };
  });

  const moveSelection = (next: number) => {
    const wrapped = (next + period.movements.length) % period.movements.length;
    onSelect(wrapped);
    wrapRef.current
      ?.querySelectorAll<HTMLButtonElement>("[role='radio']")
      [wrapped]?.focus();
  };

  return (
    <div ref={wrapRef} className="relative w-full min-w-0 overflow-hidden" style={{ height }} dir="ltr">
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`Waterfall chart of MRR movement for ${period.label}: ${period.movements
          .map((m) => movementAria(m, unit, start))
          .join("; ")}`}
        className="block"
      >
        {domain.ticks.map((tick) => {
          const ty = baseline - (tick - domain.min) * scale;
          return (
            <g key={`${unit}-${tick}`}>
              <motion.line
                x1={plotLeft + 0.4}
                x2={width}
                stroke={tick === domain.min ? "var(--mrr-link)" : "var(--mrr-line)"}
                strokeWidth={1}
                initial={false}
                animate={{ y1: ty, y2: ty, opacity: 1 }}
                transition={transition}
              />
              <motion.text
                x={38.4}
                textAnchor="end"
                fontSize={11}
                fill="var(--mrr-muted)"
                initial={false}
                animate={{ y: ty + 4 }}
                transition={transition}
              >
                {tickLabel(tick, unit)}
              </motion.text>
            </g>
          );
        })}

        {bars.slice(0, -1).map(({ i }) => (
          <motion.line
            key={`link-${i}`}
            x1={barX(i) + barW}
            x2={barX(i + 1)}
            stroke="var(--mrr-link)"
            strokeWidth={1}
            strokeDasharray="3 3"
            initial={false}
            animate={{ y1: y(display[i] ?? 0) - 0.5, y2: y(display[i] ?? 0) - 0.5 }}
            transition={transition}
          />
        ))}

        {bars.map(({ m, i, top, h }) => (
          <motion.path
            key={m.id}
            fill={KIND_FILL[m.kind]}
            initial={false}
            animate={{
              d: barPath(barX(i), top, barW, h, m.kind === "gain" || m.kind === "loss" ? 2 : 3,
                m.kind === "gain" || m.kind === "loss" ? 2 : 0),
            }}
            transition={transition}
          />
        ))}

        {bars
          .filter(({ m }) => m.kind === "start" || m.kind === "end")
          .map(({ m, i, bottom }) => (
            <motion.path
              key={`break-${m.id}`}
              fill="var(--surface)"
              initial={false}
              animate={{
                d: `M${barX(i)} ${bottom - 5}L${barX(i) + barW} ${bottom - 11}L${barX(i) + barW} ${bottom - 8.5}L${barX(i)} ${bottom - 2.5}z`,
              }}
              transition={transition}
            />
          ))}

        <motion.rect
          y={baseline + 2.5}
          width={barW}
          height={2}
          fill="var(--mrr-accent)"
          initial={false}
          animate={{ x: barX(selected) }}
          transition={pickTransition(reduced, motionTokens.spring.responsive)}
        />

        {bars.map(({ m, i, top, bottom }) => (
          <g key={`labels-${m.id}`}>
            {!compact && (
              <motion.text
                x={center(i)}
                textAnchor="middle"
                fontSize={12}
                fontWeight={500}
                fill="var(--foreground)"
                initial={false}
                animate={{ y: m.kind === "loss" ? bottom + 18 : top - 9 }}
                transition={transition}
              >
                {barLabel(m, unit, start)}
              </motion.text>
            )}
            <text
              x={center(i)}
              y={baseline + 24.5 + (compact && i % 2 === 1 ? 14 : 0)}
              textAnchor="middle"
              fontSize={12}
              fill={i === selected ? "var(--mrr-accent-ink)" : "var(--mrr-muted)"}
            >
              {compact ? m.shortAxis : m.axis}
            </text>
          </g>
        ))}
      </svg>

      <div
        role="radiogroup"
        aria-label="MRR movements"
        className="absolute inset-0"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); moveSelection(selected + 1); }
          else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); moveSelection(selected - 1); }
          else if (e.key === "Home") { e.preventDefault(); moveSelection(0); }
          else if (e.key === "End") { e.preventDefault(); moveSelection(period.movements.length - 1); }
        }}
        onMouseLeave={() => onPreview(null)}
      >
        {period.movements.map((m, i) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={i === selected}
            aria-label={movementAria(m, unit, start)}
            tabIndex={i === selected ? 0 : -1}
            onClick={() => onSelect(i)}
            onMouseEnter={(e) => {
              if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) onPreview(i);
              void e;
            }}
            className={cn(
              "absolute top-0 h-full cursor-pointer rounded-md outline-none",
              "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[color:var(--mrr-accent)]",
            )}
            style={{ left: plotLeft + slot * i, width: slot }}
          />
        ))}
      </div>
    </div>
  );
}
