import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { DEFAULT_LABELS as L } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import { Delta, FilterIcon, RowIcon } from "./parts";
import { fmtDay, fmtDur, fmtInt } from "./series";
import type { Dim } from "./types";
import type { ScaledRow } from "./views";

export function DetailPanel({ dim, row, total, series, from, related, onClose, onAddFilter }: {
  dim: Dim; row: ScaledRow; total: number;
  series: number[]; from: number;
  related: { title: string; rows: { name: string; visitors: number }[] };
  onClose: () => void; onAddFilter: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => { closeRef.current?.focus(); }, [row.name]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const w = 324, h = 80;
  const max = Math.max(...series) * 1.08;
  const pts = series.map((v, i) => `${(i / (series.length - 1)) * w},${h - (v / max) * (h - 8) - 2}`).join(" ");
  const relMax = Math.max(1, ...related.rows.map((r) => r.visitors));
  const stats: [string, string][] = [
    ["Page views", fmtInt(row.pageviews)],
    ["Bounce rate", `${row.bounce.toFixed(1)}%`],
    ["Visit duration", fmtDur(row.duration)],
    ["Signups", fmtInt(row.signups)],
  ];

  return (
    <motion.aside
      aria-label={`${row.name} detail`}
      initial={reduced ? { opacity: 0 } : { opacity: 0, x: document.dir === "rtl" ? -16 : 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, x: document.dir === "rtl" ? -16 : 16 }}
      transition={pickTransition(reduced, motionTokens.spring.gentle)}
      className="absolute end-4 top-[76px] z-30 w-[372px] max-w-[calc(100%-24px)] rounded-[20px] border border-border bg-surface p-5 shadow-[var(--shadow-floating)] max-[760px]:inset-x-3 max-[760px]:w-auto"
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <RowIcon icon={row.icon} flag={row.flag} />
            <h3 className="truncate text-[15px] font-semibold" dir="auto">{row.name}</h3>
          </div>
          <p className="mt-1 text-[13px] text-muted">
            {dim.label} · {((row.visitors / Math.max(1, total)) * 100).toFixed(1)}% {L.ofVisitors}
          </p>
        </div>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close detail panel"
          className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-secondary outline-none hover:bg-surface-muted hover:text-foreground focus:outline-2 focus:outline-solid focus:outline-accent">
          <X size={16} strokeWidth={1.5} aria-hidden />
        </button>
      </div>

      <div className="mt-4 flex items-end gap-2">
        <span className="text-[28px] leading-8 font-semibold tracking-[-0.01em] tabular-nums">{fmtInt(row.visitors)}</span>
        <span className="pb-0.5 text-[13px] text-muted">visitors</span>
        <span className="ms-auto pb-1"><Delta value={row.change} /></span>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 w-full" role="img" aria-label="Trend">
        <polyline points={`${pts} ${w},${h} 0,${h}`} fill="var(--accent)" opacity={0.1} stroke="none" />
        <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth={1.8} strokeLinejoin="round" />
      </svg>
      <div className="mt-1 flex justify-between text-[12px] text-muted" dir="ltr">
        <span>{fmtDay(from)}</span>
        <span>{fmtDay(from + series.length - 1)}</span>
      </div>

      <div className="mt-4 grid grid-cols-2 overflow-hidden rounded-[14px] border border-border">
        {stats.map(([label, value], i) => (
          <div key={label} className={`px-3.5 py-3 ${i % 2 === 0 ? "border-e border-border-subtle" : ""} ${i < 2 ? "border-b border-border-subtle" : ""}`}>
            <div className="text-[12px] text-muted">{label}</div>
            <div className="mt-0.5 text-[14px] font-medium tabular-nums">{value}</div>
          </div>
        ))}
      </div>

      <h4 className="mt-5 text-[13px] font-medium">{related.title}</h4>
      <div className="mt-2.5 flex flex-col gap-2.5">
        {related.rows.map((r) => (
          <div key={r.name} className="flex items-center gap-3 text-[13px]">
            <span className="w-[128px] shrink-0 truncate" dir="auto">{r.name}</span>
            <span className="h-[5px] flex-1 overflow-hidden rounded-full bg-surface-muted">
              <span className="block h-full rounded-full bg-accent" style={{ width: `${(r.visitors / relMax) * 100}%` }} />
            </span>
            <span className="w-14 shrink-0 text-end tabular-nums">{fmtInt(r.visitors)}</span>
          </div>
        ))}
      </div>

      <button type="button" onClick={onAddFilter}
        className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-[12px] bg-accent text-[13px] font-medium text-accent-foreground transition-transform active:scale-[0.97]">
        <FilterIcon className="shrink-0" />
        {L.addFilter}
      </button>
    </motion.aside>
  );
}
