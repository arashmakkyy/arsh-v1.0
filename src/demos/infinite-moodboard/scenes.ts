import { caustics, dabs, f, foam, foliage, grad, poolWater, rgrad, rng, scene, shadow, sparkle, speckle, strokes } from "./art";

// Modeled painterly scenes: slope-lit forms, cast shadows, dense seeded
// texture (chop, cobbles, facets, caustics, foam) over gradient masses.

export function loungers() {
  const chair = (x: number, y: number, rot: number) =>
    shadow(x + 34, y + 110, 165, 44, 0.34) +
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    `<rect x="-62" y="-196" width="124" height="392" rx="16" fill="url(#fab)"/>` +
    Array.from({ length: 7 }, (_, i) => `<rect x="${-62 + i * 18}" y="-196" width="9" height="392" fill="${i % 2 ? "#b93a08" : "#f2620f"}" opacity="0.95"/>`).join("") +
    `<rect x="-62" y="-196" width="124" height="392" rx="16" fill="url(#fabshade)"/>` +
    `<rect x="-62" y="-52" width="124" height="12" fill="#451a03" opacity="0.4"/><rect x="-62" y="96" width="124" height="8" fill="#451a03" opacity="0.25"/>` +
    strokes(x, 60, -56, -188, 112, 376, ["#fff7e0", "#9a3412", "#fdba74"], 34, 0.4, 2) +
    `<rect x="-70" y="-204" width="140" height="408" rx="20" fill="none" stroke="#5b3a1e" stroke-width="9" opacity="0.85"/>` +
    `<path d="M-70 150 L-96 226 M70 150 L96 226" stroke="#3f2812" stroke-width="11" stroke-linecap="round"/></g>`;
  const canopy = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2, a2 = ((i + 1) / 12) * Math.PI * 2;
    const sag = 0.93, lit = 0.55 + 0.45 * Math.cos(a - 2.4);
    return `<path d="M205 215 L${f(205 + Math.cos(a) * 345)} ${f(215 + Math.sin(a) * 312)} Q${f(205 + Math.cos((a + a2) / 2) * 345 * sag)} ${f(215 + Math.sin((a + a2) / 2) * 312 * sag)} ${f(205 + Math.cos(a2) * 345)} ${f(215 + Math.sin(a2) * 312)}Z" fill="${i % 2 ? "#c2410c" : "#f2620f"}" opacity="${f(0.72 + lit * 0.28)}"/>` +
      `<path d="M205 215 L${f(205 + Math.cos(a) * 345)} ${f(215 + Math.sin(a) * 312)}" stroke="#7c2d12" stroke-width="5" opacity="0.65"/>`;
  }).join("");
  return scene(800, 800, 11,
    grad("deck", [[0, "#f2e7cd"], [1, "#c3a678"]]) + grad("fab", [[0, "#f7efdb"], [1, "#e2d2ae"]]) +
    `<linearGradient id="fabshade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a1c05" stop-opacity="0.42"/><stop offset="0.45" stop-color="#3a1c05" stop-opacity="0.05"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.2"/></linearGradient>`,
    `<rect width="800" height="800" fill="url(#deck)"/>` +
    dabs(12, 200, 0, 0, 800, 800, ["#f7edd6", "#d8c6a2", "#b99c6e", "#fff7e0", "#a98a5c"], 16, 84, 0.5) +
    speckle(15, 700, 0, 0, 800, 800, ["#a98a5c", "#fff7e0", "#8a6f45"], 0.45) +
    strokes(17, 90, 0, 0, 800, 800, ["#b99c6e", "#efe3c8"], 90, 0.3, 6) +
    `<path d="M470 0 L800 0 L800 470 Q640 400 520 300 Q470 160 470 0Z" fill="#0b6e8c"/>` +
    dabs(13, 170, 460, 0, 340, 480, ["#19b5c9", "#064e6e", "#5fe0dd", "#0d94b8"], 14, 70, 0.6) +
    caustics(16, 470, 0, 330, 450, 44, 0.6) + caustics(18, 470, 0, 330, 450, 26, 0.4) +
    `<path d="M470 0 Q470 160 520 300 Q640 400 800 470" stroke="#f0e4c4" stroke-width="20" fill="none"/><path d="M470 0 Q470 160 520 300 Q640 400 800 470" stroke="#a98a5c" stroke-width="4" fill="none" opacity="0.6"/>` +
    chair(315, 625, 24) + chair(515, 685, 24) +
    shadow(270, 345, 340, 295, 0.26) + canopy +
    dabs(14, 130, -110, -80, 640, 600, ["#fdba74", "#9a3412", "#ffedd5", "#ea580c"], 10, 52, 0.4) +
    strokes(19, 70, -80, -40, 580, 540, ["#ffedd5", "#9a3412"], 60, 0.35, 8) +
    `<circle cx="205" cy="215" r="21" fill="#9a3412"/><circle cx="197" cy="206" r="8" fill="#fdba74"/>`);
}

