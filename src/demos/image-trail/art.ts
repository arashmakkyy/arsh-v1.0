/** Painterly demo-tile helpers (no photo assets in the repo): seeded
 * dabs/strokes/foam/caustics/foliage plus turbulence mottle, displacement
 * and grain in every frame so tiles read as saturated travel photos. */
export const uri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
export function rand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const f = (n: number) => Math.round(n * 10) / 10;

export function frame(id: string, bg: [string, string], body: string): string {
  return uri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">` +
    `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="0.35" y2="1">` +
    `<stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></linearGradient>` +
    `<radialGradient id="v${id}" cx="50%" cy="42%" r="76%">` +
    `<stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#120a04" stop-opacity="0.32"/></radialGradient>` +
    `<filter id="b${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="13"/></filter>` +
    `<filter id="s${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.4"/></filter>` +
    `<filter id="d${id}" x="-6%" y="-6%" width="112%" height="112%">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.013 0.019" numOctaves="3" seed="11" result="t"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="t" scale="9"/></filter>` +
    `<filter id="md${id}"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" seed="7"/>` +
    `<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.7 1.7 1.7 0 -2.3"/></filter>` +
    `<filter id="ml${id}"><feTurbulence type="fractalNoise" baseFrequency="0.021" numOctaves="4" seed="13"/>` +
    `<feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 -1.8 -1.8 -1.8 0 2.5"/></filter>` +
    `<filter id="n${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/>` +
    `<feColorMatrix type="saturate" values="0"/></filter></defs>` +
    `<rect width="400" height="400" fill="url(#g${id})"/>` +
    `<g filter="url(#d${id})">${body}</g>` +
    `<rect width="400" height="400" filter="url(#md${id})" opacity="0.22"/>` +
    `<rect width="400" height="400" filter="url(#ml${id})" opacity="0.15"/>` +
    `<rect width="400" height="400" filter="url(#n${id})" opacity="0.1"/>` +
    `<rect width="400" height="400" fill="url(#v${id})"/></svg>`,
  );
}
export const blob = (id: string, cx: number, cy: number, rx: number, ry: number, fill: string, o = 0.8) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${o}" filter="url(#b${id})"/>`;
export const soft = (id: string, d: string, fill: string, o = 1) =>
  `<path d="${d}" fill="${fill}" opacity="${o}" filter="url(#s${id})"/>`;
export const hard = (d: string, fill: string, o = 1) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`;
export const line = (d: string, stroke: string, w = 2.4, o = 0.7) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
export const shade = (id: string, cx: number, cy: number, rx: number, ry: number, o = 0.4) =>
  blob(id, cx, cy, rx, ry, "#1c1006", o);

/** Soft colour dabs in a box. */
export function dabs(seed: number, n: number, x0: number, y0: number, x1: number, y1: number,
  colors: string[], rMax = 34, o = 0.24) {
  const r = rand(seed); let s = "";
  for (let i = 0; i < n; i++) {
    const rx = 4 + r() * rMax;
    s += `<ellipse cx="${f(x0 + r() * (x1 - x0))}" cy="${f(y0 + r() * (y1 - y0))}" rx="${f(rx)}" ry="${f(rx * (0.3 + r() * 0.45))}" fill="${colors[(r() * colors.length) | 0]}" opacity="${f(o * (0.35 + r() * 0.8))}"/>`;
  }
  return s;
}
/** Fine speckle in a box. */
export function speckle(seed: number, n: number, x0: number, y0: number, x1: number, y1: number,
  colors: string[], rMax = 2.8, o = 0.55) {
  const r = rand(seed); let s = "";
  for (let i = 0; i < n; i++)
    s += `<circle cx="${f(x0 + r() * (x1 - x0))}" cy="${f(y0 + r() * (y1 - y0))}" r="${f(0.7 + r() * rMax)}" fill="${colors[(r() * colors.length) | 0]}" opacity="${f(o * (0.4 + r()))}"/>`;
  return s;
}
/** Short directional strokes (water chop, grass, bark, cloth, stone). */
export function strokes(seed: number, n: number, x0: number, y0: number, x1: number, y1: number,
  colors: string[], len = 28, angle = 0, w = 3, o = 0.45) {
  const r = rand(seed); let s = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), l = len * (0.35 + r());
    const a = angle + (r() - 0.5) * 0.55;
    s += `<path d="M${f(x)} ${f(y)} l${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}" stroke="${colors[(r() * colors.length) | 0]}" stroke-width="${f(w * (0.6 + r()))}" stroke-linecap="round" opacity="${f(o * (0.4 + r() * 0.8))}"/>`;
  }
  return s;
}
/** Clustered foam: bright dabs + speckle along a band. */
export const foam = (seed: number, x0: number, y0: number, x1: number, y1: number, n = 110) =>
  dabs(seed, n, x0, y0, x1, y1, ["#ffffff", "#eaf6fb", "#cfe8f2"], 16, 0.5) +
  speckle(seed + 1, n, x0, y0, x1, y1, ["#ffffff", "#dceef7"], 2.4, 0.85);
/** Pool caustics: jittered bright cells. */
export function caust(seed: number, x0: number, y0: number, x1: number, y1: number, n = 150) {
  const r = rand(seed); let s = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), w = 10 + r() * 26;
    s += `<path d="M${f(x)} ${f(y)} q${f(w / 2)} ${f(-4 - r() * 5)} ${f(w)} 0 q${f(-w / 2)} ${f(5 + r() * 5)} ${f(-w)} 0Z" fill="none" stroke="#e2fbff" stroke-width="${f(1.2 + r() * 1.8)}" opacity="${f(0.3 + r() * 0.5)}"/>`;
  }
  return s;
}
/** Foliage mass: dark base dabs + lit leaf speckle + strokes. */
export const leaf = (seed: number, x0: number, y0: number, x1: number, y1: number,
  dark = "#22471f", mid = "#3d7038", lit = "#7fb45e", n = 90) =>
  dabs(seed, n, x0, y0, x1, y1, [dark, mid], 26, 0.55) +
  speckle(seed + 2, n * 2, x0, y0, x1, y1, [mid, lit, dark], 3.2, 0.8) +
  strokes(seed + 3, n, x0, y0, x1, y1, [dark, lit], 15, 1.1, 2.4, 0.42);
/** Bougainvillea: dark leaf mass + dense magenta dabs. */
export const boug = (seed: number, x0: number, y0: number, x1: number, y1: number, n = 90) =>
  leaf(seed, x0, y0, x1, y1, "#1e3d24", "#33582f", "#5d8a4a", n) +
  dabs(seed + 5, n, x0, y0, x1, y1, ["#c2185b", "#e91e63", "#ad1457", "#f06292"], 13, 0.75) +
  speckle(seed + 6, n, x0, y0, x1, y1, ["#f48fb1", "#d81b60"], 2.6, 0.85);
/** Window grid with varied lit panes. */
export function wins(seed: number, x: number, y: number, cols: number, rows: number,
  w: number, h: number, gap: number, colors: string[]) {
  const r = rand(seed); let s = "";
  for (let c = 0; c < cols; c++) for (let rw = 0; rw < rows; rw++)
    s += `<rect x="${f(x + c * (w + gap))}" y="${f(y + rw * (h + gap))}" width="${w}" height="${h}" fill="${colors[(r() * colors.length) | 0]}" opacity="${f(0.7 + r() * 0.3)}"/>`;
  return s;
}
export interface TileSpec { alt: string; src: string }
export const photo = (alt: string, id: string, bg: [string, string], body: string): TileSpec =>
  ({ alt, src: frame(id, bg, body) });
