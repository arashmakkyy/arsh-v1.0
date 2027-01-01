import { useEffect, useRef } from "react";
import type { AverageId, Candle, RangeId } from "./types";
import { MONTHS, movingAverage } from "./series";

interface Props {
  candles: Candle[];
  range: RangeId;
  averages: AverageId[];
  crosshair: number | null;
  view: { start: number; count: number };
  lastPrice: number;
  up: boolean;
  onCrosshair: (index: number | null) => void;
  onView: (view: { start: number; count: number }) => void;
  label: string;
}

function niceStep(span: number, plotH: number) {
  const raw = span / Math.max(4, Math.min(11, plotH / 48));
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of [1, 2, 2.5, 5, 10]) if (raw <= m * pow) return m * pow;
  return 10 * pow;
}

export function Chart({ candles, range, averages, crosshair, view, lastPrice, up, onCrosshair, onView, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; start: number } | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      const cs = getComputedStyle(canvas);
      const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
      const green = v("--tone-green", "oklch(50% 0.12 162)");
      const rose = v("--tone-rose", "oklch(53% 0.18 10)");
      const muted = v("--text-muted", "oklch(59% 0 0)");
      const grid = v("--border-subtle", "oklch(96.5% 0 0)");
      const blue = v("--tone-sky", "oklch(51% 0.11 240)");
      const amber = v("--tone-amber", "oklch(55% 0.12 68)");
      const W = rect.width, H = rect.height;
      const axisW = 56, top = 34, volH = Math.min(82, H * 0.13), labelH = 22;
      const plotW = W - axisW, plotH = H - top - volH - labelH;
      const start = Math.max(0, Math.min(view.start, candles.length - 1));
      const visible = candles.slice(start, start + view.count);
      if (!visible.length) return;
      const minLow = Math.min(...visible.map(c => c.low));
      const maxHigh = Math.max(...visible.map(c => c.high));
      let step = niceStep(maxHigh - minLow || 1, plotH);
      if (W < 360) step *= 2;
      // Plot bounds sit half a step beyond the outer gridlines (reference
      // 6M: bounds 175-275, labels 180-270), so no extra 170 label appears.
      const loLabel = Math.floor(minLow / step) * step;
      const hiLabel = Math.ceil(maxHigh / step) * step;
      const lo = loLabel - step / 2, hi = hiLabel + step / 2;
      const y = (p: number) => top + (1 - (p - lo) / (hi - lo)) * plotH;
      const slot = plotW / visible.length;
      const x = (i: number) => i * slot + slot / 2;
      ctx.clearRect(0, 0, W, H);
      ctx.font = "11.5px Inter, sans-serif";
      ctx.textBaseline = "middle";
      for (let p = loLabel; p <= hiLabel + 0.001; p += step) {
        if (W < 500 && p === hiLabel && maxHigh < p - step * 0.3) continue;
        ctx.strokeStyle = grid; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, y(p)); ctx.lineTo(plotW, y(p)); ctx.stroke();
        ctx.fillStyle = muted; ctx.textAlign = "left";
        ctx.fillText(p.toFixed(2), plotW + 8, y(p));
      }
      if (range !== "1D" && range !== "5D") {
        ctx.strokeStyle = grid; ctx.lineWidth = 1;
        let m = -1;
        visible.forEach((c, i) => {
          const mo = new Date(c.time).getMonth();
          if (mo !== m) { m = mo; ctx.beginPath(); ctx.moveTo(x(i), top); ctx.lineTo(x(i), top + plotH); ctx.stroke(); }
        });
      }
      // volume (reference band: median bar ~52px, tallest ~91px at desktop,
      // deeper fill than the candle wash)
      const volTop = top + plotH + 14;
      visible.forEach((c, i) => {
        ctx.fillStyle = c.close >= c.open ? green : rose;
        ctx.globalAlpha = 0.4;
        const h = c.volume * volH * 1.24;
        ctx.fillRect(x(i) - Math.max(1, slot * 0.32), volTop + (volH - 18 - h), Math.max(1.6, slot * 0.64), h);
      });
      ctx.globalAlpha = 1;
      // month / time labels
      ctx.fillStyle = muted; ctx.textAlign = "center";
      let lastMonth = -1;
      visible.forEach((c, i) => {
        const d = new Date(c.time);
        if (range === "1D" || range === "5D") {
          if (i % Math.ceil(visible.length / 5) === 0)
            ctx.fillText(`${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`, x(i), H - 9);
        } else if (d.getMonth() !== lastMonth) {
          lastMonth = d.getMonth();
          if (x(i) > 14 && x(i) < plotW - 10) ctx.fillText(MONTHS[d.getMonth()]!, x(i), H - 9);
        }
      });
      // candles
      const bodyW = Math.max(1.6, Math.min(7, slot * 0.68));
      visible.forEach((c, i) => {
        const color = c.close >= c.open ? green : rose;
        ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x(i), y(c.high)); ctx.lineTo(x(i), y(c.low)); ctx.stroke();
        const t = y(Math.max(c.open, c.close)), b = y(Math.min(c.open, c.close));
        ctx.fillRect(x(i) - bodyW / 2, t, bodyW, Math.max(1, b - t));
      });
      // moving averages
      const drawMa = (period: number, color: string) => {
        const ma = movingAverage(candles, period);
        ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.beginPath();
        let started = false;
        visible.forEach((_, i) => {
          const val = ma[start + i];
          if (val == null) return;
          if (!started) { ctx.moveTo(x(i), y(val)); started = true; } else ctx.lineTo(x(i), y(val));
        });
        ctx.stroke();
      };
      if (averages.includes("ma50")) drawMa(50, amber);
      if (averages.includes("ma20")) drawMa(20, blue);
      // last price line + pill
      if (lastPrice >= lo && lastPrice <= hi) {
        ctx.strokeStyle = up ? green : rose; ctx.setLineDash([2, 3]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, y(lastPrice)); ctx.lineTo(plotW, y(lastPrice)); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = up ? green : rose;
        const label = lastPrice.toFixed(2);
        const w = ctx.measureText(label).width + 12;
        ctx.beginPath(); ctx.roundRect(plotW + 2, y(lastPrice) - 10, Math.min(w, axisW - 2), 20, 5); ctx.fill();
        ctx.fillStyle = "oklch(100% 0 0)"; ctx.textAlign = "center";
        ctx.fillText(label, plotW + 2 + Math.min(w, axisW - 2) / 2, y(lastPrice) + 0.5);
      }
      // crosshair
      if (crosshair != null && crosshair >= start && crosshair < start + visible.length) {
        const i = crosshair - start;
        ctx.strokeStyle = muted; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(x(i), top); ctx.lineTo(x(i), top + plotH); ctx.stroke();
        ctx.setLineDash([]);
      }
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "data-accent"] });
    return () => { ro.disconnect(); mo.disconnect(); };
  }, [candles, range, averages, crosshair, view, lastPrice, up]);

  const indexAt = (clientX: number) => {
    const rect = ref.current!.getBoundingClientRect();
    const plotW = rect.width - 56;
    const i = Math.floor(((clientX - rect.left) / plotW) * view.count);
    return Math.max(0, Math.min(candles.length - 1, view.start + i));
  };

  return (
    <canvas ref={ref} role="img" aria-label={label} tabIndex={0}
      className="block h-full w-full cursor-crosshair touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-border-strong"
      onPointerMove={e => {
        if (drag.current) {
          const rect = ref.current!.getBoundingClientRect();
          const shift = Math.round(((drag.current.x - e.clientX) / (rect.width - 56)) * view.count);
          onView({ ...view, start: Math.max(0, Math.min(candles.length - view.count, drag.current.start + shift)) });
        } else onCrosshair(indexAt(e.clientX));
      }}
      onPointerDown={e => { drag.current = { x: e.clientX, start: view.start }; }}
      onPointerUp={() => { drag.current = null; }}
      onPointerLeave={() => { drag.current = null; onCrosshair(null); }}
      onKeyDown={e => {
        const cur = crosshair ?? candles.length - 1;
        if (e.key === "ArrowLeft") { e.preventDefault(); onCrosshair(Math.max(0, cur - (e.shiftKey ? 10 : 1))); }
        else if (e.key === "ArrowRight") { e.preventDefault(); onCrosshair(Math.min(candles.length - 1, cur + (e.shiftKey ? 10 : 1))); }
        else if (e.key === "Home") { e.preventDefault(); onCrosshair(0); }
        else if (e.key === "End") { e.preventDefault(); onCrosshair(candles.length - 1); }
        else if (e.key === "Escape") onCrosshair(null);
        else if (e.key === "+" || e.key === "=") onView({ start: view.start, count: Math.max(12, Math.round(view.count * 0.75)) });
        else if (e.key === "-") onView({ start: Math.max(0, view.start - 8), count: Math.min(candles.length, Math.round(view.count * 1.35)) });
        else if (e.key === "0") onView({ start: 0, count: candles.length });
      }} />
  );
}
