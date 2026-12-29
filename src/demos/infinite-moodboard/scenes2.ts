import { dabs, f, foam, foliage, grad, rgrad, rng, scene, sea, shadow, sparkle, speckle, strata, strokes, windows } from "./art";

// Modeled painterly scenes (see scenes.ts).

export function tangerines() {
  const fruit = (x: number, y: number, r: number) =>
    shadow(x + r * 0.25, y + r * 0.85, r * 0.95, r * 0.3, 0.35) +
    `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#fruit)"/>` +
    `<ellipse cx="${f(x - r * 0.38)}" cy="${f(y - r * 0.42)}" rx="${f(r * 0.34)}" ry="${f(r * 0.2)}" fill="#ffedd5" opacity="0.85" transform="rotate(-32 ${f(x - r * 0.38)} ${f(y - r * 0.42)})"/>` +
    speckle(x, 90, x - r, y - r, r * 2, r * 2, ["#c2410c", "#fdba74", "#9a3412"], 0.5) +
    `<circle cx="${x}" cy="${f(y - r * 0.92)}" r="${f(r * 0.1)}" fill="#365314"/>` +
    `<path d="M${x} ${f(y - r * 0.95)} q${f(r * 0.5)} ${f(-r * 0.42)} ${f(r * 0.95)} ${f(-r * 0.3)} q${f(-r * 0.55)} ${f(r * 0.34)} ${f(-r * 0.95)} ${f(r * 0.3)}Z" fill="#15803d"/>` +
    `<path d="M${x} ${f(y - r * 0.95)} q${f(r * 0.5)} ${f(-r * 0.3)} ${f(r * 0.92)} ${f(-r * 0.3)}" stroke="#bbf7d0" stroke-width="3" fill="none" opacity="0.8"/>`;
  return scene(900, 800, 91,
    rgrad("fruit", [[0, "#fdba74"], [0.45, "#f97316"], [0.85, "#ea580c"], [1, "#9a3412"]], 0.34, 0.3) +
    grad("table", [[0, "#2563eb"], [0.6, "#1d4ed8"], [1, "#172554"]]) +
    grad("wall3", [[0, "#f5ead2"], [1, "#d8c6a2"]]),
    `<rect width="900" height="430" fill="url(#wall3)"/>` +
    dabs(92, 130, 0, 0, 900, 430, ["#fff7e0", "#d8c6a2", "#b99c6e"], 16, 90, 0.5) +
    foliage(93, 560, -30, 380, 260, ["#365314", "#4d7c0f", "#1a2e05"], 380) +
    `<rect y="420" width="900" height="380" fill="url(#table)"/>` +
    dabs(94, 180, 0, 420, 900, 380, ["#3b82f6", "#172554", "#60a5fa", "#1e3a8a"], 16, 90, 0.55) +
    strokes(95, 130, 0, 420, 900, 380, ["#93c5fd", "#172554"], 90, 0.4, 3) +
    shadow(450, 668, 330, 52, 0.45) +
    fruit(330, 470, 96) + fruit(470, 438, 104) + fruit(606, 478, 92) + fruit(404, 540, 98) + fruit(540, 544, 96) +
    `<path d="M168 566 Q450 700 732 566 Q700 676 450 692 Q200 676 168 566Z" fill="#93c5fd" opacity="0.5"/>` +
    `<path d="M168 566 Q450 700 732 566" fill="none" stroke="#dbeafe" stroke-width="10" opacity="0.9"/>` +
    `<path d="M210 600 Q450 700 690 600" fill="none" stroke="#eff6ff" stroke-width="5" opacity="0.6"/>` +
    dabs(96, 50, 200, 560, 500, 120, ["#eff6ff", "#60a5fa"], 10, 44, 0.5) +
    fruit(716, 656, 74) + fruit(168, 680, 66) +
    sparkle(97, 50, 120, 380, 660, 340, "#ffffff", 0.7));
}

