/** Painterly sample-tile helpers: seeded dabs/strokes/foam/caustics/foliage,
 * turbulence mottle + displacement in every frame so shapes read as media. */
export const uri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
export function rand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const f = (n: number) => Math.round(n * 10) / 10;

export function frame(id: string, bg: [string, string], body: string): string {
  return uri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="288" height="288" viewBox="0 0 288 288">` +
    `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="0.4" y2="1">` +
    `<stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></linearGradient>` +
    `<radialGradient id="v${id}" cx="50%" cy="44%" r="74%">` +
    `<stop offset="58%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.3"/></radialGradient>` +
    `<filter id="b${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>` +
    `<filter id="s${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6"/></filter>` +
    `<filter id="d${id}" x="-6%" y="-6%" width="112%" height="112%">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.016 0.022" numOctaves="3" seed="11" result="t"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="t" scale="7"/></filter>` +
    `<filter id="md${id}"><feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="4" seed="7"/>` +
    `<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.7 1.7 1.7 0 -2.35"/></filter>` +
    `<filter id="ml${id}"><feTurbulence type="fractalNoise" baseFrequency="0.024" numOctaves="4" seed="13"/>` +
    `<feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 -1.8 -1.8 -1.8 0 2.55"/></filter>` +
    `<filter id="n${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/>` +
    `<feColorMatrix type="saturate" values="0"/></filter></defs>` +
    `<rect width="288" height="288" fill="url(#g${id})"/>` +
    `<g filter="url(#d${id})">${body}</g>` +
    `<rect width="288" height="288" filter="url(#md${id})" opacity="0.21"/>` +
    `<rect width="288" height="288" filter="url(#ml${id})" opacity="0.16"/>` +
    `<rect width="288" height="288" filter="url(#n${id})" opacity="0.1"/>` +
    `<rect width="288" height="288" fill="url(#v${id})"/></svg>`,
  );
}
export const blob = (id: string, cx: number, cy: number, rx: number, ry: number, fill: string, o = 0.8) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${o}" filter="url(#b${id})"/>`;
export const soft = (id: string, d: string, fill: string, o = 1) =>
  `<path d="${d}" fill="${fill}" opacity="${o}" filter="url(#s${id})"/>`;
export const hard = (d: string, fill: string, o = 1) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`;
export const line = (d: string, stroke: string, w = 2, o = 0.7) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;

/** Soft colour dabs in a box. */
export function dabs(seed: number, n: number, x0: number, y0: number, x1: number, y1: number,
  colors: string[], rMax = 26, o = 0.22) {
  const r = rand(seed); let s = "";
  for (let i = 0; i < n; i++) {
    const rx = 3 + r() * rMax;
    s += `<ellipse cx="${f(x0 + r() * (x1 - x0))}" cy="${f(y0 + r() * (y1 - y0))}" rx="${f(rx)}" ry="${f(rx * (0.3 + r() * 0.45))}" fill="${colors[(r() * colors.length) | 0]}" opacity="${f(o * (0.35 + r() * 0.8))}"/>`;
  }
  return s;
}
/** Fine speckle in a box. */
export function speckle(seed: number, n: number, x0: number, y0: number, x1: number, y1: number,
  colors: string[], rMax = 2.2, o = 0.55) {
  const r = rand(seed); let s = "";
  for (let i = 0; i < n; i++)
    s += `<circle cx="${f(x0 + r() * (x1 - x0))}" cy="${f(y0 + r() * (y1 - y0))}" r="${f(0.6 + r() * rMax)}" fill="${colors[(r() * colors.length) | 0]}" opacity="${f(o * (0.4 + r()))}"/>`;
  return s;
}
/** Short directional strokes (water chop, grass, bark, cloth, stone). */
export function strokes(seed: number, n: number, x0: number, y0: number, x1: number, y1: number,
  colors: string[], len = 22, angle = 0, w = 2.4, o = 0.45) {
  const r = rand(seed); let s = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), l = len * (0.35 + r());
    const a = angle + (r() - 0.5) * 0.55;
    s += `<path d="M${f(x)} ${f(y)} l${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}" stroke="${colors[(r() * colors.length) | 0]}" stroke-width="${f(w * (0.6 + r()))}" stroke-linecap="round" opacity="${f(o * (0.4 + r() * 0.8))}"/>`;
  }
  return s;
}
/** Clustered foam: bright dabs + speckle along a band. */
export const foam = (seed: number, x0: number, y0: number, x1: number, y1: number, n = 90) =>
  dabs(seed, n, x0, y0, x1, y1, ["#ffffff", "#eaf6fb", "#cfe8f2"], 13, 0.5) +
  speckle(seed + 1, n, x0, y0, x1, y1, ["#ffffff", "#dceef7"], 2, 0.8);
/** Pool caustics: jittered bright cells. */
export function caust(seed: number, x0: number, y0: number, x1: number, y1: number, n = 110) {
  const r = rand(seed); let s = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), w = 8 + r() * 20;
    s += `<path d="M${f(x)} ${f(y)} q${f(w / 2)} ${f(-3 - r() * 4)} ${f(w)} 0 q${f(-w / 2)} ${f(4 + r() * 4)} ${f(-w)} 0Z" fill="none" stroke="#dff8fc" stroke-width="${f(1 + r() * 1.6)}" opacity="${f(0.25 + r() * 0.45)}"/>`;
  }
  return s;
}
/** Foliage mass: dark base dabs + lit leaf speckle. */
export const leaf = (seed: number, x0: number, y0: number, x1: number, y1: number,
  dark = "#2e5230", mid = "#4a7a46", lit = "#8fbc72", n = 70) =>
  dabs(seed, n, x0, y0, x1, y1, [dark, mid], 20, 0.5) +
  speckle(seed + 2, n * 2, x0, y0, x1, y1, [mid, lit, dark], 2.6, 0.75) +
  strokes(seed + 3, n, x0, y0, x1, y1, [dark, lit], 12, 1.1, 2, 0.4);
/** Window grid with varied lit panes. */
export function wins(seed: number, x: number, y: number, cols: number, rows: number,
  w: number, h: number, gap: number, colors: string[]) {
  const r = rand(seed); let s = "";
  for (let c = 0; c < cols; c++) for (let rw = 0; rw < rows; rw++)
    s += `<rect x="${f(x + c * (w + gap))}" y="${f(y + rw * (h + gap))}" width="${w}" height="${h}" fill="${colors[(r() * colors.length) | 0]}" opacity="${f(0.65 + r() * 0.35)}"/>`;
  return s;
}

/** Saturated iridescent orb: deep swirl bands, strong rim ring, crescent,
 * glossy top-left highlight (glass-card precedent). */
export function orb(id: string, base: [string, string, string], band: string, rim: string): string {
  return uri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="288" height="288" viewBox="0 0 288 288">` +
    `<defs><radialGradient id="g${id}" cx="40%" cy="34%" r="76%">` +
    `<stop offset="0%" stop-color="${base[0]}"/><stop offset="46%" stop-color="${base[1]}"/>` +
    `<stop offset="82%" stop-color="${base[2]}"/><stop offset="100%" stop-color="${rim}"/></radialGradient>` +
    `<filter id="b${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="15"/></filter>` +
    `<filter id="s${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.4"/></filter>` +
    `<filter id="n${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5"/>` +
    `<feColorMatrix type="saturate" values="0"/></filter>` +
    `<clipPath id="c${id}"><circle cx="144" cy="144" r="142"/></clipPath></defs>` +
    `<g clip-path="url(#c${id})"><circle cx="144" cy="144" r="142" fill="url(#g${id})"/>` +
    `<ellipse cx="202" cy="214" rx="128" ry="86" fill="${band}" opacity="0.55" filter="url(#b${id})" transform="rotate(-26 202 214)"/>` +
    `<ellipse cx="70" cy="196" rx="86" ry="104" fill="${rim}" opacity="0.36" filter="url(#b${id})" transform="rotate(18 70 196)"/>` +
    
    `<ellipse cx="96" cy="84" rx="92" ry="58" fill="#ffffff" opacity="0.42" filter="url(#b${id})" transform="rotate(-20 96 84)"/>` +
    `<ellipse cx="118" cy="148" rx="20" ry="122" fill="#ffffff" opacity="0.26" filter="url(#b${id})" transform="rotate(8 118 148)"/>` +
    `<path d="M40 238 A132 132 0 0 0 248 238" fill="none" stroke="${rim}" stroke-opacity="0.85" stroke-width="17" filter="url(#b${id})"/>` +
    `<path d="M58 252 A124 124 0 0 0 230 252" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="6" filter="url(#s${id})"/>` +
    `<circle cx="144" cy="144" r="136" fill="none" stroke="${rim}" stroke-opacity="0.9" stroke-width="9" filter="url(#s${id})"/>` +
    `<circle cx="144" cy="144" r="140" fill="none" stroke="${base[2]}" stroke-opacity="0.65" stroke-width="3"/>` +
    `<ellipse cx="98" cy="58" rx="54" ry="20" fill="#ffffff" opacity="0.85" filter="url(#b${id})" transform="rotate(-24 98 58)"/>` +
    `<path d="M150 8 A138 138 0 0 0 8 152" fill="none" stroke="#ffffff" stroke-opacity="0.95" stroke-width="5" stroke-linecap="round" filter="url(#s${id})"/>` +
    `<rect width="288" height="288" filter="url(#n${id})" opacity="0.07"/></g></svg>`,
  );
}

export interface TileSpec { alt: string; src: string; round?: boolean }
export const photo = (alt: string, id: string, bg: [string, string], body: string): TileSpec =>
  ({ alt, src: frame(id, bg, body) });
export const avatar = (alt: string, id: string, base: [string, string, string], band: string, rim: string): TileSpec =>
  ({ alt, src: orb(id, base, band, rim), round: true });
