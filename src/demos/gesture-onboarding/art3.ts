import { blurF, dabs, finish, grad, mottle, soft, strokes, uri, vignette } from "./art";


export function coastScene() {
  const w = 400, h = 400;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>
  ${grad("sky", [[0, "#8ab4d4"], [0.6, "#dcc9a8"], [1, "#f4dcb2"]])}
  ${grad("sea", [[0, "#7fb2c4"], [0.45, "#4f96b0"], [1, "#35708e"]])}
  ${grad("cliff", [[0, "#74985a"], [0.55, "#4c6a36"], [1, "#334e28"]], 1, 1)}
  ${soft("sf", 19, 2.4)}${blurF("bl", 5)}${vignette(19)}</defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>
  ${dabs(103, 34, 90, 2, 310, 88, ["#f7e3c4", "#ffffff", "#e8cba4"], 18, 52, 0.16, 0.2)}
  <path d="M118 118 Q272 92 400 108 L400 400 L196 400 Q140 252 118 118Z" fill="url(#sea)"/>
  ${strokes(107, 420, 140, 118, 260, 276, ["#e8f4f6", "#b8d8de", "#ffffff", "#8fc4ce"], 25, 0.62, -5, 1.9)}
  ${strokes(109, 150, 176, 140, 210, 240, ["#f4dcb2", "#ffffff"], 20, 0.42, -5, 2.1)}
  ${[0, 1, 2, 3].map((i) => `<path d="M${150 + i * 26} ${128 + i * 8} Q${196 + i * 24} 262 ${238 + i * 22} 400" stroke="#ffffff" stroke-width="${7 - i * 1.3}" fill="none" opacity="${0.5 - i * 0.09}" filter="url(#bl)"/>`).join("")}
  <g filter="url(#sf)">
  <path d="M0 400 L0 168 Q52 128 118 118 Q142 254 198 400Z" fill="url(#cliff)"/>
  ${dabs(113, 950, -8, 118, 196, 288, ["#55703f", "#74985a", "#3c5a2e", "#8fb26a", "#2a4422", "#a4c484"], 2.5, 8, 0.9)}
  ${strokes(127, 260, 0, 150, 170, 240, ["#243c1e", "#8fb26a", "#476b38"], 14, 0.55, 52, 1.8)}
  <path d="M108 130 Q128 252 176 400 L156 400 Q108 264 88 146Z" fill="#c9a878"/>
  ${dabs(129, 300, 84, 140, 96, 262, ["#dcbc8a", "#b08a5c", "#e8d0a4", "#8a6a48"], 2, 6, 0.6)}
  ${strokes(130, 120, 92, 150, 80, 240, ["#8a6a48", "#e8d0a4"], 16, 0.5, 68, 1.7)}
  <path d="M118 118 Q140 250 192 400 L174 400 Q126 258 104 130Z" fill="#eed9ac"/>
  ${dabs(131, 260, 98, 126, 100, 276, ["#f7e8c2", "#dcbc8a", "#ffffff"], 2, 6, 0.6)}
  <path d="M112 132 Q140 264 188 398" stroke="#ffffff" stroke-width="8" fill="none" opacity="0.7" filter="url(#bl)"/>
  ${([[38, 196], [64, 224], [30, 258]] as const).map(([x, y]) => `<rect x="${x}" y="${y}" width="17" height="12" fill="#f6f1e4"/><path d="M${x - 2} ${y} L${x + 8.5} ${y - 7} L${x + 19} ${y}Z" fill="#c65a2e"/>`).join("")}
  </g>${mottle(19, w, h, "#2c3c2a", "#fff0d4", 0.1)}${finish(19, w, h)}</svg>`);
}

