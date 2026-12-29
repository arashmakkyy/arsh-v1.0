import type { DotField } from "./engine";

/** Tint/grow influence at a base position, 0..1. */
export function influence(f: DotField, now: number, bx: number, by: number): number {
  let q = 0;
  if (f.envelope > 0.001) {
    const d = Math.hypot(bx - f.lensX, by - f.lensY);
    const t = d / f.opts.radius;
    if (t < 1) q = Math.max(q, Math.pow(1 - t, 1.15) * f.envelope);
  }
  for (const r of f.ripples) {
    const age = (now - r.start) / 1000;
    const d = Math.hypot(bx - r.x, by - r.y);
    const band = (d - 620 * age) / 64;
    const amp = Math.exp(-band * band) * (1 - age / 1.5);
    q = Math.max(q, amp * 0.85);
  }
  return q < 0 ? 0 : q > 1 ? 1 : q;
}

/** Paint the field: resting dots batch by edge alpha, active dots grow/tint. */
export function paintField(f: DotField, now: number) {
  const ctx = f.ctx;
  const { dotSize } = f.opts;
  const [rr, rg, rb] = f.colors.rest;
  const [ar, ag, ab] = f.colors.active;
  ctx.clearRect(0, 0, f.w, f.h);
  const buckets = 8;
  for (let b = 0; b < buckets; b++) {
    ctx.beginPath();
    let any = false;
    for (let i = 0; i < f.count; i++) {
      const a = f.edge[i]!;
      if (Math.min(buckets - 1, Math.floor(a * buckets)) !== b) continue;
      const bx = f.baseX[i]!;
      const by = f.baseY[i]!;
      if (influence(f, now, bx, by) > 0.02) continue;
      ctx.moveTo(bx + f.ox[i]! + dotSize, by + f.oy[i]!);
      ctx.arc(bx + f.ox[i]!, by + f.oy[i]!, dotSize, 0, Math.PI * 2);
      any = true;
    }
    if (any) {
      ctx.fillStyle = `rgba(${rr},${rg},${rb},${((b + 0.5) / buckets).toFixed(3)})`;
      ctx.fill();
    }
  }
  for (let i = 0; i < f.count; i++) {
    const bx = f.baseX[i]!;
    const by = f.baseY[i]!;
    const q = influence(f, now, bx, by);
    if (q <= 0.02) continue;
    const r = Math.round(rr + (ar - rr) * q);
    const g = Math.round(rg + (ag - rg) * q);
    const bl = Math.round(rb + (ab - rb) * q);
    const alpha = Math.min(1, f.edge[i]! + q * 0.6);
    ctx.beginPath();
    ctx.arc(bx + f.ox[i]!, by + f.oy[i]!, dotSize * (1 + 0.85 * q), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${r},${g},${bl},${alpha.toFixed(3)})`;
    ctx.fill();
  }
}
