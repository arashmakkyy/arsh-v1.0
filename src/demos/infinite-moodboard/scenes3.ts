import { dabs, f, foam, foliage, grad, rgrad, scene, shadow, sparkle, speckle, strokes } from "./art";

// Modeled painterly scenes (see scenes.ts).

export function cobaltChair() {
  const frond = (x: number, y: number, rot: number, len: number, op: number) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${op}">` +
    `<path d="M0 0 Q${f(len * 0.5)} ${f(-len * 0.22)} ${len} ${f(len * 0.12)}" stroke="#431407" stroke-width="9" fill="none"/>` +
    Array.from({ length: 15 }, (_, i) => `<path d="M${f(len * (0.12 + i * 0.06))} ${f(-len * 0.05 + i * len * 0.008)} q${f(len * 0.05)} ${f(len * 0.16)} ${f(len * 0.02)} ${f(len * 0.3)}" stroke="#431407" stroke-width="5" fill="none"/>`).join("") + `</g>`;
  return scene(800, 800, 201,
    grad("wall4", [[0, "#fb923c"], [0.6, "#f97316"], [1, "#c2410c"]]) +
    grad("chair", [[0, "#3b82f6"], [0.55, "#1d4ed8"], [1, "#172554"]]) +
    grad("floor2", [[0, "#d8c6a2"], [1, "#a98a5c"]]),
    `<rect width="800" height="620" fill="url(#wall4)"/>` +
    dabs(202, 200, 0, 0, 800, 620, ["#fdba74", "#c2410c", "#fb923c", "#9a3412"], 16, 96, 0.5) +
    speckle(203, 800, 0, 0, 800, 620, ["#9a3412", "#ffedd5"], 0.4) +
    frond(60, 60, 24, 560, 0.34) + frond(760, 30, 148, 520, 0.3) + frond(120, 240, 8, 480, 0.22) +
    `<rect y="612" width="800" height="188" fill="url(#floor2)"/>` +
    dabs(204, 90, 0, 612, 800, 188, ["#efe3c8", "#a98a5c"], 14, 76, 0.5) +
    speckle(205, 500, 0, 612, 800, 188, ["#8a6f45", "#fff7e0"], 0.45) +
    shadow(410, 690, 230, 40, 0.42) +
    // cobalt lounge chair, modeled: back, seat, arms, legs
    `<path d="M286 560 L262 330 Q258 282 312 272 L492 258 Q544 256 550 308 L562 540 Q564 586 514 592 L338 600 Q292 600 286 560Z" fill="url(#chair)"/>` +
    `<path d="M286 560 L262 330 Q258 282 312 272 L368 266 L384 598 L338 600 Q292 600 286 560Z" fill="#60a5fa" opacity="0.55"/>` +
    `<path d="M500 260 L492 258 Q544 256 550 308 L562 540 Q564 586 514 592 L500 592Z" fill="#172554" opacity="0.6"/>` +
    `<path d="M282 400 Q410 376 556 392 M288 486 Q414 464 560 478" stroke="#172554" stroke-width="7" fill="none" opacity="0.65"/>` +
    `<path d="M250 520 Q400 486 580 506 L596 584 Q420 626 268 600Z" fill="#2563eb"/>` +
    `<path d="M250 520 Q400 486 580 506 L588 544 Q410 516 258 556Z" fill="#93c5fd" opacity="0.7"/>` +
    `<path d="M232 470 Q252 440 292 448 L306 560 Q262 576 238 548Z" fill="#1e40af"/><path d="M540 448 Q582 442 596 478 L590 566 Q552 574 536 544Z" fill="#1e40af"/>` +
    strokes(206, 60, 262, 266, 300, 330, ["#93c5fd", "#172554", "#dbeafe"], 60, 0.45, 8) +
    `<path d="M300 600 L282 690 M540 592 L566 686" stroke="#292019" stroke-width="14" stroke-linecap="round"/>` +
    `<rect x="610" y="520" width="96" height="16" rx="6" fill="#3a2413"/><path d="M658 536 L658 640" stroke="#1c0f05" stroke-width="12"/><circle cx="658" cy="492" r="30" fill="#164e63"/><ellipse cx="646" cy="478" rx="12" ry="8" fill="#7dd3fc" opacity="0.85"/>` +
    sparkle(207, 36, 200, 220, 420, 400, "#ffffff", 0.55));
}