export function banana() {
  const leaf = (x: number, y: number, rot: number, len: number, c: string, hi: string, dk: string) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    `<path d="M0 0 Q${f(len * 0.3)} ${f(-len * 0.34)} ${len} ${f(-len * 0.05)} Q${f(len * 0.42)} ${f(len * 0.18)} 0 0Z" fill="${c}"/>` +
    `<path d="M0 0 Q${f(len * 0.3)} ${f(-len * 0.34)} ${len} ${f(-len * 0.05)} Q${f(len * 0.45)} ${f(-len * 0.1)} 0 0Z" fill="${hi}" opacity="0.5"/>` +
    `<path d="M4 0 Q${f(len * 0.42)} ${f(-len * 0.13)} ${f(len * 0.98)} ${f(-len * 0.05)}" stroke="${dk}" stroke-width="6" fill="none" opacity="0.75"/>` +
    Array.from({ length: 13 }, (_, i) => `<path d="M${f(len * (0.1 + i * 0.07))} ${f(-len * 0.025)} q${f(len * 0.045)} ${f(-len * 0.11)} ${f(len * 0.09)} ${f(-len * 0.15)}" stroke="${hi}" stroke-width="2.6" fill="none" opacity="0.5"/>`).join("") +
    Array.from({ length: 13 }, (_, i) => `<path d="M${f(len * (0.1 + i * 0.07))} ${f(len * 0.01)} q${f(len * 0.05)} ${f(len * 0.07)} ${f(len * 0.1)} ${f(len * 0.09)}" stroke="${dk}" stroke-width="2.2" fill="none" opacity="0.4"/>`).join("") + `</g>`;
  const r = rng(21);
  let back = "", mid = "", front = "";
  for (let i = 0; i < 18; i++) back += leaf(r() * 900, r() * 800, r() * 360, 340 + r() * 400, "#0a3319", "#14532d", "#041f0e");
  for (let i = 0; i < 16; i++) mid += leaf(r() * 900, r() * 800, r() * 360, 300 + r() * 380, "#166534", "#4ade80", "#052e16");
  for (let i = 0; i < 14; i++)
    front += leaf(r() * 900, r() * 800, r() * 360, 260 + r() * 340,
      ["#16a34a", "#22c55e", "#15803d", "#65a30d"][(r() * 4) | 0] ?? "#16a34a", "#d9f99d", "#14532d");
  return scene(900, 800, 22, rgrad("bg", [[0, "#fef9c3"], [0.45, "#86efac"], [1, "#14532d"]], 0.74, 0.16),
    `<rect width="900" height="800" fill="url(#bg)"/>${back}` +
    dabs(23, 140, 0, 0, 900, 800, ["#052e16", "#166534", "#365314"], 18, 90, 0.55) + mid +
    dabs(26, 90, 0, 0, 900, 800, ["#fef9c3", "#bbf7d0"], 12, 60, 0.3) + front +
    foliage(24, 0, 0, 900, 800, ["#4ade80", "#bbf7d0", "#15803d", "#fef9c3", "#365314"], 700) +
    `<path d="M560 0 L900 0 L700 800 L430 800Z" fill="#fefce8" opacity="0.16"/><path d="M760 0 L900 0 L880 800 L700 800Z" fill="#fefce8" opacity="0.2"/>` +
    `<ellipse cx="680" cy="130" rx="360" ry="220" fill="#fefce8" opacity="0.42" filter="url(#soft)"/>` +
    sparkle(25, 110, 340, 0, 560, 460, "#fefce8", 0.75));
}