export function tram() {
  const facade = (x: number, y: number, w: number, h: number, c: string, seed: number, cols: number) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>` +
    dabs(seed, 60, x, y, w, h, ["#fff7e0", "#b99c6e", "#8a6f45"], 12, 56, 0.4) +
    windows(seed + 1, x + 8, y + 26, w - 16, h - 90, cols, 4, "#1e3a4c") +
    Array.from({ length: 4 }, (_, j) => `<rect x="${x}" y="${f(y + 20 + j * ((h - 80) / 4))}" width="${w}" height="7" fill="#8a6f45" opacity="0.55"/>`).join("") +
    `<rect x="${x - 4}" y="${y - 12}" width="${w + 8}" height="16" fill="#9a3412"/>`;
  const cobbles = (() => {
    const r = rng(103); let out = "";
    for (let row = 0; row < 8; row++) for (let i = 0; i < 16; i++) {
      const cx = 90 + i * 42 + (row % 2) * 20 + (r() - 0.5) * 9, cy = 612 + row * 24 + (r() - 0.5) * 5;
      out += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(17 + r() * 6)}" ry="${f(9 + r() * 3)}" fill="${["#8d7d68", "#a08b6d", "#6e5c46", "#b39b78"][(r() * 4) | 0]}" opacity="0.92"/>`;
    }
    return out;
  })();
  return scene(800, 800, 101,
    grad("sky2", [[0, "#7dd3fc"], [0.7, "#bae6fd"], [1, "#e0f2fe"]]) +
    grad("tramBody", [[0, "#fbbf24"], [0.6, "#f59e0b"], [1, "#b45309"]]),
    `<rect width="800" height="800" fill="url(#sky2)"/>` +
    dabs(102, 70, 0, 0, 800, 300, ["#ffffff", "#38bdf8"], 18, 90, 0.4) +
    `<rect x="330" y="300" width="140" height="120" fill="#0ea5c6"/>` +
    strokes(104, 60, 330, 300, 140, 120, ["#e0f7ff", "#0369a1"], 40, 0.6) +
    facade(318, 250, 64, 330, "#e8dcc0", 105, 2) + facade(424, 262, 58, 318, "#dcc9a4", 107, 2) +
    facade(196, 168, 132, 470, "#efe0c2", 109, 3) + facade(482, 182, 122, 456, "#e2cfa8", 111, 3) +
    facade(-16, 66, 226, 620, "#f2e3c4", 113, 4) + facade(596, 84, 220, 602, "#e9d8b4", 115, 4) +
    `<rect x="596" y="84" width="26" height="602" fill="#8a6f45" opacity="0.4"/><rect x="184" y="66" width="26" height="620" fill="#8a6f45" opacity="0.35"/>` +
    foliage(117, -20, 40, 300, 280, ["#be185d", "#ec4899", "#831843", "#f9a8d4"], 700) +
    foliage(118, 560, 30, 270, 200, ["#365314", "#4d7c0f", "#65a30d"], 380) +
    `<path d="M60 800 L330 560 L470 560 L760 800Z" fill="#77664f"/>${cobbles}` +
    speckle(119, 500, 60, 560, 700, 240, ["#4a3b28", "#c9b18c"], 0.45) +
    `<path d="M330 800 L386 560 M470 800 L420 560" stroke="#3f3a33" stroke-width="9"/><path d="M330 800 L386 560 M470 800 L420 560" stroke="#d6d3cd" stroke-width="3"/>` +
    shadow(402, 668, 150, 30, 0.45) +
    // tram front, modeled
    `<path d="M300 640 L300 430 Q300 386 348 378 L456 378 Q504 386 504 430 L504 640 Q504 662 480 662 L324 662 Q300 662 300 640Z" fill="url(#tramBody)"/>` +
    `<path d="M300 640 L300 430 Q300 386 348 378 L386 378 L386 662 L324 662 Q300 662 300 640Z" fill="#fde68a" opacity="0.5"/>` +
    `<path d="M462 378 L456 378 Q504 386 504 430 L504 640 Q504 662 480 662 L462 662Z" fill="#92400e" opacity="0.45"/>` +
    `<rect x="322" y="404" width="72" height="104" rx="10" fill="#164e63"/><rect x="410" y="404" width="72" height="104" rx="10" fill="#164e63"/>` +
    `<path d="M330 500 L386 412 M418 500 L474 412" stroke="#bae6fd" stroke-width="13" opacity="0.75"/>` +
    `<rect x="322" y="404" width="160" height="104" rx="10" fill="none" stroke="#78350f" stroke-width="7"/>` +
    `<rect x="346" y="384" width="112" height="17" rx="6" fill="#292019"/><rect x="356" y="389" width="92" height="7" rx="3" fill="#fde68a"/>` +
    `<path d="M300 540 L504 540" stroke="#78350f" stroke-width="8"/><path d="M300 606 L504 606" stroke="#78350f" stroke-width="6" opacity="0.7"/>` +
    `<circle cx="402" cy="574" r="24" fill="#fef9c3"/><circle cx="402" cy="574" r="24" fill="none" stroke="#78350f" stroke-width="6"/><circle cx="394" cy="566" r="7" fill="#ffffff"/>` +
    `<circle cx="336" cy="574" r="11" fill="#dc2626"/><circle cx="468" cy="574" r="11" fill="#dc2626"/>` +
    strokes(120, 40, 306, 386, 192, 268, ["#fde68a", "#b45309"], 50, 0.4, 3) +
    `<path d="M402 378 L402 318 M402 318 L352 268 M402 318 L452 268 M352 268 L452 268" stroke="#292019" stroke-width="6" fill="none"/>` +
    `<path d="M0 150 L352 268 M800 130 L452 268 M120 0 L380 268 M680 0 L424 268" stroke="#334155" stroke-width="3.4" opacity="0.8"/>` +
    sparkle(121, 36, 280, 360, 240, 300, "#ffffff", 0.65));
}