export function balcony() {
  return scene(800, 800, 211,
    grad("sky7", [[0, "#0369a1"], [0.6, "#0284c7"], [1, "#38bdf8"]]) +
    grad("plaster", [[0, "#ffffff"], [0.6, "#f1ead9"], [1, "#c9b18c"]]),
    `<rect width="800" height="800" fill="url(#sky7)"/>` +
    dabs(212, 110, 0, 0, 800, 800, ["#7dd3fc", "#075985", "#e0f2fe"], 18, 96, 0.45) +
    strokes(213, 70, 0, 0, 800, 500, ["#bae6fd", "#0369a1"], 110, 0.35) +
    // curved white building mass
    `<path d="M-20 800 L-20 240 Q180 120 420 170 Q640 216 660 430 L660 800Z" fill="url(#plaster)"/>` +
    `<path d="M-20 800 L-20 240 Q180 120 420 170 Q520 190 590 262 Q380 220 190 280 Q40 330 -20 470Z" fill="#ffffff" opacity="0.85"/>` +
    `<path d="M520 200 Q640 260 660 430 L660 800 L560 800 Q600 480 520 200Z" fill="#b8a888" opacity="0.55"/>` +
    dabs(214, 130, 0, 140, 660, 660, ["#ffffff", "#d8c6a2", "#a98a5c"], 14, 80, 0.45) +
    speckle(215, 600, 0, 140, 660, 660, ["#a98a5c", "#ffffff"], 0.4) +
    // window with shutters
    `<rect x="120" y="300" width="190" height="270" rx="8" fill="#164e63"/><rect x="120" y="300" width="190" height="270" rx="8" fill="none" stroke="#8a6f45" stroke-width="12"/>` +
    `<path d="M140 540 L290 330" stroke="#bae6fd" stroke-width="26" opacity="0.65"/><path d="M215 300 L215 570" stroke="#8a6f45" stroke-width="9"/>` +
    `<rect x="52" y="300" width="56" height="270" fill="#0f766e"/>` + strokes(216, 26, 56, 306, 48, 258, ["#134e4a", "#5eead4"], 40, 0.5, 2) +
    // balcony slab + rail
    shadow(430, 660, 300, 44, 0.35) +
    `<path d="M180 620 Q430 560 680 620 L680 668 Q430 726 180 668Z" fill="#f7f1e2"/>` +
    `<path d="M180 668 Q430 726 680 668 L680 700 Q430 762 180 700Z" fill="#a98a5c"/>` +
    Array.from({ length: 17 }, (_, i) => `<path d="M${205 + i * 28} ${f(612 - Math.sin((i / 16) * Math.PI) * 26)} L${205 + i * 28} ${f(668 - Math.sin((i / 16) * Math.PI) * 22)}" stroke="#334155" stroke-width="6"/>`).join("") +
    `<path d="M180 620 Q430 552 680 620" fill="none" stroke="#1e293b" stroke-width="11"/>` +
    // red towel draped over rail, modeled folds
    `<path d="M470 586 Q540 568 606 590 L596 742 Q560 716 532 748 Q500 714 478 744Z" fill="#dc2626"/>` +
    `<path d="M470 586 Q540 568 606 590 L602 640 Q536 616 474 636Z" fill="#f87171"/>` +
    `<path d="M506 592 L500 730 M544 584 L542 736 M578 592 L584 724" stroke="#7f1d1d" stroke-width="7" opacity="0.7"/>` +
    `<path d="M486 600 L484 716 M562 588 L566 720" stroke="#fecaca" stroke-width="5" opacity="0.8"/>` +
    strokes(217, 34, 474, 580, 128, 160, ["#fecaca", "#7f1d1d"], 44, 0.5, 10) +
    foliage(218, 600, 640, 220, 180, ["#be185d", "#ec4899", "#365314"], 420) +
    sparkle(219, 40, 420, 0, 380, 420, "#ffffff", 0.65));
}

