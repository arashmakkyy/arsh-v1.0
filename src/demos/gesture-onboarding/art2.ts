import {
  archScene, blurF, bridgeScene, dabs, finish, grad, mottle,
  radial, rng, soft, strokes, sunsetScene, tramScene, uri, vignette,
} from "./art";
import { coastScene } from "./art3";

const f = (n: number) => Math.round(n * 10) / 10;

function whiteScene() {
  const w = 400, h = 400;
  let ribs = "";
  for (let i = 0; i < 34; i++) {
    const x = 108 + i * 7.6;
    ribs += `<path d="M${f(x)} ${f(150 + Math.sin(i / 5) * 22)} Q${f(x + 22)} 250 ${f(x + 8)} 372" stroke="#b8b0a0" stroke-width="3.2" fill="none" opacity="0.75"/>`;
    ribs += `<path d="M${f(x + 3)} ${f(150 + Math.sin(i / 5) * 22)} Q${f(x + 25)} 250 ${f(x + 11)} 372" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.9"/>`;
  }
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>
  ${grad("sky", [[0, "#ccd6da"], [0.55, "#e8e6de"], [1, "#f4f1ea"]])}
  ${grad("body", [[0, "#fbf8f1"], [0.6, "#efe9dc"], [1, "#d9d2c2"]], 1, 0)}
  ${soft("sf", 43, 1.8)}${blurF("bl", 5)}${vignette(43)}</defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>
  ${dabs(173, 70, 0, 8, 400, 130, ["#ffffff", "#dde4e6"], 8, 30, 0.45, 0.3)}
  <rect y="352" width="${w}" height="48" fill="#cfc8b8"/>
  ${dabs(179, 220, 0, 352, 400, 48, ["#b8b0a0", "#e2dccc", "#a2988a"], 2, 6, 0.5)}
  <g filter="url(#sf)">
  <ellipse cx="238" cy="366" rx="150" ry="17" fill="#8a8272" opacity="0.4" filter="url(#bl)"/>
  <path d="M64 372 Q52 226 138 150 Q238 66 356 104 L356 372Z" fill="url(#body)"/>
  <path d="M138 150 Q238 66 356 104 L356 158 Q248 124 162 196Z" fill="#e2dccc"/>
  <path d="M150 196 Q248 130 356 160 L356 206 Q256 180 178 240Z" fill="#5d6a72" opacity="0.85"/>
  ${strokes(181, 90, 170, 150, 186, 70, ["#b8ccd4", "#e8f2f4", "#7d8a90"], 20, 0.55, 8, 2)}
  ${ribs}
  ${dabs(191, 300, 70, 110, 290, 260, ["#ffffff", "#e2dccc", "#cfc8b8"], 2, 6, 0.32)}
  </g>${mottle(43, w, h, "#6a6252", "#ffffff", 0.08)}${finish(43, w, h)}</svg>`);
}

function plateScene() {
  const w = 400, h = 400;
  const r = rng(47);
  let food = "";
  const cols = ["#d96f35", "#7fae52", "#e8b73c", "#b8432c", "#f2e2c4", "#55703f"];
  for (let i = 0; i < 340; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 104;
    const rad = 2.5 + r() * 8;
    food += `<ellipse cx="${f(200 + Math.cos(a) * d)}" cy="${f(232 + Math.sin(a) * d * 0.6)}" rx="${f(rad)}" ry="${f(rad * 0.62)}" fill="${cols[(r() * cols.length) | 0]}" opacity="${f(0.55 + r() * 0.45)}"/>`;
  }
  let herbs = "";
  for (let i = 0; i < 120; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 96;
    herbs += `<path d="M${f(200 + Math.cos(a) * d)} ${f(228 + Math.sin(a) * d * 0.58)} q${f(r() * 14 - 7)} ${f(-6 - r() * 8)} ${f(r() * 18 - 9)} ${f(-10 - r() * 10)}" stroke="#476b38" stroke-width="2" fill="none" opacity="${f(0.5 + r() * 0.5)}"/>`;
  }
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>
  ${grad("bg", [[0, "#2e2822"], [0.55, "#4c4034"], [1, "#6b5844"]])}
  ${radial("plate", [[0, "#fbf7ec"], [0.72, "#f0e8d6"], [1, "#d9cdb2"]])}
  ${soft("sf", 47, 1.6)}${blurF("bl", 6)}${vignette(47)}</defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  ${dabs(193, 60, -10, -10, 420, 210, ["#f2e2c4", "#d9a86e", "#8a7358"], 7, 30, 0.3)}
  <g filter="url(#bl)" opacity="0.85">
    <path d="M292 26 Q330 60 322 104 Q316 132 300 136 L300 196 L316 196 L316 206 L284 206 L284 196 L300 196 L300 136 Q284 130 278 100 Q272 58 292 26Z" fill="#5d2430"/>
    <path d="M286 44 Q276 84 288 118" stroke="#e8c4c8" stroke-width="6" fill="none" opacity="0.6"/>
    <circle cx="84" cy="78" r="34" fill="#f2e2c4" opacity="0.35"/>
  </g>
  <g filter="url(#sf)">
  <ellipse cx="204" cy="252" rx="168" ry="112" fill="#1e1a14" opacity="0.55" filter="url(#bl)"/>
  <ellipse cx="200" cy="238" rx="166" ry="110" fill="url(#plate)"/>
  <ellipse cx="200" cy="232" rx="138" ry="88" fill="#e9e0ca"/>
  ${food}
  <path d="M112 214 Q200 168 292 206 L272 248 Q200 220 130 250Z" fill="#e08a5a"/>
  ${dabs(197, 170, 118, 184, 172, 66, ["#eda878", "#d97a4c", "#f2c4a0", "#c46434"], 2, 6, 0.55)}
  <path d="M126 212 Q200 182 278 208 M134 232 Q200 208 268 230" stroke="#f7dcc0" stroke-width="6" fill="none" opacity="0.85"/>
  ${herbs}
  <circle cx="292" cy="272" r="17" fill="#f2d96e"/><circle cx="292" cy="272" r="12" fill="#f7e89a"/>
  ${strokes(199, 40, 278, 260, 28, 24, ["#e8c94e"], 9, 0.7, 40, 1.6)}
  </g>
  <path d="M168 150 Q158 116 174 92 M216 146 Q208 112 224 88" stroke="#ffffff" stroke-width="7" fill="none" opacity="0.28" filter="url(#bl)"/>
  ${mottle(47, w, h, "#1e140c", "#ffe4cc", 0.1)}${finish(47, w, h)}</svg>`);
}