export function surfers() {
  const figure = (x: number, y: number, s: number) =>
    `<g transform="translate(${x} ${y}) scale(${s})" fill="#1c0a02">` +
    `<ellipse cx="0" cy="26" rx="58" ry="7"/><path d="M-6 24 L-14 -16 L-30 8 L-22 12 L-8 -4 L2 12 L16 24 L8 26 L-2 12 L-8 26Z"/>` +
    `<circle cx="-12" cy="-26" r="8"/><path d="M-14 -18 L-44 -34 L-40 -40 L-8 -26 L22 -40 L26 -34 L-4 -16Z"/></g>`;
  return scene(900, 800, 31,
    grad("sky", [[0, "#3b1104"], [0.36, "#9a3412"], [0.62, "#ea580c"], [0.84, "#f59e0b"], [1, "#fde68a"]]) +
    grad("sea2", [[0, "#d97706"], [0.3, "#92400e"], [0.7, "#451a03"], [1, "#1c0a02"]]),
    `<rect width="900" height="460" fill="url(#sky)"/>` +
    dabs(34, 150, 0, 0, 900, 460, ["#7c2d12", "#fb923c", "#fde68a", "#431407", "#f97316"], 18, 110, 0.45) +
    strokes(35, 130, 0, 20, 900, 420, ["#fdba74", "#9a3412", "#fef3c7", "#7c2d12"], 150, 0.38) +
    strokes(36, 70, 0, 300, 900, 150, ["#fde68a", "#fb923c"], 190, 0.5) +
    `<circle cx="450" cy="440" r="150" fill="#f59e0b" opacity="0.5" filter="url(#soft)"/><circle cx="450" cy="442" r="64" fill="#fef3c7"/><circle cx="450" cy="442" r="64" fill="#fbbf24" opacity="0.55"/>` +
    `<rect y="452" width="900" height="348" fill="url(#sea2)"/>` +
    dabs(37, 170, 0, 452, 900, 348, ["#b45309", "#451a03", "#f59e0b", "#2a0e02"], 16, 90, 0.55) +
    `<path d="M392 452 L508 452 L580 800 L320 800Z" fill="#fbbf24" opacity="0.34"/>` +
    strokes(38, 260, 300, 452, 300, 348, ["#fef3c7", "#f59e0b", "#fffbeb"], 70, 0.65) +
    strokes(39, 240, 0, 452, 900, 348, ["#fdba74", "#1c0a02", "#92400e"], 80, 0.4) +
    foam(40, 90, 0, 560, 900, 220, 0.5) +
    figure(300, 600, 1.15) + figure(612, 648, 0.9) + figure(478, 560, 0.62) +
    sparkle(41, 80, 280, 452, 340, 348, "#fffbeb", 0.8));
}

