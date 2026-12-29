import { drawAnomalies } from "./marks";
import {
  TOP, plotBox, valueAt, xFor, yFor, type Palette, type View,
} from "./view";

export type { Palette, View } from "./view";
export { plotBox, valueAt, xFor, yFor } from "./view";

function niceStep(span: number) {
  const raw = span / 2.4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 2.5, 5, 10]) if (raw <= m * mag) return m * mag;
  return 10 * mag;
}

function drawGrid(ctx: CanvasRenderingContext2D, view: View, pal: Palette) {
  const box = plotBox(view.w, view.h, view.rtl);
  const [lo, hi] = view.domain;
  const step = niceStep(hi - lo);
  ctx.font = `12px ${pal.font}`;
  ctx.direction = "ltr";
  ctx.textBaseline = "middle";
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
    const y = yFor(view, v);
    if (y < box.y + 8 || y > box.y + box.h - 6) continue;
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(box.x, Math.round(y) + 0.5);
    ctx.lineTo(box.x + box.w, Math.round(y) + 0.5);
    ctx.stroke();
    ctx.fillStyle = pal.muted;
    ctx.textAlign = view.rtl ? "right" : "left";
    ctx.fillText(view.formatTick(v), view.rtl ? box.x - 10 : box.x + box.w + 10, y);
  }
  // Relative time labels, thinned as the plot narrows.
  const steps = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
  const stepSec =
    steps.find((s) => (s * 1000 * box.w) / view.windowMs >= 72) ?? 600;
  ctx.fillStyle = pal.muted;
  for (let off = 0; off * 1000 <= view.windowMs + 1; off += stepSec) {
    const x = xFor(view, view.end - off * 1000);
    const label =
      off === 0 ? view.nowLabel : off < 60 ? `-${off}s` : `-${off / 60}m`;
    const atStart = view.rtl ? off === 0 : off * 1000 >= view.windowMs;
    const atEnd = view.rtl ? off * 1000 >= view.windowMs : off === 0;
    ctx.textAlign = atStart ? "left" : atEnd ? "right" : "center";
    ctx.fillText(label, x, box.y + box.h + 13);
  }
}

function drawLine(ctx: CanvasRenderingContext2D, view: View, pal: Palette) {
  const box = plotBox(view.w, view.h, view.rtl);
  const start = view.end - view.windowMs;
  const pts: { x: number; y: number }[] = [];
  const head = valueAt(view.points, view.end);
  const tail = valueAt(view.points, start);
  if (tail != null) pts.push({ x: xFor(view, start), y: yFor(view, tail) });
  for (const p of view.points) {
    if (p.t <= start) continue;
    if (p.t >= view.end) break;
    pts.push({ x: xFor(view, p.t), y: yFor(view, p.value) });
  }
  if (head != null) pts.push({ x: xFor(view, view.end), y: yFor(view, head) });
  if (pts.length < 2) return;
  const path = new Path2D();
  path.moveTo(pts[0]!.x, pts[0]!.y);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[Math.min(pts.length - 1, i + 2)]!;
    const yLo = Math.min(p1.y, p2.y);
    const yHi = Math.max(p1.y, p2.y);
    const clampY = (y: number) => Math.min(yHi, Math.max(yLo, y));
    path.bezierCurveTo(
      p1.x + (p2.x - p0.x) / 6,
      clampY(p1.y + (p2.y - p0.y) / 6),
      p2.x - (p3.x - p1.x) / 6,
      clampY(p2.y - (p3.y - p1.y) / 6),
      p2.x,
      p2.y,
    );
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y - TOP, box.w, box.h + TOP);
  ctx.clip();
  const fill = new Path2D(path);
  fill.lineTo(pts[pts.length - 1]!.x, box.y + box.h);
  fill.lineTo(pts[0]!.x, box.y + box.h);
  fill.closePath();
  ctx.globalAlpha = 0.09;
  ctx.fillStyle = pal.accent;
  ctx.fill(fill);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke(path);
  if (head != null) {
    ctx.beginPath();
    ctx.arc(xFor(view, view.end), yFor(view, head), 3.5, 0, Math.PI * 2);
    ctx.fillStyle = pal.accent;
    ctx.fill();
  }
  ctx.restore();
}

export function drawStream(
  ctx: CanvasRenderingContext2D,
  view: View,
  pal: Palette,
) {
  ctx.clearRect(0, 0, view.w, view.h);
  drawGrid(ctx, view, pal);
  if (!view.points.length) return;
  drawLine(ctx, view, pal);
  drawAnomalies(ctx, view, pal);
  if (view.probeT != null) {
    const box = plotBox(view.w, view.h, view.rtl);
    const v = valueAt(view.points, view.probeT);
    const x = xFor(view, view.probeT);
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = pal.foreground;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, box.y - TOP + 2);
    ctx.lineTo(Math.round(x) + 0.5, box.y + box.h);
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (v != null) {
      ctx.beginPath();
      ctx.arc(x, yFor(view, v), 4, 0, Math.PI * 2);
      ctx.fillStyle = pal.accent;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = pal.surface;
      ctx.stroke();
    }
  }
}
