/**
 * Painterly sample artwork for the demo scenes: layered SVG scenes with
 * modeled light, dense seeded texture dabs, displacement softening, film
 * grain and vignette, so the demo ships without media assets. The item
 * itself takes consumer photos through the `artwork` prop.
 */

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const uri = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
const f = (n: number) => Math.round(n * 10) / 10;

export const grad = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops
    .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`)
    .join("")}</linearGradient>`;

export const radial = (id: string, stops: [number, string][], cx = 0.5, cy = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="0.75">${stops
    .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`)
    .join("")}</radialGradient>`;

/** Displacement softening so silhouettes read painted, not vector-crisp. */
export const soft = (id: string, seed: number, scale = 2.2, freq = 0.012) =>
  `<filter id="${id}" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${scale}"/></filter>`;

export const blurF = (id: string, dev: number) =>
  `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${dev}"/></filter>`;

/** Dense small texture dabs inside a box; the workhorse of the painterly look. */
export function dabs(
  seed: number, n: number, x: number, y: number, w: number, h: number,
  colors: string[], rMin = 1.5, rMax = 5, op = 0.5, squash = 0.55,
) {
  const r = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) {
    const rad = rMin + r() * (rMax - rMin);
    const cx = x + r() * w, cy = y + r() * h;
    s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rad)}" ry="${f(rad * squash)}" fill="${colors[(r() * colors.length) | 0]}" opacity="${f(op * (0.35 + r() * 0.65))}" transform="rotate(${f(r() * 50 - 25)} ${f(cx)} ${f(cy)})"/>`;
  }
  return s;
}

/** Short directional strokes (water sparkle, foliage, tile, weave). */
export function strokes(
  seed: number, n: number, x: number, y: number, w: number, h: number,
  colors: string[], len = 16, op = 0.5, angle = 0, width = 1.6,
) {
  const r = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, l = len * (0.4 + r());
    const a = ((angle + (r() * 24 - 12)) * Math.PI) / 180;
    s += `<path d="M${f(px)} ${f(py)} L${f(px + Math.cos(a) * l)} ${f(py + Math.sin(a) * l)}" stroke="${colors[(r() * colors.length) | 0]}" stroke-width="${f(width * (0.6 + r() * 0.9))}" stroke-linecap="round" opacity="${f(op * (0.3 + r() * 0.7))}"/>`;
  }
  return s;
}

/** Mottled tonal patches clipped by the caller, for rock / plaster / canopy. */
export function mottle(seed: number, w: number, h: number, dark: string, light: string, op = 0.16) {
  return `<filter id="m${seed}"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.06" numOctaves="3" seed="${seed}"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.9 0.9 0.9 0 -0.9"/></filter>
  <rect width="${w}" height="${h}" filter="url(#m${seed})" fill="${dark}" opacity="${op}"/>
  <filter id="n${seed}"><feTurbulence type="fractalNoise" baseFrequency="0.05 0.09" numOctaves="3" seed="${seed + 7}"/><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0.8 0.8 0.8 0 -1.1"/></filter>
  <rect width="${w}" height="${h}" filter="url(#n${seed})" fill="${light}" opacity="${op * 0.8}"/>`;
}

/** Film grain + vignette finish shared by every scene. */
export function finish(seed: number, w: number, h: number) {
  return `<filter id="g${seed}"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed}"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.55 0.55 0.55 0 -0.55"/></filter>
  <rect width="${w}" height="${h}" filter="url(#g${seed})" opacity="0.13"/>
  <rect width="${w}" height="${h}" fill="url(#v${seed})"/>`;
}
export const vignette = (seed: number) =>
  radial(`v${seed}`, [[0.55, "rgba(20,14,8,0)"], [1, "rgba(20,14,8,0.22)"]]);

