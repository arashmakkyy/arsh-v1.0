import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, LoaderCircle, Square } from "lucide-react";
import {
  ClaudeLogo, DeepSeekLogo, GeminiLogo, GrokLogo,
  MetaLogo, MistralLogo, OpenAILogo, QwenLogo,
} from "../../lib/brand-icons";
import type { GenerationProvider, GenerationStatus } from "./types";

export function ProviderMark({
  provider, size = 16,
}: {
  provider: GenerationProvider;
  size?: number;
}) {
  switch (provider) {
    case "anthropic": return <ClaudeLogo size={size} />;
    case "openai": return <OpenAILogo size={size} />;
    case "google": return <GeminiLogo size={size} />;
    case "xai": return <GrokLogo size={size} />;
    case "deepseek": return <DeepSeekLogo size={size} />;
    case "meta": return <MetaLogo size={size} />;
    case "mistral": return <MistralLogo size={size} />;
    case "qwen": return <QwenLogo size={size} />;
  }
}

const TONES: Record<string, string> = {
  accent:
    "border-[color-mix(in_oklab,var(--accent)_28%,transparent)] bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))] text-[oklch(from_var(--accent)_calc(max(l,min(l_+_0.02,0.63)))_c_h)]",
  green:
    "border-[color-mix(in_oklab,var(--tone-green)_30%,transparent)] bg-[color-mix(in_oklab,var(--tone-green)_9%,var(--surface))] text-[oklch(from_var(--tone-green)_calc(min(l_+_0.02,0.58))_calc(min(c_*_1.375,0.165))_150)]",
  red:
    "border-[color-mix(in_oklab,var(--danger)_30%,transparent)] bg-[color-mix(in_oklab,var(--danger)_8%,var(--surface))] text-[oklch(from_var(--danger)_calc(min(l,0.58))_calc(min(c_*_1.4,0.21))_25)]",
  neutral: "border-border bg-surface-muted text-secondary",
};

export function StatusPill({
  status, label,
}: {
  status: GenerationStatus;
  label: string;
}) {
  const reduced = useReducedMotion();
  const tone =
    status === "done" ? "green"
    : status === "error" ? "red"
    : status === "stopped" || status === "idle" ? "neutral"
    : "accent";
  return (
    <span
      className={`inline-flex h-[22px] flex-none items-center gap-1.5 rounded-full border px-2 text-xs leading-4 font-medium whitespace-nowrap ${TONES[tone]}`}
    >
      <span className="grid size-3.5 place-items-center" aria-hidden="true">
        {status === "waiting" || status === "streaming" ? (
          <LoaderCircle
            size={14} strokeWidth={1.5}
            className={reduced ? undefined : "animate-spin"}
          />
        ) : status === "done" ? (
          <motion.svg
            width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.2"
            strokeLinecap="round" strokeLinejoin="round"
          >
            <motion.path
              d="M4 12.5l5 5L20 6.5"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: reduced ? 0 : 0.35, ease: "easeOut" }}
            />
          </motion.svg>
        ) : status === "error" ? (
          <AlertCircle size={14} strokeWidth={1.5} />
        ) : status === "stopped" ? (
          <Square size={11} strokeWidth={1.5} fill="currentColor" />
        ) : (
          <Check size={14} strokeWidth={1.5} />
        )}
      </span>
      <bdi>{label}</bdi>
    </span>
  );
}

export function Sparkline({ samples }: { samples: number[] }) {
  const w = 56;
  const h = 20;
  const pts = samples.length > 1 ? samples : [0, ...(samples[0] ? [samples[0]] : [0])];
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = Math.max(1, max - min);
  const coords = pts.map((v, i) => {
    const x = 2 + (i / (pts.length - 1)) * (w - 6);
    const y = 3 + (1 - (v - min) / span) * (h - 8);
    return [x, y] as const;
  });
  const d = coords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const last = coords[coords.length - 1]!;
  return (
    <svg
      width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true"
      className="flex-none text-accent"
    >
      <line
        x1="0" x2={w} y1={h - 1.5} y2={h - 1.5}
        stroke="var(--border-subtle)" strokeWidth="1"
      />
      {samples.length > 0 && (
        <>
          <path
            d={d} fill="none" stroke="currentColor" strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round"
          />
          <circle cx={last[0]} cy={last[1]} r="2" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export function AnimatedNumber({
  value, format,
}: {
  value: number;
  format: (n: number) => string;
}) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  useEffect(() => {
    if (reduced || value < fromRef.current) {
      fromRef.current = value;
      setDisplay(value);
      return;
    }
    const from = fromRef.current;
    if (from === value) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 100);
      const eased = 1 - (1 - k) * (1 - k);
      const v = from + (value - from) * eased;
      fromRef.current = v;
      setDisplay(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);
  return <span className="tabular-nums">{format(display)}</span>;
}

export function StatsCells({
  ttft, speed, output, cost, samples, formatMs, formatCost, formatInt,
}: {
  ttft?: number;
  speed?: number;
  output: number;
  cost?: number;
  samples: number[];
  formatMs: (n: number) => string;
  formatCost: (n: number) => string;
  formatInt: (n: number) => string;
}) {
  const cells = [
    {
      label: "First token",
      value: ttft != null
        ? <AnimatedNumber value={ttft} format={formatMs} />
        : "–",
    },
    {
      label: "Speed",
      value: (
        <>
          {speed != null
            ? <AnimatedNumber value={speed} format={(n) => String(Math.round(n))} />
            : "–"}
          <span className="text-[13px] text-muted">tok/s</span>
          <Sparkline samples={samples} />
        </>
      ),
    },
    {
      label: "Output tokens",
      value: <AnimatedNumber value={output} format={formatInt} />,
    },
    {
      label: "Cost",
      value: cost != null
        ? <AnimatedNumber value={cost} format={formatCost} />
        : "–",
    },
  ];
  // 4-col: dividers before cells 1-3. 2-col: both start-column cells
  // flush (no ps), divider + ps only on the end-column cells (1 and 3).
  const layout = [
    "pe-4",
    "border-s border-border-subtle ps-4 pe-4 @max-[600px]:pe-0",
    "pe-4 @min-[601px]:border-s @min-[601px]:border-border-subtle @min-[601px]:ps-4",
    "border-s border-border-subtle ps-4",
  ];
  return (
    <dl className="grid grid-cols-2 px-[18px] pt-2 pb-4 @min-[601px]:grid-cols-4 @max-[439px]:px-0">
      {cells.map((cell, i) => (
        <div
          key={cell.label}
          className={`flex flex-col gap-0.5 ${layout[i]} ${
            i >= 2 ? "@max-[600px]:mt-3" : ""
          }`}
        >
          <dt className="text-xs leading-4 font-medium text-muted">
            {cell.label}
          </dt>
          <dd className="flex h-6 items-center gap-1 text-sm leading-6 font-medium">
            {cell.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