function cafeScene() {
  const w = 400, h = 400;
  const r = rng(53);
  let bokeh = "";
  for (let i = 0; i < 54; i++)
    bokeh += `<circle cx="${f(r() * w)}" cy="${f(r() * 250)}" r="${f(5 + r() * 24)}" fill="${["#f7d9a8", "#e8b878", "#fff0d4"][(r() * 3) | 0]}" opacity="${f(0.12 + r() * 0.34)}"/>`;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>
  ${grad("bg", [[0, "#2c241c"], [0.55, "#4c3c2c"], [1, "#6b543c"]])}
  ${grad("table", [[0, "#e8c94e"], [0.5, "#d9b23c"], [1, "#b8922c"]])}
  ${soft("sf", 53, 1.8)}${blurF("bl", 5)}${vignette(53)}</defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <g filter="url(#bl)">${bokeh}
  <path d="M18 300 L18 150 Q60 128 96 152 L96 300Z" fill="#3c3024" opacity="0.8"/>
  <path d="M312 300 L312 138 Q356 118 392 146 L392 300Z" fill="#443624" opacity="0.8"/></g>
  <path d="M0 400 L0 292 L400 292 L400 400Z" fill="url(#table)"/>
  ${dabs(211, 320, 0, 292, 400, 108, ["#f2d96e", "#c9a434", "#e8c94e", "#a8842c"], 2, 7, 0.45)}
  <path d="M0 292 L400 292" stroke="#f7e89a" stroke-width="5" opacity="0.8"/>
  <g filter="url(#sf)">
  <ellipse cx="176" cy="330" rx="52" ry="10" fill="#6b4c14" opacity="0.45" filter="url(#bl)"/>
  <path d="M150 330 L156 216 Q158 188 168 172 L168 118 L186 118 L186 172 Q196 188 198 216 L204 330Z" fill="#241a12"/>
  ${dabs(223, 90, 152, 130, 50, 196, ["#3c2c1c", "#57402a", "#1a120c"], 2, 6, 0.5)}
  <path d="M162 322 L167 220 Q169 196 176 182" stroke="#e8b878" stroke-width="6" fill="none" opacity="0.8"/>
  <rect x="164" y="104" width="26" height="18" rx="4" fill="#8a3d22"/>
  <rect x="158" y="248" width="38" height="46" rx="3" fill="#e8dcc0" opacity="0.92"/>
  ${strokes(227, 14, 163, 256, 28, 32, ["#8a6a42"], 16, 0.7, 0, 1.6)}
  <ellipse cx="292" cy="332" rx="56" ry="12" fill="#6b4c14" opacity="0.4" filter="url(#bl)"/>
  <ellipse cx="292" cy="326" rx="54" ry="13" fill="#f4efe2"/>
  <path d="M254 282 h76 l-9 42 h-58Z" fill="#f8f4ea"/>
  ${dabs(229, 70, 256, 284, 72, 38, ["#ffffff", "#e2dccc"], 2, 5, 0.4)}
  <ellipse cx="292" cy="284" rx="38" ry="8" fill="#4c3420"/>
  ${dabs(233, 50, 258, 278, 68, 12, ["#7a5a38", "#c9a06e", "#f2e2c4"], 1.5, 4, 0.7)}
  <path d="M330 292 q34 7 0 30" stroke="#f8f4ea" stroke-width="9" fill="none"/>
  </g>${mottle(53, w, h, "#1e140c", "#ffe4cc", 0.1)}${finish(53, w, h)}</svg>`);
}

/** One Lisbon house: tall varied facade under a shallow roof plane. */
function house(r: () => number, x: number, y: number, bw: number, bh: number, seed: number, haze = 0) {
  const tones = ["#f6f1e4", "#f2e8d8", "#f4e4da", "#eee0c2", "#e9e4d8", "#f0dcc8", "#e4e8e2"];
  const tone = tones[(r() * tones.length) | 0] ?? "#f6f1e4";
  const roofs = ["#cf6a34", "#bc552c", "#da7c40", "#a84e2c", "#c9743e", "#8a6a52"];
  const roof = roofs[(r() * roofs.length) | 0] ?? "#cf6a34";
  const rh = bh * (0.2 + r() * 0.16), fh = bh - rh, kind = r();
  let s = `<path d="M${f(x + bw * 0.12)} ${f(y + rh + 4)} L${f(x + bw * 1.1)} ${f(y + rh + 10)} L${f(x + bw * 1.1)} ${f(y + bh + 8)} L${f(x + bw * 0.2)} ${f(y + bh + 8)}Z" fill="#5d4c3a" opacity="0.28"/>`;
  s += `<rect x="${f(x)}" y="${f(y + rh)}" width="${f(bw)}" height="${f(fh)}" fill="${tone}"/>`;
  s += `<rect x="${f(x + bw * 0.76)}" y="${f(y + rh)}" width="${f(bw * 0.24)}" height="${f(fh)}" fill="#7d6c58" opacity="0.22"/>`;
  s += dabs(seed + 1, Math.round(bw * 0.9), x, y + rh, bw, fh, ["#ffffff", "#d9cdb6", tone, "#c4b49a"], 2, 6, 0.3);
  if (kind < 0.52) {
    const inset = bw * (0.1 + r() * 0.16), ry = y + r() * rh * 0.3;
    s += `<path d="M${f(x - bw * 0.04)} ${f(y + rh)} L${f(x + inset)} ${f(ry)} L${f(x + bw - inset)} ${f(ry)} L${f(x + bw * 1.04)} ${f(y + rh)}Z" fill="${roof}"/>`;
    s += `<path d="M${f(x + bw * 0.55)} ${f(ry)} L${f(x + bw - inset)} ${f(ry)} L${f(x + bw * 1.04)} ${f(y + rh)} L${f(x + bw * 0.55)} ${f(y + rh)}Z" fill="#6e2f1a" opacity="0.32"/>`;
    s += `<path d="M${f(x + inset)} ${f(ry)} L${f(x + bw - inset)} ${f(ry)}" stroke="#f4c9a2" stroke-width="2.4" opacity="0.85"/>`;
    for (let i = 1; i < 4; i++) {
      const t = i / 4, ly = ry + (y + rh - ry) * t;
      s += `<path d="M${f(x - bw * 0.04 + (inset + bw * 0.04) * (1 - t))} ${f(ly)} L${f(x + bw + bw * 0.04 - (inset + bw * 0.04) * (1 - t))} ${f(ly)}" stroke="#7e341e" stroke-width="1.3" opacity="0.42"/>`;
    }
  } else if (kind < 0.76) {
    s += `<path d="M${f(x - bw * 0.04)} ${f(y + rh)} L${f(x + bw * 0.5)} ${f(y - rh * 0.24)} L${f(x + bw * 1.04)} ${f(y + rh)}Z" fill="${roof}"/>`;
    s += `<path d="M${f(x + bw * 0.5)} ${f(y - rh * 0.24)} L${f(x + bw * 1.04)} ${f(y + rh)} L${f(x + bw * 0.5)} ${f(y + rh)}Z" fill="#6e2f1a" opacity="0.3"/>`;
    s += `<circle cx="${f(x + bw * 0.5)}" cy="${f(y + rh * 0.62)}" r="${f(Math.max(2, bw * 0.045))}" fill="#4c4438" opacity="0.8"/>`;
  } else if (kind < 0.9) {
    s += `<path d="M${f(x - bw * 0.03)} ${f(y + rh)} L${f(x + bw * 0.16)} ${f(y)} L${f(x + bw * 1.03)} ${f(y + rh * 0.4)} L${f(x + bw * 1.03)} ${f(y + rh)}Z" fill="${roof}"/>`;
    s += `<path d="M${f(x + bw * 0.16)} ${f(y)} L${f(x + bw * 1.03)} ${f(y + rh * 0.4)}" stroke="#f4c9a2" stroke-width="2.2" opacity="0.8"/>`;
  } else {
    s += `<rect x="${f(x - 2)}" y="${f(y + rh * 0.55)}" width="${f(bw + 4)}" height="${f(rh * 0.45)}" fill="#e2d8c4"/>`;
    s += `<rect x="${f(x - 2)}" y="${f(y + rh * 0.55)}" width="${f(bw + 4)}" height="3" fill="#b8a888"/>`;
    s += dabs(seed + 5, 16, x, y + rh * 0.3, bw, rh * 0.4, ["#476b38", "#5d8448"], 2.5, 6, 0.8);
  }
  s += strokes(seed, Math.max(4, bw / 6), x + 3, y + 2, bw - 6, Math.max(4, rh - 4), ["#9c4626", "#eda878", "#7e341e"], bw * 0.2, 0.42, 16, 1.3);
  const cols = Math.max(1, Math.round(bw / 21)), rows = Math.max(1, Math.round(fh / 27));
  for (let c = 0; c < cols; c++)
    for (let row = 0; row < rows; row++) {
      if (r() < 0.13) continue;
      const wx = x + 5 + (c * (bw - 10)) / cols, wy = y + rh + 6 + (row * (fh - 12)) / rows;
      const ww = Math.max(3.4, (bw - 10) / cols - 8), wh = Math.max(6, (fh - 12) / rows - 10);
      s += `<rect x="${f(wx)}" y="${f(wy)}" width="${f(ww)}" height="${f(wh)}" fill="${r() > 0.28 ? "#453e34" : "#7d6c56"}" opacity="${f(0.6 + r() * 0.38)}"/>`;
      s += `<rect x="${f(wx)}" y="${f(wy)}" width="${f(ww * 0.42)}" height="${f(wh)}" fill="#c8d4da" opacity="0.5"/>`;
      s += `<rect x="${f(wx - 1.2)}" y="${f(wy - 2)}" width="${f(ww + 2.4)}" height="2.2" fill="#ffffff" opacity="0.9"/>`;
      if (r() > 0.55) s += `<path d="M${f(wx - 2.4)} ${f(wy + wh + 1)} h${f(ww + 4.8)} M${f(wx - 2.4)} ${f(wy + wh + 4.6)} h${f(ww + 4.8)}" stroke="#3c362c" stroke-width="1.5" opacity="0.6"/>`;
      if (r() > 0.8) s += `<path d="M${f(wx - 2)} ${f(wy - 3)} L${f(wx + ww + 2)} ${f(wy - 3)} L${f(wx + ww)} ${f(wy + 2.6)} L${f(wx)} ${f(wy + 2.6)}Z" fill="${["#a84828", "#476b38", "#38566e"][(r() * 3) | 0]}" opacity="0.88"/>`;
    }
  if (r() > 0.62) s += `<rect x="${f(x + bw * (0.18 + r() * 0.6))}" y="${f(y - 7)}" width="${f(5 + r() * 4)}" height="10" fill="#e8e0d0"/>`;
  if (haze > 0) s += `<rect x="${f(x - 3)}" y="${f(y - 4)}" width="${f(bw + 8)}" height="${f(bh + 12)}" fill="#eef0e8" opacity="${haze}"/>`;
  return s;
}

