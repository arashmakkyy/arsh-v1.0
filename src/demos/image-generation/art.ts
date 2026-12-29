// Painterly helpers for the demo sample scenes (string SVG, 800x800):
// seeded dabs/strokes/foam/speckle, turbulence mottle and grain so flat
// shapes read as textured photographic media.
export function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n: number) => n.toFixed(0);
export function dabs(seed: number, n: number, x: number, y: number, w: number, h: number,
  colors: string[], rx: [number, number], ry: [number, number], opacity: number) {
  const r = rng(seed); let out = "";
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w, cy = y + r() * h;
    out += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx[0] + r() * (rx[1] - rx[0]))}" ry="${f(ry[0] + r() * (ry[1] - ry[0]))}" fill="${colors[i % colors.length]}" opacity="${(opacity * (0.35 + r() * 0.9)).toFixed(2)}" transform="rotate(${f(r() * 36 - 18)} ${f(cx)} ${f(cy)})"/>`;
  }
  return out;
}
export function strokes(seed: number, n: number, x: number, y: number, w: number, h: number,
  color: string, len: [number, number], width: number, opacity: number, slope = 0) {
  const r = rng(seed); let out = "";
  for (let i = 0; i < n; i++) {
    const sx = x + r() * w, sy = y + r() * h, l = len[0] + r() * (len[1] - len[0]);
    out += `<path d="M${f(sx)} ${f(sy)}q${f(l / 2)} ${f(-5 + r() * 10 + slope * l / 2)} ${f(l)} ${f(slope * l)}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" opacity="${(opacity * (0.35 + r())).toFixed(2)}"/>`;
  }
  return out;
}
export function speckle(seed: number, n: number, x: number, y: number, w: number, h: number,
  colors: string[], rMax: number, opacity: number) {
  const r = rng(seed); let out = "";
  for (let i = 0; i < n; i++) {
    out += `<circle cx="${f(x + r() * w)}" cy="${f(y + r() * h)}" r="${(0.8 + r() * rMax).toFixed(1)}" fill="${colors[i % colors.length]}" opacity="${(opacity * (0.4 + r() * 0.8)).toFixed(2)}"/>`;
  }
  return out;
}
export const soft = (id: string, dev: number) =>
  `<filter id="s${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${dev}"/></filter>`;
export const warp = (id: string, scale: number, freq = 0.012) =>
  `<filter id="w${id}" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${scale}"/></filter>`;
export function grain(id: string, opacity = 0.14) {
  return `<filter id="g${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.55 0"/></filter><rect width="800" height="800" filter="url(#g${id})" opacity="${opacity}"/>`;
}
/** Cloudy light/shade mottle clipped to a path (clip id must exist). */
export function mottle(id: string, clip: string, dark: string, light: string, opacity = 0.4) {
  return `<filter id="m${id}d"><feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="4" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 1.6 1.6 0 -2.2"/></filter>` +
    `<filter id="m${id}l"><feTurbulence type="fractalNoise" baseFrequency="0.024" numOctaves="4" seed="13"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.7 -1.7 -1.7 0 2.4"/></filter>` +
    `<g clip-path="url(#${clip})"><rect width="800" height="800" fill="${dark}" filter="url(#m${id}d)" opacity="${opacity}"/><rect width="800" height="800" fill="${light}" filter="url(#m${id}l)" opacity="${opacity * 0.8}"/></g>`;
}
export function caustics(seed: number, x: number, y: number, w: number, h: number, rows = 10) {
  const r = rng(seed); let out = "";
  for (let row = 0; row < rows; row++) {
    const cy = y + (row / rows) * h, amp = 4 + row * 1.1, step = 26 + row * 4;
    let d = `M${f(x - 20)} ${f(cy)}`;
    for (let cx = x - 20; cx < x + w + step; cx += step) {
      d += `q${f(step / 2)} ${f(-amp + r() * 4)} ${f(step)} ${f(r() * 4 - 2)}`;
    }
    out += `<path d="${d}" stroke="#eaffff" stroke-width="${(1.6 + row * 0.22).toFixed(1)}" fill="none" opacity="${(0.34 + r() * 0.3).toFixed(2)}"/>`;
  }
  return out;
}
export function bougainvillea(seed: number, x: number, y: number, w: number, h: number, n = 420) {
  return dabs(seed, n / 2, x, y, w, h, ["#2c5c2a", "#3f7a3a", "#1e4220"], [8, 26], [6, 18], 0.85) +
    speckle(seed + 1, n, x, y, w, h, ["#e7548a", "#f28bb0", "#c93a72", "#f6b8cc"], 3.4, 0.95);
}
export function needles(seed: number, tufts: [number, number, number][]) {
  const r = rng(seed); let out = "";
  for (const [cx, cy, rad] of tufts) {
    for (let i = 0; i < 130; i++) {
      const a = r() * Math.PI * 2, d0 = r() * rad * 0.55, l = rad * (0.4 + r() * 0.55);
      const sx = cx + Math.cos(a) * d0, sy = cy + Math.sin(a) * d0 * 0.55;
      out += `<path d="M${f(sx)} ${f(sy)}q${f(Math.cos(a) * l * 0.6)} ${f(Math.sin(a) * l * 0.3 + l * 0.28)} ${f(Math.cos(a) * l)} ${f(Math.sin(a) * l * 0.5 + l * 0.5)}" stroke="${["#2e6b34", "#3f8547", "#1e4d26"][i % 3]}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="${(0.55 + r() * 0.45).toFixed(2)}"/>`;
    }
  }
  return out;
}
export const uri = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
