export type VoiceOrbState = "idle" | "listening" | "thinking" | "speaking";

export interface OrbParams { breath: number; wobble: number; swirl: number; glow: number; ring: number; ripple: number; sat: number; scale: number; speed: number }
export const ORB_TARGETS: Record<VoiceOrbState, OrbParams> = {
  idle:      { breath: 1, wobble: 0.35, swirl: 0.5, glow: 0.55, ring: 0, ripple: 0, sat: 1, scale: 1, speed: 0.55 },
  listening: { breath: 0.6, wobble: 0.8, swirl: 0.7, glow: 0.8, ring: 0, ripple: 1, sat: 1, scale: 1.03, speed: 0.9 },
  thinking:  { breath: 0.4, wobble: 0.45, swirl: 1.5, glow: 0.65, ring: 1, ripple: 0, sat: 0.95, scale: 0.97, speed: 1.15 },
  speaking:  { breath: 0.7, wobble: 1, swirl: 1.1, glow: 1, ring: 0, ripple: 0.25, sat: 1.08, scale: 1.04, speed: 1.25 },
};

const rel = (base: string, l: string, c: string, h = "h", a = 1) =>
  `oklch(from ${base} ${l} calc(c * ${c}) calc(${h}) / ${a})`;

export function drawOrb(ctx: CanvasRenderingContext2D, size: number, t: number, p: OrbParams, level: number, tint: string, tint2: string) {
  const c = size / 2;
  const R = size * 0.295 * p.scale * (1 + 0.018 * p.breath * Math.sin(t * 1.4) + 0.05 * level);
  ctx.clearRect(0, 0, size, size);
  // outer glow
  const glow = ctx.createRadialGradient(c, c, R * 0.6, c, c, R * 1.3);
  glow.addColorStop(0, rel(tint, "calc(l + 0.12)", "0.9", "h", 0.15 * p.glow * p.sat));
  glow.addColorStop(1, rel(tint, "calc(l + 0.12)", "0.9", "h", 0));
  ctx.fillStyle = glow; ctx.fillRect(0, 0, size, size);
  // listening ripples
  if (p.ripple > 0.02) for (let i = 0; i < 2; i++) {
    const ph = (t * 0.55 + i * 0.5) % 1;
    ctx.beginPath(); ctx.arc(c, c, R * (1.06 + ph * 0.34), 0, Math.PI * 2);
    ctx.strokeStyle = rel(tint, "calc(l + 0.18)", "0.8", "h", (1 - ph) * 0.4 * p.ripple * (0.4 + level));
    ctx.lineWidth = 1.6; ctx.stroke();
  }
  // wobbly sphere path
  const path = new Path2D();
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const w = 1 + p.wobble * 0.016 * Math.sin(a * 3 + t * 1.7) + p.wobble * 0.011 * Math.sin(a * 5 - t * 2.3) + level * 0.02 * Math.sin(a * 4 + t * 6);
    const x = c + Math.cos(a) * R * w, y = c + Math.sin(a) * R * w;
    i === 0 ? path.moveTo(x, y) : path.lineTo(x, y);
  }
  path.closePath();
  ctx.save(); ctx.clip(path);
  const base = ctx.createRadialGradient(c - R * 0.35, c - R * 0.45, R * 0.1, c, c, R * 1.25);
  base.addColorStop(0, rel(tint, "calc(l + 0.04)", String(1.35 * p.sat)));
  base.addColorStop(0.55, rel(tint, "calc(l - 0.04)", String(1.4 * p.sat)));
  base.addColorStop(1, rel(tint2, "calc(l - 0.10)", String(1.35 * p.sat), "calc(h + 28)"));
  ctx.fillStyle = base; ctx.fillRect(c - R, c - R, R * 2, R * 2);
  // fluid swirl blobs
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 11; i++) {
    const a = t * (0.25 + i * 0.07) * p.swirl + i * 2.4;
    const d = R * (0.28 + 0.42 * ((i * 37) % 10) / 10);
    const x = c + Math.cos(a) * d, y = c + Math.sin(a * 1.13) * d * 0.82;
    const r = R * (0.16 + 0.2 * ((i * 53) % 10) / 10);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const hue = i % 2 ? "calc(h + 42)" : "calc(h + 6)";
    g.addColorStop(0, rel(i % 2 ? tint2 : tint, "calc(l + 0.20)", String(1.1 * p.sat), hue, 0.36));
    g.addColorStop(1, rel(tint, "calc(l + 0.13)", "1.1", hue, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = "multiply";
  for (let i = 0; i < 6; i++) {
    const a = -t * (0.2 + i * 0.06) * p.swirl + i * 1.7;
    const x = c + Math.cos(a) * R * 0.55, y = c + Math.sin(a * 1.2) * R * 0.5;
    const r = R * (0.35 + 0.25 * ((i * 41) % 10) / 10);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rel(tint2, "calc(l - 0.22)", "1.3", "calc(h + 36)", 0.62));
    g.addColorStop(1, rel(tint2, "calc(l - 0.22)", "1.3", "calc(h + 36)", 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // marbled veins: bright sinuous bands with soft edges
  ctx.globalCompositeOperation = "lighter";
  ctx.filter = `blur(${Math.max(3, R * 0.09)}px)`;
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const a = t * (0.18 + i * 0.045) * p.swirl + i * 2.17;
    const x0 = c + Math.cos(a) * R * 0.92, y0 = c + Math.sin(a) * R * 0.92;
    const x1 = c + Math.cos(a + 2.4) * R * 0.95, y1 = c + Math.sin(a + 2.4) * R * 0.95;
    const mx = c + Math.cos(a + 1.2 + Math.sin(t * 0.7 + i) * 0.5) * R * (0.15 + 0.4 * ((i * 31) % 10) / 10);
    const my = c + Math.sin(a + 1.2) * R * (0.15 + 0.4 * ((i * 47) % 10) / 10);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.strokeStyle = rel(tint, i % 3 ? "calc(l + 0.13)" : "calc(l + 0.21)", "1.15", i % 2 ? "calc(h + 10)" : "calc(h + 38)", 0.16 + 0.13 * ((i * 29) % 10) / 10);
    ctx.lineWidth = R * (0.16 + 0.18 * ((i * 53) % 10) / 10);
    ctx.stroke();
  }
  ctx.filter = "none";
  // deep shade bottom + rim
  ctx.globalCompositeOperation = "source-over";
  const shade = ctx.createRadialGradient(c, c + R * 1.05, R * 0.2, c, c + R * 0.4, R * 1.5);
  shade.addColorStop(0, rel(tint2, "calc(l - 0.24)", "1.1", "calc(h + 30)", 0.55));
  shade.addColorStop(1, rel(tint2, "calc(l - 0.24)", "1.1", "calc(h + 30)", 0));
  ctx.fillStyle = shade; ctx.fillRect(c - R, c - R, R * 2, R * 2);
  const hi = ctx.createRadialGradient(c - R * 0.38, c - R * 0.48, 0, c - R * 0.38, c - R * 0.48, R * 0.75);
  hi.addColorStop(0, rel(tint, "0.92", "0.35", "h", 0.16));
  hi.addColorStop(1, rel(tint, "0.97", "0.25", "h", 0));
  ctx.fillStyle = hi; ctx.fillRect(c - R, c - R, R * 2, R * 2);
  ctx.restore();
  ctx.strokeStyle = rel(tint, "calc(l + 0.28)", "0.8", "h", 0.55); ctx.lineWidth = 1.4; ctx.stroke(path);
  // thinking orbiting band
  if (p.ring > 0.02) {
    const a0 = t * 1.9;
    ctx.beginPath(); ctx.arc(c, c, R * 1.09, a0, a0 + Math.PI * 1.15);
    ctx.strokeStyle = rel(tint, "calc(l + 0.2)", "1", "h", 0.75 * p.ring);
    ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.stroke();
    ctx.beginPath(); ctx.arc(c + Math.cos(a0 + Math.PI * 1.15) * R * 1.09, c + Math.sin(a0 + Math.PI * 1.15) * R * 1.09, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = rel(tint, "calc(l + 0.25)", "1", "h", 0.9 * p.ring); ctx.fill();
  }
}
