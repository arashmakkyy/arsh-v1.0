// Painterly procedural artwork for the demo board (no photo assets in repo).
// Realism from slope-lit faces, turbulence mottling, dense dabs, mirror water.
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
type R = () => number;
const pick = (r: R, c: string[]) => c[Math.floor(r() * c.length)]!;
const f = (n: number) => n.toFixed(0);
const uri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

function defs(id: string, extra = "") {
  return `<defs>${extra}` +
    `<filter id="${id}g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/>` +
    `<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.16 0"/></filter>` +
    `<radialGradient id="${id}v" cx="0.5" cy="0.42" r="0.85"><stop offset="0.66" stop-color="#000" stop-opacity="0"/>` +
    `<stop offset="1" stop-color="#000" stop-opacity="0.22"/></radialGradient>` +
    `<filter id="${id}b1" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.55"/>` +
    `<feColorMatrix type="saturate" values="1.14"/></filter>` +
    `<filter id="${id}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>` +
    `<filter id="${id}d" x="-10%" y="-10%" width="120%" height="120%">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.016 0.04" numOctaves="3" seed="11" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="4"/></filter>` +
    `<filter id="${id}rp" x="-10%" y="-10%" width="120%" height="120%">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.006 0.13" numOctaves="2" seed="5" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="8"/></filter></defs>`;
}
function finish(id: string, w: number, h: number, inner: string) {
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">` +
    `<g filter="url(#${id}b1)">${inner}</g><rect width="${w}" height="${h}" filter="url(#${id}g)"/>` +
    `<rect width="${w}" height="${h}" fill="url(#${id}v)"/></svg>`);
}
let texSeq = 0;
function texture(w: number, h: number, color: string, freq: string, gain: number, bias: number, seed = 3) {
  const id = `tx${texSeq++}`;
  const [r, g, b] = [1, 3, 5].map((i) => (parseInt(color.slice(i, i + 2), 16) / 255).toFixed(3));
  return `<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="${seed}"/>` +
    `<feColorMatrix type="matrix" values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} ${gain} 0 0 0 ${bias}"/></filter>` +
    `<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" filter="url(#${id})"/>`;
}
function dabs(seed: number, count: number, x0: number, x1: number, y0: number, y1: number,
  colors: string[], maxR = 3, opacity = 0.8) {
  const r = rng(seed); let out = "";
  for (let i = 0; i < count; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + Math.pow(r(), 1.25) * (y1 - y0), rad = 0.7 + r() * maxR;
    out += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${(rad * 1.9).toFixed(1)}" ry="${rad.toFixed(1)}" ` +
      `fill="${pick(r, colors)}" opacity="${(opacity * (0.2 + r() * 0.5)).toFixed(2)}"/>`;
  }
  return out;
}
function clouds(seed: number, w: number, count: number, y1: number, lit: string, shade: string) {
  const r = rng(seed); let out = "";
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = 10 + r() * y1, cw = 26 + r() * 64;
    for (let j = 0; j < 9; j++) {
      const cx = x + (r() - 0.5) * cw * 1.7, cy = y + (r() - 0.5) * 11, rx = cw * (0.22 + r() * 0.34);
      out += `<ellipse cx="${f(cx)}" cy="${f(cy + 3.4)}" rx="${f(rx)}" ry="${(rx * 0.2).toFixed(1)}" fill="${shade}" opacity="${(0.1 + r() * 0.16).toFixed(2)}"/>` +
        `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx * 0.88)}" ry="${(rx * 0.18).toFixed(1)}" fill="${lit}" opacity="${(0.14 + r() * 0.24).toFixed(2)}"/>`;
    }
  }
  return out;
}
/** Slope-lit massif from an explicit ridge profile; palette [shadow,dark,mid,lit,hi]. */
function massif(id: string, w: number, h: number, seed: number, pts: [number, number][],
  baseY: number, palette: string[], snow?: string, closeY?: number) {
  const [shadow, dark, mid, lit, hi] = palette as [string, string, string, string, string];
  const jr = rng(seed + 17); const jp: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i]!, [x2, y2] = pts[i + 1]!;
    jp.push([x1, y1]);
    for (const t of [0.33, 0.66])
      jp.push([x1 + (x2 - x1) * t + (jr() - 0.5) * 5, y1 + (y2 - y1) * t + (jr() - 0.5) * 11]);
  }
  jp.push(pts[pts.length - 1]!);
  const ridge = jp.map(([x, y], i) => `${i ? "L" : "M"}${f(x)} ${f(y)}`).join("");
  const cy = closeY ?? h + 16;
  const d = `${ridge}L${f(jp[jp.length - 1]![0])} ${cy}L${f(jp[0]![0])} ${cy}Z`;
  const clip = `${id}m${seed}`, r = rng(seed + 3);
  const peakY = Math.min(...jp.map((p) => p[1]));
  let faces = "", wedges = "";
  for (let i = 0; i < jp.length - 1; i++) {
    const [x1, y1] = jp[i]!, [x2, y2] = jp[i + 1]!;
    const slope = (y2 - y1) / Math.max(x2 - x1, 1), steep = Math.abs(slope) > 1.1;
    const fill = slope > 0.12 ? (steep ? lit : mid) : steep ? shadow : dark;
    const lean = (r() - 0.5) * 24;
    faces += `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}L${f(x2 + lean)} ${baseY + 110}L${f(x1 + lean)} ${baseY + 110}Z" fill="${fill}" opacity="${(0.72 + r() * 0.28).toFixed(2)}"/>`;
  }
  for (let i = 1; i < jp.length - 1; i++) {
    const [x, y] = jp[i]!;
    if (y > jp[i - 1]![1] && y > jp[i + 1]![1]) {
      const ww = 7 + r() * 13;
      wedges += `<path d="M${f(x - 3)} ${f(y)}L${f(x + 3)} ${f(y)}L${f(x + ww)} ${baseY + 80}L${f(x - ww)} ${baseY + 80}Z" fill="${shadow}" opacity="${(0.22 + r() * 0.24).toFixed(2)}"/>`;
    } else if (y < jp[i - 1]![1] && y < jp[i + 1]![1]) {
      const ww = 6 + r() * 11;
      wedges += `<path d="M${f(x)} ${f(y)}L${f(x + ww)} ${baseY + 80}L${f(x - ww * 0.4)} ${baseY + 80}Z" fill="${hi}" opacity="${(0.14 + r() * 0.18).toFixed(2)}"/>`;
    }
  }
  let strokes = "";
  for (let i = 0; i < 260; i++) {
    const x = r() * w, y = peakY + Math.pow(r(), 1.3) * (baseY - peakY + 50);
    const len = 8 + r() * 30, vert = i % 2 === 0;
    strokes += `<path d="M${f(x)} ${f(y)}l${f(vert ? (r() - 0.5) * 12 : len)} ${f(vert ? 18 + r() * 80 : len * 0.3)}" ` +
      `stroke="${pick(r, [shadow, dark, dark, lit])}" stroke-width="${(0.6 + r() * 1.5).toFixed(1)}" ` +
      `opacity="${(0.12 + r() * 0.3).toFixed(2)}" stroke-linecap="round"/>`;
  }
  let snowG = "";
  if (snow) {
    for (let i = 0; i < 60; i++) {
      const x = r() * w, y = peakY + (0.12 + r() * 0.55) * (baseY - peakY);
      const len = 10 + r() * 44, ww = 1.4 + r() * 4.6;
      snowG += `<path d="M${f(x - ww)} ${f(y)}Q${f(x)} ${f(y + len * 0.4)} ${f(x + (r() - 0.5) * 8)} ${f(y + len)}` +
        `Q${f(x + ww)} ${f(y + len * 0.35)} ${f(x + ww)} ${f(y)}Q${f(x)} ${f(y - 3)} ${f(x - ww)} ${f(y)}Z" ` +
        `fill="${snow}" opacity="${(0.2 + r() * 0.36).toFixed(2)}"/>`;
    }
    snowG += dabs(seed + 9, 220, 0, w, peakY + 4, peakY + (baseY - peakY) * 0.62, [snow, "#f7c98a", "#fff2da"], 3, 0.85);
  }
  return `<clipPath id="${clip}"><path d="${d}"/></clipPath>` +
    `<linearGradient id="${clip}sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.1"/>` +
    `<stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.34"/></linearGradient>` +
    `<g filter="url(#${id}d)"><path d="${d}" fill="${mid}"/><g clip-path="url(#${clip})">${faces}${wedges}${strokes}` +
    texture(w, h, shadow, "0.07 0.13", 1.2, -0.52, seed) + texture(w, h, hi, "0.09 0.16", -0.9, 0.42, seed + 1) +
    texture(w, h, dark, "0.012 0.03", 0.85, -0.3, seed + 2) + snowG +
    dabs(seed + 13, 200, 0, w, baseY - (baseY - peakY) * 0.26, baseY + 50, [shadow, dark, mid], 3.4, 0.8) +
    `<rect x="-20" y="${peakY - 10}" width="${w + 40}" height="${baseY + 130 - peakY}" fill="url(#${clip}sh)"/></g>` +
    `<path d="${ridge}" fill="none" stroke="${hi}" stroke-width="1.6" opacity="0.5" stroke-linejoin="round"/></g>`;
}
function reflect(id: string, w: number, h: number, groupId: string, waterY: number, tint: string) {
  return `<clipPath id="${groupId}wc"><rect y="${waterY}" width="${w}" height="${h - waterY}"/></clipPath>` +
    `<linearGradient id="${groupId}wf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tint}" stop-opacity="0.08"/>` +
    `<stop offset="0.45" stop-color="${tint}" stop-opacity="0.34"/><stop offset="1" stop-color="${tint}" stop-opacity="0.78"/></linearGradient>` +
    `<g clip-path="url(#${groupId}wc)"><g opacity="0.85" filter="url(#${id}rp)">` +
    `<use href="#${groupId}" transform="translate(0 ${f(waterY * 1.94)}) scale(1 -0.94)"/></g>` +
    `<rect y="${waterY}" width="${w}" height="${h - waterY}" fill="url(#${groupId}wf)"/></g>`;
}
function streaks(seed: number, w: number, count: number, y0: number, y1: number, colors: string[], x0 = 0) {
  const r = rng(seed); let out = "";
  for (let i = 0; i < count; i++) {
    const y = y0 + r() * (y1 - y0), len = 6 + r() * 48 * (0.3 + (y - y0) / Math.max(y1 - y0, 1));
    const x = x0 + r() * Math.max(w - x0 - len, 1);
    out += `<rect x="${f(x)}" y="${f(y)}" width="${f(len)}" height="${(0.8 + r() * 1.8).toFixed(1)}" rx="1" ` +
      `fill="${pick(r, colors)}" opacity="${(0.08 + r() * 0.4).toFixed(2)}"/>`;
  }
  return out;
}