export function tents() {
  const tent = (x: number, y: number, w: number, h: number, seed: number) =>
    shadow(x + w * 0.55, y + h + 12, w * 0.62, h * 0.1, 0.32) +
    `<path d="M${x} ${y + h} L${x + w * 0.16} ${y} L${x + w * 0.84} ${y} L${x + w} ${y + h}Z" fill="#f7f1e2"/>` +
    Array.from({ length: 7 }, (_, i) => `<path d="M${f(x + w * (0.06 + i * 0.13))} ${y + h} L${f(x + w * (0.2 + i * 0.1))} ${y} L${f(x + w * (0.26 + i * 0.1))} ${y} L${f(x + w * (0.13 + i * 0.13))} ${y + h}Z" fill="${i % 2 ? "#b91c1c" : "#dc2626"}" opacity="0.92"/>`).join("") +
    `<path d="M${x} ${y + h} L${x + w * 0.16} ${y} L${x + w * 0.4} ${y} L${x + w * 0.34} ${y + h}Z" fill="#ffffff" opacity="0.5"/>` +
    `<path d="M${x + w * 0.72} ${y} L${x + w * 0.84} ${y} L${x + w} ${y + h} L${x + w * 0.8} ${y + h}Z" fill="#7f1d1d" opacity="0.45"/>` +
    `<path d="M${x + w * 0.16} ${y} L${x + w * 0.84} ${y}" stroke="#7f1d1d" stroke-width="${Math.max(3, w * 0.03)}"/>` +
    strokes(seed, 26, x, y, w, h, ["#ffffff", "#7f1d1d"], 44, 0.4, 8);
  return scene(900, 800, 221,
    grad("sky8", [[0, "#0284c7"], [0.7, "#38bdf8"], [1, "#bae6fd"]]) +
    grad("sand", [[0, "#f2e3c0"], [1, "#c9a86e"]]),
    `<rect width="900" height="380" fill="url(#sky8)"/>` +
    dabs(222, 80, 0, 0, 900, 380, ["#7dd3fc", "#0369a1", "#ffffff"], 18, 92, 0.4) +
    `<rect x="560" y="330" width="340" height="80" fill="#0e7ba6"/>` +
    strokes(223, 70, 560, 330, 340, 80, ["#e0f7ff", "#075985"], 48, 0.6) +
    foam(224, 50, 560, 380, 340, 40, 0.85) +
    `<path d="M0 800 L0 400 L900 380 L900 800Z" fill="url(#sand)"/>` +
    dabs(225, 200, 0, 380, 900, 420, ["#f7edd6", "#c9a86e", "#a98a5c", "#fff7e0"], 16, 88, 0.5) +
    speckle(226, 1100, 0, 380, 900, 420, ["#a98a5c", "#fff7e0", "#8a6f45"], 0.5) +
    strokes(227, 120, 0, 420, 900, 380, ["#e8d5ae", "#a98a5c"], 80, 0.35, 4) +
    tent(596, 356, 92, 118, 228) + tent(520, 366, 116, 146, 229) + tent(424, 378, 146, 182, 230) +
    tent(300, 392, 186, 232, 231) + tent(132, 410, 238, 298, 232) + tent(-70, 436, 300, 372, 233) +
    sparkle(234, 40, 520, 300, 380, 140, "#ffffff", 0.7));
}

