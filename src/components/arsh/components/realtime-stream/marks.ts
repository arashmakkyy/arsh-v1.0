import type { StreamPoint } from "./types";
import { xFor, yFor, type Palette, type View } from "./view";

function easeOutBack(f: number) {
  const c = 1.70158;
  const u = f - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
}

export function drawAnomalies(ctx: CanvasRenderingContext2D, view: View, pal: Palette) {
  const recent = view.points.filter(
    (p) => p.anomaly && p.t <= view.end && view.end - p.t < 7000,
  );
  if (!recent.length) return;
  let tag: StreamPoint | null = null;
  for (const p of recent) {
    const age = view.end - p.t;
    const alpha = age > 5200 ? Math.max(0, 1 - (age - 5200) / 1800) : 1;
    const pop = view.reduced ? 1 : easeOutBack(Math.min(1, age / 380));
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(xFor(view, p.t), yFor(view, p.value), 4.5 * pop, 0, Math.PI * 2);
    ctx.fillStyle = pal.anomaly;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = pal.surface;
    ctx.stroke();
    if (!tag || p.value > tag.value) tag = p;
  }
  ctx.globalAlpha = 1;
  if (!tag) return;
  const text = typeof tag.anomaly === "string" ? tag.anomaly : view.anomalyLabel;
  const age = view.end - tag.t;
  const alpha = age > 5200 ? Math.max(0, 1 - (age - 5200) / 1800) : 1;
  const pop = view.reduced ? 1 : easeOutBack(Math.min(1, age / 380));
  ctx.font = `12px ${pal.font}`;
  ctx.direction = "ltr";
  const tw = ctx.measureText(text).width;
  const pw = tw + 18;
  const ph = 22;
  const cx = Math.min(
    Math.max(xFor(view, tag.t), pw / 2 + 2),
    view.w - pw / 2 - 2,
  );
  const top = Math.max(2, yFor(view, tag.value) - 42 * pop);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = pal.anomaly;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(xFor(view, tag.t), yFor(view, tag.value) - 6);
  ctx.lineTo(xFor(view, tag.t), top + ph);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(cx - pw / 2, top, pw, ph, ph / 2);
  ctx.fillStyle = pal.surface;
  ctx.fill();
  ctx.strokeStyle = pal.border;
  ctx.stroke();
  ctx.fillStyle = pal.foreground;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, top + ph / 2 + 0.5);
  ctx.globalAlpha = 1;
}