/** Window grid on a facade quad, rows shrinking toward the vanishing point. */
function facade(seed: number, x: number, y: number, w: number, h: number, tone: string, dark: string, cols: number, rows: number) {
  const r = rng(seed);
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${tone}"/>`;
  s += `<path d="M${x - 3} ${y + 2} L${x + w / 2} ${y - 13} L${x + w + 3} ${y + 2} Z" fill="#b85a34" opacity="0.9"/>`;
  s += dabs(seed + 1, 90, x, y, w, h, [dark, "#ffffff", tone], 2, 7, 0.16);
  for (let c = 0; c < cols; c++)
    for (let row = 0; row < rows; row++) {
      const wx = x + 6 + (c * (w - 12)) / cols, wy = y + 10 + (row * (h - 18)) / rows;
      const ww = Math.max(4, (w - 12) / cols - 13), wh = (h - 18) / rows - 11;
      if (ww < 3 || wh < 4) continue;
      s += `<rect x="${f(wx)}" y="${f(wy)}" width="${f(ww)}" height="${f(wh)}" fill="${r() > 0.24 ? "#574c3e" : "#97835f"}" opacity="${f(0.5 + r() * 0.38)}"/>`;
      s += `<rect x="${f(wx)}" y="${f(wy)}" width="${f(ww)}" height="2" fill="#f6f1e4" opacity="0.8"/>`;
      if (r() > 0.5) s += `<path d="M${f(wx - 2.6)} ${f(wy + wh + 1)} h${f(ww + 5.2)} M${f(wx - 2.6)} ${f(wy + wh + 4.8)} h${f(ww + 5.2)}" stroke="#3c362c" stroke-width="1.6" opacity="0.6"/>`;
      if (r() > 0.66) s += `<rect x="${f(wx - 4.6)}" y="${f(wy)}" width="3.6" height="${f(wh)}" fill="${["#476b38", "#7d5a3a", "#4c6472"][(r() * 3) | 0]}" opacity="0.8"/><rect x="${f(wx + ww + 1)}" y="${f(wy)}" width="3.6" height="${f(wh)}" fill="${["#476b38", "#7d5a3a", "#4c6472"][(r() * 3) | 0]}" opacity="0.8"/>`;
      if (r() > 0.78) s += `<path d="M${f(wx - 2)} ${f(wy - 2)} L${f(wx + ww + 2)} ${f(wy - 2)} L${f(wx + ww)} ${f(wy + 3)} L${f(wx)} ${f(wy + 3)} Z" fill="${["#a84828", "#476b38", "#38566e"][(r() * 3) | 0]}" opacity="0.85"/>`;
    }
  return s;
}