export function carafe() {
  const vase = (x: number, y: number, s: number, seed: number) =>
    shadow(x + 30 * s, y + 330 * s, 120 * s, 26 * s, 0.4) +
    `<path d="M${x - 34 * s} ${y} L${x + 34 * s} ${y} Q${x + 40 * s} ${y + 90 * s} ${x + 92 * s} ${y + 168 * s} Q${x + 132 * s} ${y + 262 * s} ${x + 84 * s} ${y + 316 * s} Q${x} ${y + 348 * s} ${x - 84 * s} ${y + 316 * s} Q${x - 132 * s} ${y + 262 * s} ${x - 92 * s} ${y + 168 * s} Q${x - 40 * s} ${y + 90 * s} ${x - 34 * s} ${y}Z" fill="url(#glass)"/>` +
    `<path d="M${x - 58 * s} ${y + 120 * s} Q${x - 96 * s} ${y + 230 * s} ${x - 62 * s} ${y + 306 * s}" stroke="#dbeafe" stroke-width="${15 * s}" fill="none" opacity="0.85" stroke-linecap="round"/>` +
    `<path d="M${x + 66 * s} ${y + 150 * s} Q${x + 96 * s} ${y + 240 * s} ${x + 58 * s} ${y + 304 * s}" stroke="#172554" stroke-width="${13 * s}" fill="none" opacity="0.75" stroke-linecap="round"/>` +
    `<ellipse cx="${f(x - 30 * s)}" cy="${f(y + 196 * s)}" rx="${f(26 * s)}" ry="${f(58 * s)}" fill="#93c5fd" opacity="0.65" transform="rotate(-14 ${f(x - 30 * s)} ${f(y + 196 * s)})"/>` +
    `<ellipse cx="${x}" cy="${y}" rx="${f(38 * s)}" ry="${f(11 * s)}" fill="#172554"/><ellipse cx="${x}" cy="${f(y - 3 * s)}" rx="${f(38 * s)}" ry="${f(10 * s)}" fill="none" stroke="#93c5fd" stroke-width="${5 * s}"/>` +
    dabs(seed, 40, x - 110 * s, y + 60 * s, 220 * s, 270 * s, ["#60a5fa", "#172554", "#dbeafe"], 10, 44, 0.5);
  return scene(900, 800, 241,
    grad("wall5", [[0, "#f2e7cd"], [1, "#c9b18c"]]) +
    rgrad("glass", [[0, "#60a5fa"], [0.42, "#1d4ed8"], [0.8, "#1e3a8a"], [1, "#172554"]], 0.34, 0.3),
    `<rect width="900" height="800" fill="url(#wall5)"/>` +
    dabs(242, 170, 0, 0, 900, 800, ["#fff7e0", "#d8c6a2", "#a98a5c"], 16, 92, 0.5) +
    speckle(243, 700, 0, 0, 900, 800, ["#a98a5c", "#fff7e0"], 0.4) +
    `<rect x="0" y="0" width="210" height="800" fill="#164e63"/><rect x="24" y="40" width="150" height="300" fill="#7dd3fc"/><rect x="24" y="380" width="150" height="300" fill="#38bdf8"/>` +
    `<path d="M40 320 L160 60 M40 660 L160 400" stroke="#e0f2fe" stroke-width="22" opacity="0.7"/>` +
    `<rect x="0" y="0" width="210" height="800" fill="none" stroke="#5b3a1e" stroke-width="18"/><path d="M0 360 L210 360" stroke="#5b3a1e" stroke-width="14"/>` +
    `<path d="M210 0 L640 800 L900 800 L520 0Z" fill="#fef9c3" opacity="0.2"/>` +
    // caustic shadow cast on wall
    `<path d="M620 300 Q740 340 760 500 Q770 640 660 690 Q580 640 590 480 Q596 360 620 300Z" fill="#2563eb" opacity="0.4"/>` +
    dabs(244, 90, 580, 290, 220, 420, ["#60a5fa", "#1d4ed8", "#dbeafe"], 12, 56, 0.55) +
    strokes(245, 80, 580, 290, 220, 420, ["#dbeafe", "#1e3a8a"], 54, 0.6, 10) +
    `<rect y="676" width="900" height="124" fill="#8a6f45"/>` +
    dabs(246, 70, 0, 676, 900, 124, ["#c9b18c", "#5f4a2e"], 14, 72, 0.55) +
    speckle(247, 500, 0, 676, 900, 124, ["#4a3b28", "#efe3c8"], 0.5) +
    vase(400, 300, 1.12, 248) + vase(640, 410, 0.78, 249) +
    sparkle(250, 46, 260, 240, 480, 460, "#ffffff", 0.8));
}