export function wave() {
  return scene(800, 800, 131,
    grad("sky3", [[0, "#bae6fd"], [0.55, "#e0f2fe"], [1, "#fef9c3"]]) +
    grad("face", [[0, "#5eead4"], [0.4, "#14b8a6"], [0.75, "#0f766e"], [1, "#134e4a"]]) +
    rgrad("sun3", [[0, "#ffffff"], [0.4, "#fef9c3"], [1, "#fde68a"]], 0.62, 0.18),
    `<rect width="800" height="800" fill="url(#sky3)"/>` +
    `<circle cx="500" cy="140" r="190" fill="url(#sun3)" opacity="0.85" filter="url(#soft)"/><circle cx="500" cy="140" r="62" fill="#ffffff"/>` +
    dabs(132, 70, 0, 0, 800, 320, ["#ffffff", "#7dd3fc"], 18, 90, 0.4) +
    // curling barrel: outer face, inner tube shading, lip
    `<path d="M-20 800 L-20 520 Q60 300 300 196 Q540 96 700 210 Q800 282 760 420 Q724 540 580 560 Q470 574 420 486 Q382 416 446 356 Q510 298 596 330 Q660 356 640 430 Q624 492 540 486 Q476 480 478 420" fill="none" stroke="url(#face)" stroke-width="150" stroke-linecap="round"/>` +
    `<path d="M-20 800 L-20 520 Q60 300 300 196 Q540 96 700 210" fill="none" stroke="#99f6e4" stroke-width="52" opacity="0.65" stroke-linecap="round"/>` +
    `<path d="M60 700 Q140 430 360 300 Q560 196 690 290" fill="none" stroke="#042f2e" stroke-width="40" opacity="0.4" stroke-linecap="round"/>` +
    `<path d="M120 640 Q200 420 420 320 Q600 240 680 340" fill="none" stroke="#042f2e" stroke-width="64" opacity="0.34" stroke-linecap="round"/>` +
    `<path d="M40 560 Q140 340 380 232 Q580 146 700 238" fill="none" stroke="#ccfbf1" stroke-width="26" opacity="0.55" stroke-linecap="round"/>` +
    strokes(133, 240, 0, 160, 800, 500, ["#99f6e4", "#134e4a", "#5eead4", "#042f2e"], 76, 0.42, -12) +
    strokes(134, 160, 0, 300, 800, 420, ["#ccfbf1", "#0f766e"], 60, 0.5, 8) +
    // lip spray + foam crest
    foam(135, 260, 180, 90, 600, 240, 0.95) + foam(136, 160, 420, 300, 360, 260, 0.9) +
    speckle(137, 700, 160, 60, 640, 380, ["#ffffff", "#ccfbf1"], 0.85) +
    `<rect y="640" width="800" height="160" fill="#0f766e"/>` +
    dabs(138, 130, 0, 640, 800, 160, ["#14b8a6", "#042f2e", "#5eead4"], 14, 76, 0.55) +
    foam(139, 200, 0, 600, 800, 200, 0.9) +
    strokes(140, 180, 0, 640, 800, 160, ["#ffffff", "#99f6e4", "#042f2e"], 66, 0.55) +
    sparkle(141, 90, 300, 40, 500, 500, "#ffffff", 0.9));
}