export function roadster() {
  const wheel = (x: number, y: number) =>
    `<circle cx="${x}" cy="${y}" r="62" fill="#171310"/><circle cx="${x}" cy="${y}" r="62" fill="none" stroke="#000" stroke-width="6" opacity="0.6"/>` +
    `<circle cx="${x}" cy="${y}" r="40" fill="#2b2620"/><circle cx="${x}" cy="${y}" r="37" fill="none" stroke="#d6d3cd" stroke-width="4"/>` +
    Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return `<path d="M${x} ${y} L${f(x + Math.cos(a) * 36)} ${f(y + Math.sin(a) * 36)}" stroke="#c9c4ba" stroke-width="2.6"/>`; }).join("") +
    `<circle cx="${x}" cy="${y}" r="11" fill="#e7e2d8"/><circle cx="${x}" cy="${y}" r="5" fill="#78716c"/>` +
    `<path d="M${x - 44} ${y - 40} A62 62 0 0 1 ${x + 30} ${y - 54}" stroke="#57534e" stroke-width="7" fill="none" opacity="0.8"/>`;
  const cobbles = (() => {
    const r = rng(53); let out = "";
    for (let row = 0; row < 7; row++) for (let i = 0; i < 26; i++) {
      const cx = i * 36 + (row % 2) * 18 + (r() - 0.5) * 8, cy = 648 + row * 23 + (r() - 0.5) * 5;
      out += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(15 + r() * 5)}" ry="${f(8 + r() * 3)}" fill="${["#8d7d68", "#a08b6d", "#77664f", "#b39b78"][(r() * 4) | 0]}" opacity="0.9"/>`;
    }
    return out;
  })();
  return scene(900, 800, 51,
    grad("wall", [[0, "#f97316"], [0.55, "#ea580c"], [1, "#c2410c"]]) +
    grad("body", [[0, "#fde047"], [0.42, "#facc15"], [0.78, "#eab308"], [1, "#a16207"]]) +
    grad("ground", [[0, "#9c8668"], [1, "#5f4f3a"]]),
    `<rect width="900" height="640" fill="url(#wall)"/>` +
    dabs(52, 220, 0, 0, 900, 640, ["#fb923c", "#c2410c", "#fdba74", "#9a3412", "#f97316"], 16, 96, 0.5) +
    speckle(54, 900, 0, 0, 900, 640, ["#9a3412", "#fdba74", "#7c2d12"], 0.4) +
    foliage(55, 380, -40, 560, 300, ["#431407", "#7c2d12", "#9a3412"], 620) +
    foliage(56, -30, -30, 420, 220, ["#431407", "#7c2d12"], 420) +
    dabs(57, 60, 420, 0, 480, 260, ["#431407"], 20, 80, 0.34) +
    `<rect y="632" width="900" height="168" fill="url(#ground)"/>${cobbles}` +
    speckle(58, 500, 0, 632, 900, 168, ["#4a3b28", "#c9b18c"], 0.45) +
    shadow(452, 668, 400, 42, 0.42) +
    `<path d="M78 596 Q66 548 118 534 Q196 516 300 508 L430 500 Q470 496 492 470 L560 466 Q640 462 700 478 Q806 492 838 524 Q856 556 842 592 L838 612 L760 616 A72 72 0 0 0 616 616 L300 616 A72 72 0 0 0 156 616 L92 614 Q76 612 78 596Z" fill="url(#body)"/>` +
    `<path d="M92 560 Q300 522 560 512 Q760 514 838 548 L842 580 Q600 548 320 556 Q160 562 84 584Z" fill="#fef08a" opacity="0.55"/>` +
    `<path d="M84 600 L842 596 L838 614 L760 616 A72 72 0 0 0 616 616 L300 616 A72 72 0 0 0 156 616 L92 614Z" fill="#854d0e" opacity="0.55"/>` +
    strokes(59, 70, 90, 500, 740, 116, ["#fef9c3", "#a16207", "#fde047"], 90, 0.4, 2) +
    `<path d="M452 502 L512 428 Q520 418 534 420 L566 424 L540 500Z" fill="#bae6fd" opacity="0.85"/>` +
    `<path d="M452 502 L512 428 L566 424" stroke="#e7e2d8" stroke-width="7" fill="none"/><path d="M486 464 L544 460" stroke="#ffffff" stroke-width="5" opacity="0.7"/>` +
    `<path d="M540 500 Q600 452 668 458 Q716 464 726 492 L700 502 Q620 486 556 504Z" fill="#292019"/>` +
    `<path d="M586 486 Q596 446 632 444 Q660 446 662 480 L640 492 Q606 494 586 486Z" fill="#7f1d1d"/>` +
    `<path d="M660 488 Q672 450 706 450 Q732 452 732 484 L706 494 Q678 496 660 488Z" fill="#991b1b"/>` +
    `<circle cx="548" cy="478" r="21" fill="none" stroke="#292019" stroke-width="6"/>` +
    `<path d="M470 512 L664 508 L660 606 L478 608Z" fill="none" stroke="#a16207" stroke-width="4" opacity="0.65"/>` +
    `<rect x="606" y="528" width="44" height="9" rx="4" fill="#e7e2d8"/>` +
    `<path d="M110 578 Q420 556 820 566" stroke="#f5f0e6" stroke-width="6" fill="none" opacity="0.9"/>` +
    `<ellipse cx="104" cy="552" rx="17" ry="21" fill="#fef9c3"/><ellipse cx="104" cy="552" rx="17" ry="21" fill="none" stroke="#d6d3cd" stroke-width="5"/><circle cx="98" cy="545" r="5" fill="#ffffff"/>` +
    `<rect x="818" y="548" width="22" height="14" rx="5" fill="#dc2626"/><rect x="60" y="590" width="52" height="13" rx="6" fill="#d6d3cd"/><rect x="806" y="592" width="56" height="13" rx="6" fill="#d6d3cd"/>` +
    `<path d="M156 616 A72 72 0 0 1 300 616" fill="none" stroke="#713f12" stroke-width="10"/><path d="M616 616 A72 72 0 0 1 760 616" fill="none" stroke="#713f12" stroke-width="10"/>` +
    wheel(228, 612) + wheel(688, 612) +
    `<path d="M452 502 L430 470" stroke="#e7e2d8" stroke-width="6"/><ellipse cx="424" cy="462" rx="15" ry="10" fill="#292019"/>`);
}

