// Painterly procedural demo scenes (no photo assets in repo). Each scene is a
// layered SVG: modeled gradient forms, cast shadows, seeded texture (dabs,
// strokes, speckle, caustics, foam, foliage), turbulence mottle, displacement
// warp, grain and vignette, so it reads as a sunlit photograph at tile size.

export function rng(seed: number) {
  let s = (seed * 2654435761) % 4294967296;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export const f = (n: number) => Math.round(n * 10) / 10;

export function dabs(seed: number, n: number, x: number, y: number, w: number, h: number, colors: string[], rMin: number, rMax: number, op = 0.35) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w, cy = y + r() * h, rx = (rMin + r() * (rMax - rMin)) * 0.36;
    out += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(rx * (0.3 + r() * 0.45))}" fill="${colors[(r() * colors.length) | 0]}" opacity="${f(op * 0.82 * (0.35 + r() * 0.65))}" transform="rotate(${f(r() * 50 - 25)} ${f(cx)} ${f(cy)})"/>`;
  }
  return `<g filter="url(#dabblur)">${out}</g>`;
}

export function strokes(seed: number, n: number, x: number, y: number, w: number, h: number, colors: string[], len = 46, op = 0.4, slope = 0) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w, cy = y + r() * h, l = len * (0.4 + r());
    out += `<path d="M${f(cx - l / 2)} ${f(cy)} q${f(l / 2)} ${f(-3 - r() * 7 + slope)} ${f(l)} ${f(slope * 2)}" stroke="${colors[(r() * colors.length) | 0]}" stroke-width="${f(2 + r() * 4.5)}" fill="none" stroke-linecap="round" opacity="${f(op * (0.3 + r() * 0.7))}"/>`;
  }
  return out;
}

export const sparkle = (seed: number, n: number, x: number, y: number, w: number, h: number, color = "#ffffff", op = 0.5) =>
  strokes(seed, n, x, y, w, h, [color], 26, op);

export function speckle(seed: number, n: number, x: number, y: number, w: number, h: number, colors: string[], op = 0.5) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < n; i++)
    out += `<circle cx="${f(x + r() * w)}" cy="${f(y + r() * h)}" r="${f(1 + r() * 2.6)}" fill="${colors[(r() * colors.length) | 0]}" opacity="${f(op * (0.3 + r() * 0.7))}"/>`;
  return out;
}

export function caustics(seed: number, x: number, y: number, w: number, h: number, cell = 54, op = 0.5) {
  const r = rng(seed);
  let out = "";
  for (let gy = y; gy < y + h; gy += cell)
    for (let gx = x; gx < x + w; gx += cell) {
      const jx = gx + (r() - 0.5) * cell * 0.7, jy = gy + (r() - 0.5) * cell * 0.7;
      out += `<path d="M${f(jx)} ${f(jy)} q${f(cell * 0.5)} ${f(-cell * 0.28)} ${f(cell)} 0 q${f(-cell * 0.5)} ${f(cell * 0.3)} ${f(-cell)} 0Z" fill="none" stroke="#d9fbff" stroke-width="${f(2.4 + r() * 2.4)}" opacity="${f(op * (0.35 + r() * 0.65))}"/>`;
    }
  return `<g filter="url(#dabblur)">${out}</g>` + sparkle(seed + 7, 46, x, y, w, h, "#ffffff", 0.75);
}

export function foam(seed: number, n: number, x: number, y: number, w: number, h: number, op = 0.85) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w, cy = y + Math.pow(r(), 1.6) * h, rad = 3 + r() * 13;
    out += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rad * (1.4 + r()))}" ry="${f(rad * 0.55)}" fill="#ffffff" opacity="${f(op * (0.25 + r() * 0.75))}"/>`;
  }
  return `<g filter="url(#dabblur)">${out}</g>`;
}

export function foliage(seed: number, x: number, y: number, w: number, h: number, colors: string[], n = 340) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w, cy = y + r() * h;
    out += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(4 + r() * 9)}" ry="${f(2.5 + r() * 5)}" fill="${colors[(r() * colors.length) | 0]}" opacity="${f(0.55 + r() * 0.45)}" transform="rotate(${f(r() * 120 - 60)} ${f(cx)} ${f(cy)})"/>`;
  }
  return out;
}