export function walnut() {
  const shelf = (x: number, y: number, w: number) =>
    `<rect x="${x}" y="${y}" width="${w}" height="12" fill="#3a2413"/>` +
    Array.from({ length: 9 }, (_, i) => `<rect x="${x + 12 + i * ((w - 30) / 9)}" y="${y - 44 - (i % 3) * 9}" width="${13 + (i % 4) * 3}" height="${44 + (i % 3) * 9}" fill="${["#7f1d1d", "#164e63", "#365314", "#92400e", "#e8dcc0", "#334155"][i % 6]}"/>`).join("");
  return scene(900, 800, 151,
    grad("wood", [[0, "#6b4423"], [0.6, "#4a2c14"], [1, "#2c1808"]]) +
    grad("sky4", [[0, "#38bdf8"], [0.65, "#bae6fd"], [1, "#fef9c3"]]) +
    grad("floor", [[0, "#8a5a30"], [1, "#4a2c14"]]) +
    grad("leather", [[0, "#9a6538"], [0.6, "#6b4423"], [1, "#3a2413"]]),
    `<rect width="900" height="800" fill="url(#wood)"/>` +
    strokes(152, 120, 0, 0, 460, 800, ["#8a5a30", "#2c1808", "#a9713d"], 110, 0.4, 20) +
    dabs(153, 90, 0, 0, 460, 800, ["#6b4423", "#33200e"], 16, 80, 0.5) +
    // window to coast
    `<rect x="470" y="60" width="400" height="520" fill="url(#sky4)"/>` +
    `<ellipse cx="760" cy="150" rx="130" ry="70" fill="#fef9c3" opacity="0.45" filter="url(#soft)"/>` +
    `<path d="M470 400 Q600 340 720 386 Q810 416 870 396 L870 580 L470 580Z" fill="#0e7ba6"/>` +
    strokes(154, 130, 470, 386, 400, 194, ["#e0f7ff", "#075985", "#38b6d3"], 54, 0.55) +
    foam(155, 80, 470, 470, 400, 110, 0.8) +
    `<path d="M470 452 Q580 408 690 438 L690 580 L470 580Z" fill="#d8c6a2"/>` +
    dabs(156, 60, 470, 430, 230, 150, ["#efe3c8", "#b99c6e"], 12, 56, 0.55) +
    `<path d="M470 400 Q540 352 620 372 L620 440 Q540 430 470 452Z" fill="#e9d8b4"/>` +
    windows(157, 486, 372, 120, 60, 5, 2, "#7c4a2d") +
    `<rect x="470" y="60" width="400" height="520" fill="none" stroke="#1c0f05" stroke-width="16"/><path d="M670 60 L670 580" stroke="#1c0f05" stroke-width="12"/>` +
    `<path d="M470 60 L760 580 L870 580 L620 60Z" fill="#fef9c3" opacity="0.14"/>` +
    // shelving wall
    shelf(52, 210, 330) + shelf(52, 330, 330) + shelf(52, 450, 330) +
    `<rect x="52" y="96" width="330" height="12" fill="#3a2413"/><circle cx="140" cy="66" r="30" fill="#164e63"/><ellipse cx="130" cy="54" rx="12" ry="8" fill="#7dd3fc" opacity="0.8"/><rect x="240" y="40" width="70" height="56" fill="#e8dcc0"/><rect x="252" y="52" width="46" height="32" fill="#0e7ba6"/>` +
    // floor + rug + light pool
    `<path d="M0 580 L900 580 L900 800 L0 800Z" fill="url(#floor)"/>` +
    strokes(158, 110, 0, 580, 900, 220, ["#a9713d", "#2c1808"], 130, 0.4, 4) +
    `<ellipse cx="470" cy="716" rx="360" ry="66" fill="#7f1d1d" opacity="0.75"/><ellipse cx="470" cy="716" rx="320" ry="54" fill="none" stroke="#e8dcc0" stroke-width="5" opacity="0.6"/>` +
    `<path d="M520 580 L870 580 L900 800 L640 800Z" fill="#fef9c3" opacity="0.2"/>` +
    // leather lounge chair + ottoman, modeled
    shadow(330, 712, 190, 36, 0.45) + shadow(560, 726, 120, 28, 0.4) +
    `<path d="M196 640 L176 470 Q172 420 226 406 L330 392 Q384 390 392 442 L404 620 Q406 656 366 662 L238 666 Q202 666 196 640Z" fill="url(#leather)"/>` +
    `<path d="M196 640 L176 470 Q172 420 226 406 L268 400 L282 666 L238 666 Q202 666 196 640Z" fill="#8a5a30" opacity="0.65"/>` +
    `<path d="M214 500 Q300 478 386 492 M220 566 Q302 546 392 558" stroke="#2c1808" stroke-width="6" fill="none" opacity="0.7"/>` +
    `<path d="M238 612 Q330 586 452 600 L466 652 Q350 682 252 662Z" fill="#6b4423"/>` +
    `<path d="M238 612 Q330 586 452 600 L458 626 Q340 606 246 634Z" fill="#a9713d" opacity="0.8"/>` +
    `<path d="M214 662 L196 716 M420 656 L446 712" stroke="#1c0f05" stroke-width="13" stroke-linecap="round"/>` +
    strokes(159, 50, 190, 400, 230, 260, ["#a9713d", "#2c1808", "#e8c9a0"], 56, 0.45, 10) +
    `<path d="M492 668 Q566 642 648 656 L656 700 Q566 726 500 706Z" fill="url(#leather)"/><path d="M492 668 Q566 642 648 656 L652 678 Q566 660 498 686Z" fill="#a9713d" opacity="0.8"/>` +
    `<path d="M520 706 L508 740 M632 700 L646 736" stroke="#1c0f05" stroke-width="11" stroke-linecap="round"/>` +
    // arc lamp + side table
    `<path d="M120 716 L120 430 Q120 330 250 318" fill="none" stroke="#1c0f05" stroke-width="10"/>` +
    `<path d="M214 318 L292 318 L272 372 L234 372Z" fill="#292019"/><ellipse cx="253" cy="376" rx="34" ry="10" fill="#fde68a" opacity="0.9"/>` +
    `<ellipse cx="730" cy="700" rx="86" ry="20" fill="#3a2413"/><path d="M730 700 L730 756" stroke="#1c0f05" stroke-width="12"/><rect x="692" y="664" width="76" height="14" fill="#7f1d1d"/><rect x="700" y="650" width="60" height="14" fill="#164e63"/>`);
}