export function poolLadder() {
  const rail = (x: number, y: number, s: number) =>
    `<path d="M${x} ${y + 300 * s} L${x} ${y + 60 * s} Q${x} ${y} ${x + 66 * s} ${y} L${x + 150 * s} ${y}" fill="none" stroke="#5b6b72" stroke-width="${17 * s}" stroke-linecap="round"/>` +
    `<path d="M${x - 4 * s} ${y + 300 * s} L${x - 4 * s} ${y + 60 * s} Q${x - 4 * s} ${y - 4 * s} ${x + 62 * s} ${y - 4 * s} L${x + 146 * s} ${y - 4 * s}" fill="none" stroke="#e8f2f4" stroke-width="${7 * s}" stroke-linecap="round"/>` +
    `<path d="M${x + 5 * s} ${y + 300 * s} L${x + 5 * s} ${y + 66 * s}" stroke="#2f3f46" stroke-width="${5 * s}" opacity="0.7"/>`;
  return scene(900, 800, 61, grad("deck2", [[0, "#e9dcc0"], [1, "#b89a6c"]]),
    poolWater(62, 0, 0, 900, 800) + caustics(63, 0, 0, 900, 800, 34, 0.45) +
    dabs(64, 160, 0, 0, 900, 800, ["#5fe0dd", "#075e7d", "#19b5c9", "#083f63"], 14, 76, 0.5) +
    `<path d="M0 800 L0 470 L330 800Z" fill="url(#deck2)"/>` +
    dabs(65, 90, 0, 470, 330, 330, ["#f7edd6", "#c9ae7e", "#a98a5c"], 14, 70, 0.5) +
    speckle(66, 500, 0, 470, 330, 330, ["#8a6f45", "#fff7e0"], 0.45) +
    `<path d="M0 470 L330 800" stroke="#f4ead2" stroke-width="18"/><path d="M0 470 L330 800" stroke="#8a6f45" stroke-width="4" opacity="0.55"/>` +
    shadow(215, 640, 190, 34, 0.3) + shadow(395, 700, 210, 36, 0.3) +
    rail(150, 330, 1.05) + rail(330, 410, 1.15) +
    `<path d="M150 560 L330 640 M150 640 L330 720" stroke="#dbe7ea" stroke-width="15" stroke-linecap="round"/><path d="M150 560 L330 640 M150 640 L330 720" stroke="#7d939c" stroke-width="5" stroke-linecap="round"/>` +
    foam(67, 60, 90, 600, 420, 160, 0.55) + sparkle(68, 90, 300, 0, 600, 700, "#ffffff", 0.8));
}