export function tramScene() {
  const w = 400, h = 400;
  let wires = "";
  for (const [x1, y1, x2, y2] of [[6, 26, 208, 128], [394, 10, 216, 126], [120, 0, 210, 130], [306, 0, 220, 128]] as const)
    wires += `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 20} ${x2} ${y2}" stroke="#33291e" stroke-width="1.5" fill="none" opacity="0.6"/>`;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>
  ${grad("sky", [[0, "#9fc2dc"], [0.6, "#e6dcc2"], [1, "#f4e4c2"]])}
  ${grad("road", [[0, "#97866c"], [1, "#6a5c4a"]])}
  ${grad("tramb", [[0, "#f4cd54"], [0.55, "#eab73a"], [1, "#c99327"]], 1, 0)}
  ${grad("trams", [[0, "#d9a832"], [1, "#a87a20"]], 1, 0)}
  ${soft("sf", 31, 2.2)}${blurF("bl", 3)}${vignette(31)}</defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>
  <g filter="url(#sf)">
  <g transform="matrix(1 0.1 0 1 0 -14)">${facade(41, -24, 8, 168, 330, "#ecd3a4", "#b08a58", 5, 8)}</g>
  <g transform="matrix(1 -0.08 0 1 0 26)">${facade(47, 262, 2, 162, 322, "#e9cdb2", "#a98a68", 5, 8)}</g>
  ${facade(43, 118, 66, 62, 176, "#f2e2c8", "#c4a878", 2, 5)}
  ${facade(53, 226, 60, 56, 182, "#e6d6ba", "#bfa274", 2, 5)}
  <path d="M58 400 L146 242 L264 242 L356 400 Z" fill="url(#road)"/>
  ${dabs(59, 620, 58, 242, 298, 158, ["#a08c6e", "#7c6c54", "#b8a888", "#5f5242", "#c9bda0"], 2, 6.5, 0.55)}
  ${strokes(60, 130, 70, 262, 270, 130, ["#574a3a", "#c9bda0"], 15, 0.4, 4, 1.5)}
  <path d="M150 400 L192 248 M268 400 L226 248" stroke="#453b2e" stroke-width="4.4" opacity="0.8"/>
  <path d="M156 400 L195 250 M262 400 L224 250" stroke="#d9cdb2" stroke-width="1.7" opacity="0.85"/>
  <path d="M0 400 L96 268 L150 268 L96 400Z" fill="#4c4034" opacity="0.34"/>
  <path d="M400 400 L318 262 L356 400Z" fill="#4c4034" opacity="0.3"/>
  <ellipse cx="216" cy="342" rx="72" ry="12" fill="#33291e" opacity="0.45" filter="url(#bl)"/>
  <g>
    <path d="M176 188 L150 206 L150 322 L176 336Z" fill="url(#trams)"/>
    ${[0, 1, 2].map((i) => `<path d="M${154 + i * 2} ${222 + i * 34} L172 ${214 + i * 34} L172 ${240 + i * 34} L154 ${248 + i * 34}Z" fill="#38322a" opacity="0.9"/>`).join("")}
    <path d="M176 176 Q178 152 202 148 L244 148 Q266 152 268 176 L270 322 Q270 336 256 336 L190 336 Q176 336 176 322Z" fill="url(#tramb)"/>
    <path d="M176 176 Q178 152 202 148 L244 148 Q266 152 268 176 L268 190 L176 190Z" fill="#f7e8bc"/>
    ${dabs(61, 110, 176, 190, 94, 144, ["#d9a832", "#f2cd62", "#bd8a24", "#e8b73c"], 2, 6, 0.38)}
    <rect x="186" y="198" width="34" height="50" rx="5" fill="#35302a"/>
    <rect x="228" y="198" width="34" height="50" rx="5" fill="#3d372e"/>
    <circle cx="203" cy="232" r="8" fill="#c9a888"/><circle cx="245" cy="230" r="8" fill="#a8846a"/>
    <path d="M190 244 L216 202 M232 244 L258 202" stroke="#c4d8e2" stroke-width="7" opacity="0.42"/>
    <rect x="186" y="198" width="76" height="50" rx="5" fill="none" stroke="#8a6a1e" stroke-width="2.6"/>
    <rect x="176" y="264" width="94" height="11" fill="#b8432c"/>
    <circle cx="196" cy="296" r="9.5" fill="#f9efc8"/><circle cx="250" cy="296" r="9.5" fill="#f9efc8"/>
    <circle cx="196" cy="296" r="9.5" fill="none" stroke="#8a6a1e" stroke-width="2.6"/><circle cx="250" cy="296" r="9.5" fill="none" stroke="#8a6a1e" stroke-width="2.6"/>
    <rect x="208" y="284" width="30" height="24" rx="3" fill="#57481e" opacity="0.9"/>
    <path d="M198 148 L222 112 L246 148" stroke="#33291e" stroke-width="3.4" fill="none"/>
    <rect x="212" y="106" width="20" height="7" rx="3" fill="#33291e"/>
  </g>
  ${dabs(67, 90, 8, 286, 84, 104, ["#4c4234", "#6d5c48", "#2e2820", "#8a7458"], 3, 10, 0.5)}
  ${dabs(71, 80, 314, 282, 80, 108, ["#4c4234", "#6d5c48", "#2e2820"], 3, 10, 0.5)}
  <path d="M0 120 L150 190 L150 400 L0 400Z" fill="#f7dc9e" opacity="0.14"/>
  </g>${wires}${mottle(31, w, h, "#4a3a26", "#fff4dc", 0.1)}${finish(31, w, h)}</svg>`);
}

export function bridgeScene() {
  const w = 400, h = 400;
  const deckY = (x: number) => 306 - x * 0.3;
  let susp = "";
  for (let i = 0; i <= 20; i++) {
    const x = 4 + i * 20;
    const sag = Math.sin(Math.min(1, Math.max(0, (x - 92) / 226)) * Math.PI);
    const top = x < 92 ? 84 + (92 - x) * 0.9 : x > 318 ? 128 + (x - 318) * 0.8 : 196 - sag * 92;
    susp += `<path d="M${x} ${f(top)} L${x} ${f(deckY(x))}" stroke="#9c3c28" stroke-width="1.6" opacity="0.75"/>`;
  }
  const tower = (x: number, top: number, tw: number, bot: number) =>
    `<rect x="${f(x - tw / 2)}" y="${top}" width="${tw}" height="${bot - top}" fill="#b84a34"/>
     <rect x="${f(x - tw / 2)}" y="${top}" width="${f(tw * 0.34)}" height="${bot - top}" fill="#dc7a52"/>
     <rect x="${f(x + tw * 0.16)}" y="${top}" width="${f(tw * 0.34)}" height="${bot - top}" fill="#8a3424" opacity="0.65"/>
     ${[0.24, 0.52, 0.8].map((t) => `<rect x="${f(x - tw / 2)}" y="${f(top + (bot - top) * t)}" width="${tw}" height="${f(tw * 0.42)}" fill="#93392a"/>`).join("")}
     ${dabs(x, 60, x - tw / 2, top, tw, bot - top, ["#c95a3c", "#8a3424", "#e08a62"], 2, 5, 0.4)}`;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>
  ${grad("sky", [[0, "#3f8cc9"], [0.55, "#8abce0"], [1, "#dcebf0"]])}
  ${grad("sea", [[0, "#6d96b0"], [0.4, "#4f7898"], [1, "#35546e"]])}
  ${soft("sf", 13, 1.8)}${blurF("bl", 4)}${vignette(13)}</defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>
  ${dabs(73, 40, -10, 2, 420, 96, ["#ffffff", "#e8f2f8"], 18, 52, 0.16, 0.2)}
  <path d="M0 216 Q110 182 220 202 Q320 186 400 208 L400 248 L0 248Z" fill="#7d94a4" opacity="0.8"/>
  ${dabs(79, 220, 0, 190, 400, 54, ["#66808e", "#93aab4", "#546e7e", "#a8bcc2"], 3, 9, 0.5)}
  <rect y="238" width="${w}" height="162" fill="url(#sea)"/>
  ${strokes(83, 340, 0, 244, 400, 148, ["#d4e8f2", "#a4c4d8", "#ffffff"], 24, 0.6, 0, 1.8)}
  ${strokes(89, 150, 30, 252, 340, 130, ["#d98a6e", "#b84a34", "#e8a87e"], 17, 0.42, 0, 2.1)}
  <g filter="url(#sf)">
  <path d="M-8 172 Q42 108 92 84 Q205 178 318 128 Q362 152 408 196" stroke="#a83e2a" stroke-width="5" fill="none"/>
  <path d="M-8 186 Q42 124 92 102 Q205 192 318 144 Q362 166 408 208" stroke="#8a3424" stroke-width="3" fill="none" opacity="0.85"/>
  ${susp}
  ${tower(318, 128, 15, 268)}
  <path d="M-8 ${f(deckY(-8))} L408 ${f(deckY(408))} L408 ${f(deckY(408) + 11)} L-8 ${f(deckY(-8) + 11)}Z" fill="#a83e2a"/>
  <path d="M-8 ${f(deckY(-8))} L408 ${f(deckY(408))} L408 ${f(deckY(408) + 3.4)} L-8 ${f(deckY(-8) + 3.4)}Z" fill="#dc7a52"/>
  ${strokes(91, 60, 0, 196, 400, 112, ["#7e2f20"], 13, 0.5, -17, 1.6)}
  ${tower(92, 84, 21, 336)}
  <path d="M-8 400 L-8 330 Q64 300 138 326 Q196 306 252 330 L252 400Z" fill="#2e4c2a"/>
  ${dabs(97, 720, -12, 302, 280, 104, ["#2e4c2a", "#476b38", "#5d8448", "#1f3a1e", "#74985a", "#86a862"], 3, 10, 0.9)}
  ${dabs(101, 200, -12, 292, 260, 44, ["#8fb26a", "#b4cc8a"], 2, 6, 0.55)}
  </g>${mottle(13, w, h, "#24384a", "#ffffff", 0.09)}${finish(13, w, h)}</svg>`);
}