export function lighthouse() {
  return scene(900, 800, 251,
    grad("sky9", [[0, "#0369a1"], [0.65, "#0284c7"], [1, "#7dd3fc"]]) +
    grad("tower", [[0, "#ffffff"], [0.6, "#f1ead9"], [1, "#b8a888"]]),
    `<rect width="900" height="800" fill="url(#sky9)"/>` +
    dabs(252, 110, 0, 0, 900, 560, ["#7dd3fc", "#075985", "#e0f2fe"], 18, 96, 0.45) +
    strokes(253, 70, 0, 0, 900, 500, ["#bae6fd", "#0369a1"], 110, 0.35) +
    `<path d="M0 800 L0 640 Q300 560 560 610 Q780 650 900 620 L900 800Z" fill="#075985"/>` +
    strokes(254, 180, 0, 600, 900, 200, ["#7dd3fc", "#04283e", "#e0f7ff"], 56, 0.5, 3) +
    foam(255, 120, 0, 620, 900, 180, 0.85) +
    // rock plinth
    `<path d="M180 800 L250 600 Q450 540 650 600 L730 800Z" fill="#57534e"/>` +
    dabs(256, 110, 200, 560, 500, 240, ["#78716c", "#292524", "#a8a29e"], 14, 72, 0.55) +
    speckle(257, 700, 200, 560, 500, 240, ["#1c1917", "#d6d3cd"], 0.5) +
    strokes(258, 70, 200, 560, 500, 240, ["#292524", "#a8a29e"], 66, 0.45, 10) +
    shadow(452, 632, 190, 34, 0.4) +
    // keeper house
    `<rect x="238" y="520" width="180" height="104" fill="#f7f1e2"/><path d="M222 524 L328 452 L434 524Z" fill="#b91c1c"/>` +
    `<path d="M222 524 L328 452 L356 472 L262 540Z" fill="#f87171" opacity="0.7"/>` +
    `<rect x="306" y="556" width="42" height="68" fill="#5b3a1e"/><rect x="256" y="544" width="34" height="40" fill="#164e63"/><rect x="366" y="544" width="34" height="40" fill="#164e63"/>` +
    dabs(259, 36, 238, 452, 180, 172, ["#ffffff", "#d8c6a2"], 10, 44, 0.45) +
    // tower, modeled cylinder shading
    `<path d="M452 624 L478 250 L586 250 L612 624Z" fill="url(#tower)"/>` +
    `<path d="M452 624 L478 250 L516 250 L500 624Z" fill="#ffffff" opacity="0.9"/>` +
    `<path d="M556 250 L586 250 L612 624 L574 624Z" fill="#8a7a5c" opacity="0.6"/>` +
    `<path d="M466 470 L598 470 L604 548 L460 548Z" fill="#dc2626"/><path d="M466 470 L512 470 L508 548 L460 548Z" fill="#f87171" opacity="0.8"/>` +
    `<rect x="512" y="330" width="38" height="54" rx="6" fill="#164e63"/><rect x="512" y="330" width="38" height="54" rx="6" fill="none" stroke="#5b3a1e" stroke-width="6"/>` +
    `<rect x="516" y="566" width="34" height="58" fill="#5b3a1e"/>` +
    dabs(260, 50, 452, 250, 160, 374, ["#ffffff", "#d8c6a2"], 10, 46, 0.4) +
    // gallery + lantern
    `<rect x="452" y="228" width="160" height="24" rx="6" fill="#292524"/>` +
    Array.from({ length: 9 }, (_, i) => `<path d="M${466 + i * 17} 228 L${466 + i * 17} 196" stroke="#292524" stroke-width="5"/>`).join("") +
    `<path d="M458 196 L606 196" stroke="#292524" stroke-width="6"/>` +
    `<rect x="492" y="138" width="80" height="62" fill="#fef9c3"/><rect x="492" y="138" width="80" height="62" fill="none" stroke="#292524" stroke-width="8"/>` +
    `<path d="M532 138 L532 200" stroke="#292524" stroke-width="6"/><circle cx="532" cy="169" r="17" fill="#f59e0b"/><circle cx="532" cy="169" r="30" fill="#fde68a" opacity="0.45" filter="url(#soft)"/>` +
    `<path d="M476 140 L532 82 L588 140Z" fill="#b91c1c"/><path d="M476 140 L532 82 L548 100 L504 140Z" fill="#f87171" opacity="0.8"/>` +
    `<circle cx="532" cy="76" r="9" fill="#292524"/>` +
    sparkle(261, 40, 380, 60, 320, 300, "#ffffff", 0.7));
}