/** A staggered row of houses across the width, overlapping so no gaps show. */
function houseRow(r: () => number, w: number, y: number, bwMin: number, bwMax: number, bhMin: number, bhMax: number, seed: number, haze = 0) {
  let s = "", x = -bwMax * 0.45, i = 0;
  while (x < w + bwMax * 0.3) {
    const bw = bwMin + r() * (bwMax - bwMin), bh = bhMin + r() * (bhMax - bhMin);
    s += house(r, x, y + (r() * 16 - 8), bw, bh, seed + i * 3, haze);
    x += bw * (0.8 + r() * 0.16);
    i++;
  }
  return s;
}

export function lisbonScene(w = 600, h = 400) {
  const r = rng(11);
  const seaY = h * 0.15, seaH = h * 0.16;
  const back = houseRow(r, w, seaY + seaH * 0.5, 30, 56, 52, 84, 300, 0.34)
    + houseRow(r, w, h * 0.38, 40, 72, 66, 104, 330, 0.2);
  const mid = houseRow(r, w, h * 0.52, 58, 102, 88, 138, 360, 0.08)
    + houseRow(r, w, h * 0.67, 80, 134, 112, 172, 390);
  const front = houseRow(r, w, h * 0.85, 118, 196, 156, 228, 420);
  const cx = w * 0.55, cy = h * 0.32, cw = w * 0.22, chh = h * 0.4;
  const church = `<g>
    <path d="M${f(cx + cw * 0.1)} ${f(cy + 8)} L${f(cx + cw * 1.16)} ${f(cy + 16)} L${f(cx + cw * 1.16)} ${f(cy + chh + 10)} L${f(cx + cw * 0.2)} ${f(cy + chh + 10)}Z" fill="#5d4c3a" opacity="0.3"/>
    <rect x="${f(cx)}" y="${f(cy)}" width="${f(cw)}" height="${f(chh)}" fill="#faf6ec"/>
    <rect x="${f(cx + cw * 0.78)}" y="${f(cy)}" width="${f(cw * 0.22)}" height="${f(chh)}" fill="#cbbfa8" opacity="0.55"/>
    ${dabs(401, 170, cx, cy, cw, chh, ["#ffffff", "#e8e0d0", "#d9cdb6"], 2, 6, 0.38)}
    <path d="M${f(cx - cw * 0.06)} ${f(cy + 5)} L${f(cx + cw * 0.5)} ${f(cy - chh * 0.142)} L${f(cx + cw * 1.06)} ${f(cy + 5)}Z" fill="#cf6a34"/>
    <path d="M${f(cx + cw * 0.5)} ${f(cy - chh * 0.142)} L${f(cx + cw * 1.06)} ${f(cy + 5)} L${f(cx + cw * 0.5)} ${f(cy + 5)}Z" fill="#6e2f1a" opacity="0.3"/>
    ${strokes(403, 36, cx, cy - chh * 0.19, cw, chh * 0.28, ["#9c4626", "#eda878"], cw * 0.3, 0.5, 20, 1.7)}
    <path d="M${f(cx + cw * 0.08)} ${f(cy + 5)} L${f(cx + cw * 0.5)} ${f(cy - chh * 0.14)} L${f(cx + cw * 0.92)} ${f(cy + 5)}Z" fill="#faf6ec"/>
    <circle cx="${f(cx + cw * 0.5)}" cy="${f(cy + chh * 0.16)}" r="${f(cw * 0.06)}" fill="#453e34"/>
    <circle cx="${f(cx + cw * 0.5)}" cy="${f(cy + chh * 0.16)}" r="${f(cw * 0.06)}" fill="none" stroke="#ffffff" stroke-width="2.4"/>
    ${[0.16, 0.42, 0.68].map((t) => `<path d="M${f(cx + cw * t)} ${f(cy + chh * 0.82)} v${f(-chh * 0.34)} q${f(cw * 0.07)} ${f(-chh * 0.1)} ${f(cw * 0.14)} 0 v${f(chh * 0.34)}Z" fill="#4c4438"/><path d="M${f(cx + cw * t + 2)} ${f(cy + chh * 0.82)} v${f(-chh * 0.32)}" stroke="#b8ccd4" stroke-width="3" opacity="0.6"/>`).join("")}
    <rect x="${f(cx + cw * 0.86)}" y="${f(cy - chh * 0.42)}" width="${f(cw * 0.3)}" height="${f(chh * 0.84)}" fill="#f6f1e4"/>
    <rect x="${f(cx + cw * 1.02)}" y="${f(cy - chh * 0.42)}" width="${f(cw * 0.14)}" height="${f(chh * 0.84)}" fill="#cbbfa8" opacity="0.55"/>
    ${dabs(405, 70, cx + cw * 0.86, cy - chh * 0.42, cw * 0.3, chh * 0.84, ["#ffffff", "#e2d8c4"], 2, 5, 0.4)}
    <path d="M${f(cx + cw * 0.82)} ${f(cy - chh * 0.4)} Q${f(cx + cw * 1.01)} ${f(cy - chh * 0.72)} ${f(cx + cw * 1.2)} ${f(cy - chh * 0.4)}Z" fill="#e8e0d0"/>
    <path d="M${f(cx + cw * 1.01)} ${f(cy - chh * 0.55)} v${f(-chh * 0.1)} M${f(cx + cw * 0.97)} ${f(cy - chh * 0.61)} h${f(cw * 0.08)}" stroke="#7d6c58" stroke-width="2.6"/>
    <path d="M${f(cx + cw * 0.94)} ${f(cy - chh * 0.14)} v${f(-chh * 0.17)} q${f(cw * 0.07)} ${f(-chh * 0.07)} ${f(cw * 0.14)} 0 v${f(chh * 0.17)}Z" fill="#453e34"/>
    <path d="M${f(cx + cw * 0.94)} ${f(cy + chh * 0.24)} v${f(-chh * 0.15)} q${f(cw * 0.07)} ${f(-chh * 0.06)} ${f(cw * 0.14)} 0 v${f(chh * 0.15)}Z" fill="#5d5244"/>
  </g>`;
  const trees = dabs(421, 200, 0, h * 0.46, w, h * 0.14, ["#3c5a2e", "#55703f", "#74985a", "#2a4422"], 3, 9, 0.55)
    + dabs(423, 130, 0, h * 0.64, w, h * 0.12, ["#3c5a2e", "#476b38", "#86a862"], 3, 9, 0.5);
  const fore = `<path d="M-10 ${h} L-10 ${f(h * 0.93)} L${f(w * 0.32)} ${f(h * 0.85)} L${f(w * 0.52)} ${h}Z" fill="#c65a2e"/>
    <path d="M${f(w * 0.34)} ${f(h * 0.8)} L${f(w * 0.52)} ${h} L${f(w * 0.3)} ${h}Z" fill="#6e2f1a" opacity="0.34"/>
    ${strokes(431, 170, 0, h * 0.86, w * 0.46, h * 0.14, ["#9c4626", "#eda878", "#7e341e"], 30, 0.5, 24, 2)}
    <path d="M${f(w * 0.72)} ${h} L${f(w * 0.88)} ${f(h * 0.86)} L${w + 10} ${f(h * 0.92)} L${w + 10} ${h}Z" fill="#bc552c"/>
    ${strokes(433, 60, w * 0.72, h * 0.88, w * 0.28, h * 0.12, ["#9c4626", "#eda878"], 26, 0.5, -18, 2)}`;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>
  ${grad("sky", [[0, "#aec8d8"], [0.6, "#e6decb"], [1, "#f2e6cc"]])}
  ${grad("sea", [[0, "#93b8c8"], [1, "#5f8aa4"]])}
  ${soft("sf", 11, 2)}${blurF("bl", 4)}${vignette(11)}</defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>
  ${dabs(409, 34, 0, 2, w, seaY, ["#ffffff", "#e8eef0"], 18, 54, 0.16, 0.2)}
  <rect y="${f(seaY)}" width="${w}" height="${f(seaH)}" fill="url(#sea)"/>
  ${strokes(419, 300, 0, seaY + 3, w, seaH - 6, ["#e2eff4", "#b4d0dc", "#ffffff"], 28, 0.6, 0, 1.8)}
  <path d="M0 ${f(seaY + 4)} Q${f(w * 0.42)} ${f(seaY - 6)} ${w} ${f(seaY + 2)} L${w} ${f(seaY + 10)} L0 ${f(seaY + 10)}Z" fill="#8fa8b2" opacity="0.75"/>
  <g filter="url(#sf)">${back}${trees}${church}${mid}${front}${fore}</g>
  <rect y="${f(h * 0.24)}" width="${w}" height="${f(h * 0.22)}" fill="#ffffff" opacity="0.12" filter="url(#bl)"/>
  ${mottle(11, w, h, "#5d4630", "#fff4dc", 0.09)}${finish(11, w, h)}</svg>`);
}

export const ALBUM_ART = [
  tramScene(), bridgeScene(), coastScene(), archScene(), sunsetScene(),
  whiteScene(), plateScene(), cafeScene(), lisbonScene(400, 400),
];
export const POST_ART = lisbonScene(600, 400);