export function windows(seed: number, x: number, y: number, w: number, h: number, cols: number, rows: number, lit = "#164e63") {
  const r = rng(seed);
  let out = "";
  const cw = w / cols, ch = h / rows;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      if (r() < 0.16) continue;
      const c = r() < 0.72 ? lit : ["#7dd3fc", "#fef3c7", "#334155"][(r() * 3) | 0];
      out += `<rect x="${f(x + i * cw + cw * 0.2)}" y="${f(y + j * ch + ch * 0.18)}" width="${f(cw * 0.6)}" height="${f(ch * 0.64)}" fill="${c}" opacity="${f(0.75 + r() * 0.25)}"/>`;
    }
  return out;
}

export function strata(seed: number, x: number, y: number, w: number, h: number, colors: string[], bands = 9, op = 0.4) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < bands; i++) {
    const yy = y + (i / bands) * h, amp = 6 + r() * 16;
    out += `<path d="M${x} ${f(yy)} q${f(w * 0.25)} ${f(-amp)} ${f(w * 0.5)} 0 t${f(w * 0.5)} 0 l0 ${f(h / bands + amp)} q${f(-w * 0.25)} ${f(amp)} ${f(-w * 0.5)} 0 t${f(-w * 0.5)} 0Z" fill="${colors[i % colors.length]}" opacity="${f(op * (0.6 + r() * 0.4))}"/>`;
  }
  return out;
}

export const shadow = (cx: number, cy: number, rx: number, ry: number, op = 0.28) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#1a0f05" opacity="${op}" filter="url(#soft)"/>`;

export function grad(id: string, stops: [number, string][], vertical = true) {
  const s = stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("");
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${s}</linearGradient>`;
}

export const rgrad = (id: string, stops: [number, string][], cx = 0.38, cy = 0.32) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="0.95">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</radialGradient>`;

export function scene(w: number, h: number, seed: number, defs: string, body: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}` +
    `<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>` +
    `<filter id="dabblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.4"/></filter>` +
    `<filter id="paint" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7"/></filter>` +
    `<filter id="mottleD"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.035" numOctaves="3" seed="${seed + 3}"/><feColorMatrix type="matrix" values="0 0 0 0 0.05 0 0 0 0 0.03 0 0 0 0 0.01 0.55 0.55 0.55 0 -0.62"/></filter>` +
    `<filter id="mottleL"><feTurbulence type="fractalNoise" baseFrequency="0.03 0.045" numOctaves="3" seed="${seed + 9}"/><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 0.97 0 0 0 0 0.9 0.5 0.5 0.5 0 -0.66"/></filter>` +
    `<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed}"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.6 0.6 0.6 0 0"/></filter>` +
    `<radialGradient id="vig" cx="0.5" cy="0.45" r="0.85"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#140a02" stop-opacity="0.26"/></radialGradient></defs>` +
    `<g filter="url(#paint)">${body}</g>` +
    `<rect width="${w}" height="${h}" filter="url(#mottleD)" opacity="0.27"/><rect width="${w}" height="${h}" filter="url(#mottleL)" opacity="0.14"/>` +
    `<rect width="${w}" height="${h}" filter="url(#grain)" opacity="0.1"/><rect width="${w}" height="${h}" fill="url(#vig)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const poolWater = (seed: number, x: number, y: number, w: number, h: number) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0b7f9e"/>` +
  dabs(seed, 120, x, y, w, h, ["#19b5c9", "#075e7d", "#5fe0dd", "#0d94b8", "#083f63"], 16, 76, 0.55) +
  caustics(seed + 1, x, y, w, h, 58, 0.55);

export const sea = (seed: number, x: number, y: number, w: number, h: number, deep = "#075985", lite = "#0ea5c6") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${deep}"/>` +
  dabs(seed, 130, x, y, w, h, [lite, "#042f47", "#38b6d3", "#0b7ea6", "#021e33"], 18, 90, 0.5) +
  strokes(seed + 2, 230, x, y, w, h, ["#7dd3fc", "#e0f7ff", "#04283e", lite], 44, 0.34);