export function pinkStairs() {
  const block = (x: number, y: number, w: number, h: number, seed: number) =>
    `<path d="M${x} ${y} L${x + w} ${y - h * 0.32} L${x + w} ${y + h * 0.68} L${x} ${y + h}Z" fill="url(#pink)"/>` +
    `<path d="M${x} ${y} L${x + w} ${y - h * 0.32} L${x + w * 0.82} ${y - h * 0.62} L${x - w * 0.18} ${y - h * 0.3}Z" fill="#fda4af"/>` +
    `<path d="M${x + w} ${y - h * 0.32} L${x + w * 0.82} ${y - h * 0.62} L${x + w * 0.82} ${y + h * 0.38} L${x + w} ${y + h * 0.68}Z" fill="#be123c" opacity="0.42"/>` +
    `<path d="M${x} ${y + h} L${x + w} ${y + h * 0.68} L${x + w} ${y + h * 0.86} L${x} ${y + h * 1.18}Z" fill="#9f1239" opacity="0.38"/>` +
    dabs(seed, 46, x, y - h * 0.3, w, h * 1.2, ["#fda4af", "#be123c", "#fecdd3", "#e11d48"], 12, 54, 0.45) +
    speckle(seed + 1, 220, x, y - h * 0.3, w, h * 1.2, ["#881337", "#fecdd3"], 0.4);
  return scene(900, 800, 161,
    grad("sky5", [[0, "#0284c7"], [0.6, "#38bdf8"], [1, "#bae6fd"]]) +
    grad("pink", [[0, "#fda4af"], [0.55, "#fb7185"], [1, "#e11d48"]]),
    `<rect width="900" height="800" fill="url(#sky5)"/>` +
    dabs(162, 90, 0, 0, 900, 800, ["#7dd3fc", "#0369a1", "#e0f2fe"], 18, 96, 0.4) +
    block(90, 560, 560, 190, 163) + block(250, 380, 560, 180, 165) + block(90, 210, 520, 170, 167) +
    block(430, 60, 470, 160, 169) +
    `<path d="M90 210 L610 156 L610 210 L90 264Z" fill="#881337" opacity="0.35"/>` +
    Array.from({length:9},(_,i)=>`<path d="M${150+i*62} ${612-i*8} l62 -8 l0 22 l-62 8Z" fill="#881337" opacity="0.28"/>`).join("") +
    strokes(171, 80, 60, 40, 800, 720, ["#fecdd3", "#881337"], 80, 0.35, -6) +
    sparkle(172, 40, 0, 0, 900, 400, "#ffffff", 0.6));
}