export function lakeScene(): string {
  const W = 360, H = 450, waterY = 252;
  const land =
    `<rect width="${W}" height="${waterY}" fill="url(#lksky)"/>` +
    `<g filter="url(#lkb)">${clouds(31, W, 7, 58, "#ffd9b8", "#e8907c")}</g>` +
    massif("lk", W, H, 4211,
      [[-16, 176], [22, 132], [52, 146], [84, 112], [112, 128], [140, 96], [166, 116], [192, 92], [218, 114], [244, 100], [272, 126], [304, 108], [336, 134], [376, 158]],
      waterY, ["#4d5d6e", "#6b7c8c", "#9aa5a8", "#d9a860", "#f7cf92"], "#ffe3b0") +
    // forested valley walls converging to the shore
    `<path d="M-10 104 L28 138 L18 152 L58 182 L48 196 L96 224 L88 236 L132 ${waterY} L-10 ${waterY} Z" fill="#1d3a28"/>` +
    `<path d="M370 96 L332 132 L344 146 L300 178 L312 192 L262 222 L272 236 L230 ${waterY} L370 ${waterY} Z" fill="#22422e"/>` +
    `<g clip-path="url(#lkfl)">${texture(W, H, "#0f2417", "0.09 0.14", 1.1, -0.45, 51)}` +
    texture(W, H, "#3d6b48", "0.11 0.16", -0.9, 0.4, 52) +
    dabs(53, 900, 0, 160, 120, waterY, ["#122a1a", "#2a563c", "#3d6b48", "#0f2417"], 2.6, 0.9) +
    dabs(54, 900, 200, W, 112, waterY, ["#16301f", "#2a563c", "#47784f", "#122a1a"], 2.6, 0.9) + `</g>` +
    `<clipPath id="lkfl"><path d="M-10 104 L28 138 L18 152 L58 182 L48 196 L96 224 L88 236 L132 ${waterY} L-10 ${waterY} Z M370 96 L332 132 L344 146 L300 178 L312 192 L262 222 L272 236 L230 ${waterY} L370 ${waterY} Z"/></clipPath>`;
  const inner = defs("lk",
    `<linearGradient id="lksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d8fc9"/>` +
    `<stop offset="0.55" stop-color="#c9a58e"/><stop offset="1" stop-color="#f6cf9e"/></linearGradient>` +
    `<linearGradient id="lklake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fa8b4"/>` +
    `<stop offset="0.4" stop-color="#1e8296"/><stop offset="1" stop-color="#0f556e"/></linearGradient>`) +
    `<g id="lkland">${land}</g><rect y="${waterY}" width="${W}" height="${H - waterY}" fill="url(#lklake)"/>` +
    reflect("lk", W, H, "lkland", waterY, "#16697e") +
    streaks(61, W, 240, waterY + 4, H - 8, ["#f6bd82", "#a8dde2", "#e8f2ee", "#7fc4cc"]) +
    // foreground shore rocks
    `<path d="M-6 ${H} L26 414 L74 402 L112 428 L128 ${H} Z M246 ${H} L300 424 L366 438 L366 ${H} Z" fill="#4a3f35"/>` +
    dabs(71, 260, 0, 130, 404, H, ["#6b5a4a", "#8a7660", "#33291f", "#a08a6e"], 3.2, 0.9) +
    dabs(72, 160, 240, W, 420, H, ["#6b5a4a", "#33291f", "#8a7660"], 3, 0.9);
  return finish("lk", W, H, inner);
}