export function gull() {
  const wing = (flip: number) =>
    `<g transform="translate(450 430) scale(${flip} 1)">` +
    `<path d="M0 0 Q190 -150 400 -168 Q300 -84 190 -34 Q84 12 0 26Z" fill="url(#wing)"/>` +
    `<path d="M0 0 Q190 -150 400 -168 Q330 -110 220 -70 Q100 -28 0 8Z" fill="#f8fafc" opacity="0.85"/>` +
    Array.from({ length: 11 }, (_, i) => `<path d="M${f(36 + i * 32)} ${f(-16 - i * 11)} Q${f(80 + i * 30)} ${f(6 - i * 8)} ${f(120 + i * 28)} ${f(16 - i * 6)}" stroke="#94a9ba" stroke-width="4.4" fill="none" opacity="0.75"/>`).join("") +
    `<path d="M330 -150 Q390 -166 400 -168 Q366 -128 320 -104Z" fill="#334155"/>` +
    strokes(flip > 0 ? 272 : 273, 36, 10, -160, 380, 180, ["#ffffff", "#94a9ba"], 56, 0.45, -8) + `</g>`;
  return scene(900, 800, 271,
    grad("sky10", [[0, "#075985"], [0.55, "#0284c7"], [1, "#38bdf8"]]) +
    grad("wing", [[0, "#e2e8f0"], [0.6, "#c3d2dd"], [1, "#7d97a8"]]) +
    rgrad("body2", [[0, "#ffffff"], [0.7, "#e8eef2"], [1, "#aebfcd"]], 0.4, 0.3),
    `<rect width="900" height="800" fill="url(#sky10)"/>` +
    dabs(274, 140, 0, 0, 900, 800, ["#38bdf8", "#075985", "#bae6fd"], 18, 100, 0.45) +
    strokes(275, 90, 0, 0, 900, 800, ["#7dd3fc", "#0369a1"], 120, 0.35, 4) +
    `<ellipse cx="180" cy="150" rx="230" ry="52" fill="#ffffff" opacity="0.5" filter="url(#soft)"/><ellipse cx="720" cy="640" rx="260" ry="58" fill="#ffffff" opacity="0.42" filter="url(#soft)"/>` +
    wing(-1) + wing(1) +
    // body, tail, head
    `<path d="M450 356 Q516 420 508 520 Q500 606 450 648 Q400 606 392 520 Q384 420 450 356Z" fill="url(#body2)"/>` +
    `<path d="M450 356 Q516 420 508 520 Q500 606 450 648 Q486 540 478 440 Q472 384 450 356Z" fill="#aebfcd" opacity="0.65"/>` +
    `<path d="M404 620 L450 716 L496 620 Q450 648 404 620Z" fill="#e8eef2"/><path d="M424 632 L450 700 L476 632" stroke="#94a9ba" stroke-width="4" fill="none"/>` +
    `<circle cx="450" cy="330" r="52" fill="#ffffff"/><circle cx="450" cy="330" r="52" fill="none" stroke="#c3d2dd" stroke-width="4" opacity="0.7"/>` +
    `<path d="M486 344 L556 366 L484 380Z" fill="#f59e0b"/><path d="M486 344 L556 366 L486 362Z" fill="#fbbf24"/>` +
    `<circle cx="468" cy="322" r="8" fill="#0f172a"/><circle cx="471" cy="319" r="2.6" fill="#ffffff"/>` +
    strokes(276, 40, 392, 380, 116, 240, ["#ffffff", "#94a9ba"], 48, 0.5, 12) +
    sparkle(277, 44, 0, 0, 900, 800, "#ffffff", 0.6));
}