export function cliffs() {
  const rock = (pts: string, seed: number, x: number, y: number, w: number, h: number) =>
    `<path d="${pts}" fill="url(#rock)"/>` +
    strata(seed, x, y, w, h, ["#b45309", "#f59e0b", "#92400e", "#fde68a", "#78350f"], 11, 0.42) +
    dabs(seed + 1, 110, x, y, w, h, ["#fbbf24", "#92400e", "#fef3c7", "#451a03"], 12, 64, 0.5) +
    speckle(seed + 2, 650, x, y, w, h, ["#451a03", "#fef3c7", "#b45309"], 0.5) +
    strokes(seed + 3, 90, x, y, w, h, ["#78350f", "#fde68a"], 64, 0.45, 12);
  return scene(800, 800, 181,
    grad("sky6", [[0, "#7dd3fc"], [1, "#e0f2fe"]]) +
    grad("rock", [[0, "#f59e0b"], [0.5, "#d97706"], [1, "#92400e"]]),
    `<rect width="800" height="300" fill="url(#sky6)"/>` +
    dabs(182, 60, 0, 0, 800, 300, ["#ffffff", "#38bdf8"], 16, 84, 0.4) +
    sea(183, 0, 280, 800, 520, "#075985", "#0ea5c6") +
    strokes(184, 260, 0, 280, 800, 520, ["#7dd3fc", "#04283e", "#e0f7ff"], 54, 0.4, 3) +
    rock("M-20 800 L-20 300 Q120 240 240 300 Q360 362 380 500 Q392 640 300 800Z", 185, 0, 260, 400, 540) +
    `<path d="M-20 300 Q120 240 240 300 Q300 332 340 400 Q220 340 110 356 Q30 368 -20 420Z" fill="#fde68a" opacity="0.7"/>` +
    `<path d="M120 800 Q110 640 190 560 Q262 492 330 560 Q380 640 340 800Z" fill="#064e73"/>` +
    foam(189, 80, 90, 540, 300, 260, 0.7) +
    rock("M520 640 Q540 480 620 452 Q700 480 712 640 Q660 690 580 686 Q530 678 520 640Z", 190, 520, 450, 200, 240) +
    rock("M700 560 Q716 470 758 458 Q796 478 800 560 Q752 592 700 560Z", 194, 700, 455, 100, 140) +
    foliage(198, 0, 220, 380, 130, ["#365314", "#4d7c0f", "#65a30d"], 520) +
    foam(199, 110, 260, 520, 540, 280, 0.65) +
    sparkle(200, 80, 340, 280, 460, 520, "#ffffff", 0.75) +
    `<path d="M560 190 q22 -16 44 0 q22 -16 44 0" stroke="#334155" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M640 140 q16 -12 32 0 q16 -12 32 0" stroke="#334155" stroke-width="4" fill="none" stroke-linecap="round"/>`);
}