export function coastScene(): string {
  const W = 460, H = 307;
  const inner = defs("cs",
    `<linearGradient id="cssky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e58a72"/>` +
    `<stop offset="0.6" stop-color="#d98a7d"/><stop offset="1" stop-color="#b98a8a"/></linearGradient>` +
    `<linearGradient id="cssea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d7f96"/>` +
    `<stop offset="1" stop-color="#23455c"/></linearGradient>`) +
    `<rect width="${W}" height="104" fill="url(#cssky)"/>` +
    `<g filter="url(#csb)">${clouds(81, W, 5, 44, "#f7b294", "#c4746a")}</g>` +
    `<rect y="96" width="${W}" height="${H - 96}" fill="url(#cssea)"/>` +
    // distant headland
    massif("cs", W, H, 7331, [[190, 74], [270, 58], [350, 68], [420, 60], [476, 78]], 104,
      ["#4c3a34", "#5f4a3e", "#7a5c48", "#9a7858", "#c49a6e"], undefined, 112) +
    // golden cliffs, left and centre
    massif("cs", W, H, 7332, [[-16, 96], [34, 70], [84, 86], [130, 104], [168, 140], [192, 188], [178, 238], [206, 307], [248, 307]],
      H, ["#4a2f1a", "#6e4526", "#96683a", "#c98d4e", "#eebd82"]) +
    dabs(91, 700, 0, 210, 60, 250, ["#7a5a30", "#ad7c46", "#5d4426", "#d9a860"], 2.8, 0.85) +
    // sandy cove
    `<path d="M196 246 L228 ${H} L312 ${H} L252 232 Q220 228 196 246 Z" fill="#c9a06b"/>` +
    dabs(92, 200, 196, 312, 232, H, ["#e0bc84", "#b58c58", "#f0d2a0"], 2.6, 0.85) +
    // bridge: small warm arch on the cliff face
    `<g stroke="#b08d5a" fill="none" opacity="0.95"><path d="M14 118 L92 110" stroke-width="3.5"/>` +
    `<path d="M24 117 L24 144 M82 111 L82 142" stroke-width="3"/>` +
    `<path d="M24 144 Q53 120 82 142" stroke-width="3"/></g>` +
    dabs(93, 120, 10, 130, 100, 160, ["#6e4526", "#96683a", "#c98d4e"], 2.4, 0.7) +
    // sea rocks + foam surf
    `<path d="M306 196 L348 180 L374 210 L338 228 L302 218 Z M392 240 L428 228 L446 256 L412 268 Z" fill="#3d2d22"/>` +
    dabs(94, 180, 300, 450, 180, 270, ["#5d4632", "#2c2018", "#7a5c40"], 2.8, 0.9) +
    `<g filter="url(#csb)" opacity="0.28"><path d="M216 254 Q310 228 ${W} 264 L${W} ${H} L268 ${H} Q232 282 216 254 Z" fill="#ffffff"/></g>` +
    streaks(95, W, 420, 130, H - 6, ["#ffffff", "#dcedf2", "#a8c8d4"], 190) +
    streaks(96, W, 170, 226, H - 4, ["#ffffff", "#ffffff", "#e8f4f6"], 200);
  return finish("cs", W, H, inner);
}

export function orb(c1: string, c2: string): string {
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs><radialGradient id="o" cx="0.35" cy="0.3" r="0.9"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><circle cx="24" cy="24" r="23" fill="url(#o)"/><ellipse cx="17" cy="14" rx="9" ry="5" fill="#ffffff" opacity="0.75"/><path d="M6 34 A23 23 0 0 0 42 34" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.5"/></svg>`);
}