export function sailboat() {
  const crew = (x: number, y: number, c: string) =>
    `<circle cx="${x}" cy="${y}" r="8" fill="#c98a5e"/><path d="M${x-9} ${y-3} Q${x} ${y-13} ${x+9} ${y-3}Z" fill="#f8fafc"/><path d="M${x - 11} ${y + 26} Q${x} ${y + 6} ${x + 11} ${y + 26} L${x + 7} ${y + 44} L${x - 7} ${y + 44}Z" fill="${c}"/>`;
  return scene(900, 800, 71,
    grad("deep", [[0, "#0a5d84"], [0.5, "#064e73"], [1, "#032f4a"]]) +
    grad("sail", [[0, "#ffffff"], [0.6, "#e8eef2"], [1, "#b9c9d4"]]) +
    grad("hull", [[0, "#ffffff"], [0.55, "#dfe7ec"], [1, "#8fa5b3"]]),
    `<rect width="900" height="800" fill="url(#deep)"/>` +
    dabs(72, 260, 0, 0, 900, 800, ["#0e7ba6", "#04283e", "#1283ad", "#021e33", "#0a5d84"], 16, 96, 0.55) +
    strokes(73, 520, 0, 0, 900, 800, ["#7dd3fc", "#04283e", "#38b6d3", "#e0f7ff"], 52, 0.36, 4) +
    strokes(74, 300, 0, 0, 900, 800, ["#021e33", "#0e7ba6"], 70, 0.4, -3) +
    sparkle(75, 130, 0, 0, 900, 800, "#e0f7ff", 0.55) +
    `<path d="M392 512 L120 800 L210 800 L430 540Z" fill="#e0f7ff" opacity="0.2"/><path d="M470 500 L760 800 L660 800 L440 532Z" fill="#e0f7ff" opacity="0.14"/>` +
    foam(76, 240, 150, 520, 330, 280, 0.85) + foam(77, 150, 330, 500, 220, 200, 0.9) +
    strokes(78, 190, 130, 500, 420, 300, ["#ffffff", "#bae6fd"], 64, 0.65, 14) +
    `<g transform="translate(-150 -120) scale(1.34)">` + shadow(452, 528, 190, 52, 0.35) +
    `<path d="M598 356 Q560 452 486 516 Q420 566 348 574 Q322 576 318 556 Q322 520 392 462 Q492 384 598 356Z" fill="url(#hull)" stroke="#5b7a8c" stroke-width="5"/>` +
    `<path d="M598 356 Q560 452 486 516 Q420 566 348 574 Q330 575 324 564 Q420 520 512 436 Q566 388 598 356Z" fill="#7d97a8" opacity="0.65"/>` +
    `<path d="M580 372 Q540 452 472 508 Q414 552 356 558 Q410 500 492 428 Q544 384 580 372Z" fill="#d9c49a"/>` +
    strokes(79, 40, 360, 400, 210, 150, ["#c9b18c", "#fff7e0"], 60, 0.45, -16) +
    `<path d="M452 452 Q500 414 534 402 L552 424 Q514 462 474 484Z" fill="#f4f7f9"/><path d="M452 452 Q500 414 534 402 L540 412 Q498 444 462 472Z" fill="#334155" opacity="0.85"/>` +
    `<path d="M404 496 Q448 462 478 452 L492 472 Q452 504 420 518Z" fill="#e2e8f0"/><path d="M404 496 Q448 462 478 452 L484 462 Q446 490 414 508Z" fill="#475569"/>` +
    crew(392, 512, "#dc2626") + crew(424, 488, "#f8fafc") + crew(368, 532, "#1d4ed8") +
    `<path d="M508 408 L596 118" stroke="#334155" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M596 118 L600 352 M596 118 L352 556 M596 118 L470 500" stroke="#e2e8f0" stroke-width="2.6" opacity="0.85"/>` +
    `<path d="M592 126 Q520 300 452 452 Q520 430 588 356 Q596 240 592 126Z" fill="url(#sail)"/>` +
    `<path d="M592 126 Q556 280 520 410 Q556 392 588 356 Q596 240 592 126Z" fill="#c3d2dd" opacity="0.7"/>` +
    `<path d="M578 190 Q528 300 486 410 M584 262 Q544 352 512 424 M590 330 Q562 392 540 436" stroke="#94a9ba" stroke-width="3.4" fill="none" opacity="0.8"/>` +
    `<path d="M592 126 Q520 300 452 452" stroke="#f8fafc" stroke-width="5" fill="none"/>` +
    `<path d="M600 140 Q606 260 600 350 Q556 300 536 226 Q566 168 600 140Z" fill="#eef3f6"/>` +
    `<path d="M600 140 Q606 260 600 350 Q578 306 566 240 Q580 180 600 140Z" fill="#aebfcd" opacity="0.75"/>` +
    `<path d="M594 200 Q574 262 580 322" stroke="#94a9ba" stroke-width="3" fill="none" opacity="0.8"/>` +
    `<path d="M596 118 L620 125 L598 134Z" fill="#dc2626"/>` +
    foam(80, 46, 280, 530, 300, 80, 0.75) +
    strokes(81, 90, 280, 480, 380, 150, ["#ffffff", "#7dd3fc"], 56, 0.6, 8) + `</g>`);
}