export function archScene() {
  const w = 400, h = 400;
  let lines = "";
  const r = rng(41);
  for (let i = 0; i < 64; i++) {
    const y = 44 + i * 5.6;
    lines += `<path d="M${-6 + r() * 16} ${f(y)} Q110 ${f(y - 44)} 168 ${f(y - 108)}" stroke="#7e341e" stroke-width="1.7" fill="none" opacity="${f(0.3 + r() * 0.4)}"/>`;
    lines += `<path d="M${406 - r() * 16} ${f(y)} Q290 ${f(y - 44)} 232 ${f(y - 108)}" stroke="#7e341e" stroke-width="1.7" fill="none" opacity="${f(0.3 + r() * 0.4)}"/>`;
  }
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>
  ${grad("sky", [[0, "#4a94d4"], [0.6, "#7db4e0"], [1, "#b4d4ec"]])}
  ${grad("wallL", [[0, "#d4704e"], [0.6, "#b85230"], [1, "#8a3a20"]], 1, 0)}
  ${grad("wallR", [[0, "#8a3a20"], [0.5, "#a84828"], [1, "#c05a34"]], 1, 0)}
  ${soft("sf", 41, 1.8)}${vignette(41)}</defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>
  ${dabs(137, 36, 130, 6, 150, 90, ["#ffffff", "#dceef8"], 7, 24, 0.4, 0.32)}
  <g filter="url(#sf)">
  <path d="M0 400 L0 92 Q104 44 168 0 L196 0 Q156 168 154 400Z" fill="url(#wallL)"/>
  <path d="M400 400 L400 92 Q296 44 232 0 L204 0 Q244 168 246 400Z" fill="url(#wallR)"/>
  ${lines}
  ${dabs(139, 420, 0, 40, 170, 360, ["#c05a34", "#e08a5a", "#8a3a20", "#d4704e"], 2, 6, 0.4)}
  ${dabs(149, 420, 232, 40, 170, 360, ["#a84828", "#c96a42", "#7e341e"], 2, 6, 0.4)}
  <path d="M154 400 Q156 168 196 0 L204 0 Q244 168 246 400Z" fill="#2c3c4c" opacity="0.18"/>
  </g>${mottle(41, w, h, "#4a2412", "#ffe4cc", 0.1)}${finish(41, w, h)}</svg>`);
}

export function sunsetScene() {
  const w = 400, h = 400;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>
  ${grad("sky", [[0, "#6d6a9c"], [0.42, "#c47e72"], [0.72, "#eda06a"], [1, "#f7c98a"]])}
  ${grad("sea", [[0, "#7a6a72"], [0.35, "#4c5468"], [1, "#2e3648"]])}
  ${radial("sun", [[0, "rgba(255,236,196,0.95)"], [0.35, "rgba(247,201,138,0.55)"], [1, "rgba(247,201,138,0)"]])}
  ${soft("sf", 37, 2)}${blurF("bl", 4)}${vignette(37)}</defs>
  <rect width="${w}" height="238" fill="url(#sky)"/>
  ${dabs(151, 64, -10, 18, 420, 160, ["#8a7fae", "#d99a7a", "#f2c48e", "#6d5f8c"], 12, 42, 0.3, 0.22)}
  <circle cx="200" cy="224" r="96" fill="url(#sun)"/>
  <circle cx="200" cy="232" r="20" fill="#fbe8c0" opacity="0.9"/>
  <path d="M0 232 L74 206 L150 228 L238 200 L400 230 L400 250 L0 250Z" fill="#3c4258"/>
  ${dabs(157, 160, 0, 202, 400, 44, ["#2e3448", "#4c5468"], 3, 9, 0.6)}
  <rect y="240" width="${w}" height="160" fill="url(#sea)"/>
  ${strokes(163, 300, 0, 248, 400, 142, ["#f2c48e", "#eda06a", "#aebfd4"], 22, 0.55, 0, 1.9)}
  ${strokes(167, 170, 138, 246, 124, 148, ["#ffe4b0", "#f7c98a", "#ffffff"], 18, 0.8, 0, 2.2)}
  <g filter="url(#sf)" fill="#22283a">
  <path d="M84 288 L116 288 L108 298 L92 298Z"/><path d="M100 288 L100 262 L116 288Z" opacity="0.9"/>
  <path d="M292 316 L318 316 L312 324 L298 324Z"/><path d="M305 316 L305 296 L318 316Z" opacity="0.9"/>
  </g>${mottle(37, w, h, "#241e30", "#ffe4cc", 0.09)}${finish(37, w, h)}</svg>`);
}
