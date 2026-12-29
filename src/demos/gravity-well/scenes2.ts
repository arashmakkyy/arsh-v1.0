/** Painterly sample tiles (2/2). */
import { avatar, blob, dabs, foam, hard, leaf, line, photo, soft, speckle, strokes, type TileSpec } from "./art";

export const TILES_B: TileSpec[] = [
  avatar("Mateo Alvarez", "mateo", ["#d8f4fb", "#2eb4d8", "#1456b8"], "#5a7ae8", "#0f4496"),
  photo("A home office with a wooden desk and deep green walls", "office", ["#2e5240", "#10221a"],
    dabs(161, 40, 0, 0, 288, 232, ["#3e6e54", "#16281f", "#5e8a6a"], 42, 0.4) +
    hard("M180 30 h78 v128 h-78Z", "#c4ded0") +
    dabs(162, 24, 180, 30, 258, 158, ["#eef7ea", "#7aa88a"], 22, 0.45) +
    line("M219 30 v128 M180 94 h78", "#2a3e32", 3.4, 0.8) +
    leaf(163, 0, 40, 84, 190, "#1c3a2a", "#2e5e42", "#6aa87e", 54) +
    soft("office", "M0 234 h288 v54 H0Z", "#5e4226") +
    strokes(164, 60, 0, 236, 288, 288, ["#3a2812", "#9a743c"], 46, 0.05, 3.2, 0.5) +
    hard("M30 196 h204 v15 H30Z", "#b8894e") +
    strokes(165, 36, 30, 196, 234, 212, ["#7a5a30", "#dcb98a"], 30, 0.05, 2.6, 0.55) +
    hard("M44 211 h13 v46 H44Z M208 211 h13 v46 h-13Z", "#6e4e24") +
    hard("M88 132 h72 v50 H88Z", "#161c20") + hard("M94 138 h60 v38 H94Z", "#a8cce0") +
    dabs(166, 16, 94, 138, 154, 176, ["#e4f2f7", "#5e8aa8"], 14, 0.5)),
  avatar("Olivia Bennett", "olivia", ["#e8defb", "#8a5ae0", "#4224a8"], "#3ea8e8", "#341a8a"),
  photo("A white mushroom table lamp glowing beside books and a small vase", "lamp2", ["#ece3d0", "#bfa87e"],
    blob("lamp2", 140, 104, 118, 96, "#ffedb8", 0.98) +
    dabs(171, 30, 0, 0, 288, 236, ["#f7ecd2", "#a8946e"], 42, 0.35) +
    soft("lamp2", "M0 238 h288 v50 H0Z", "#7a5a34") +
    strokes(172, 60, 0, 240, 288, 288, ["#4a3418", "#b8894e"], 46, 0.05, 3.2, 0.5) +
    hard("M78 118 q66 -70 132 0 q-66 22 -132 0Z", "#f3e9d2") + line("M78 118 q66 -70 132 0 q-66 22 -132 0Z", "#a8946e", 3, 0.75) +
    strokes(173, 36, 84, 62, 204, 124, ["#d9cbb0", "#ffffff"], 22, 0.9, 2.4, 0.5) +
    hard("M124 126 h40 l9 106 h-58Z", "#e6d6b4") +
    strokes(174, 30, 118, 130, 170, 230, ["#c4b090", "#ffffff"], 18, 1.5, 2.4, 0.45) +
    hard("M30 192 h17 v46 H30Z M50 198 h15 v40 H50Z M68 204 h13 v34 H68Z", "#6e3f30") +
    strokes(175, 20, 30, 192, 82, 238, ["#4a281c", "#a86a4e"], 14, 1.5, 2.4, 0.5) +
    hard("M230 180 q16 0 16 18 q0 26 -16 40 q-16 -14 -16 -40 q0 -18 16 -18Z", "#93a88c") +
    speckle(176, 60, 212, 178, 248, 238, ["#5e7260", "#e4eedc"], 1.8, 0.6)),
  photo("Layered mountain ridges under a warm evening sky", "ridge", ["#f2b884", "#b85e52"],
    dabs(181, 40, 0, 0, 288, 150, ["#f7cf9e", "#e87a5a", "#ffe2b0"], 42, 0.45) +
    blob("ridge", 212, 60, 74, 46, "#ffedb8", 0.95) +
    soft("ridge", "M0 152 L82 92 L152 138 L222 88 L288 142 L288 288 L0 288Z", "#7a5a72") +
    strokes(182, 80, 0, 96, 288, 200, ["#5e4258", "#a8849a"], 26, 0.7, 3, 0.45) +
    soft("ridge", "M0 198 L98 138 L178 188 L288 144 L288 288 L0 288Z", "#4e3a4e") +
    strokes(183, 90, 0, 146, 288, 250, ["#33253a", "#7a5e72"], 26, 0.65, 3.2, 0.5) +
    soft("ridge", "M0 246 L112 194 L212 242 L288 212 L288 288 L0 288Z", "#241a2c") +
    strokes(184, 80, 0, 206, 288, 288, ["#120c18", "#4a3652"], 26, 0.6, 3.2, 0.5) +
    speckle(185, 70, 0, 150, 288, 288, ["#f2c49a", "#171020"], 1.8, 0.45)),
  avatar("Tyler Hayes", "tyler", ["#fbdcd2", "#f06a52", "#b82e44"], "#2eb4d8", "#961e36"),
  photo("A grey armchair and ottoman with a knit throw in a dark green room", "reading", ["#243e30", "#0c1811"],
    dabs(191, 36, 0, 0, 288, 240, ["#324e3c", "#101c15", "#4a6a54"], 42, 0.4) +
    hard("M200 24 h64 v160 h-64Z", "#3c5444", 0.9) +
    dabs(192, 20, 200, 24, 264, 184, ["#7a9a84", "#24382e"], 22, 0.45) +
    soft("reading", "M0 242 h288 v46 H0Z", "#32261a") +
    strokes(193, 50, 0, 244, 288, 288, ["#1c140c", "#6e5230"], 44, 0.05, 3.2, 0.5) +
    hard("M52 112 q56 -28 104 0 l11 90 H41Z", "#7e888e") +
    strokes(194, 90, 44, 96, 164, 204, ["#565e63", "#aeb6ba", "#3e454a"], 20, 1.3, 2.8, 0.5) +
    hard("M41 188 h138 v42 H41Z", "#687276") +
    hard("M116 122 q28 44 21 108 h-32 q-9 -64 11 -108Z", "#e0d2b6") +
    strokes(195, 60, 104, 126, 140, 230, ["#a8946e", "#fff6e0"], 16, 1.45, 2.6, 0.55) +
    hard("M194 208 h70 v34 h-70Z", "#5a6368") +
    strokes(196, 30, 194, 208, 264, 242, ["#3e454a", "#98a2a8"], 18, 1.4, 2.6, 0.5)),
  avatar("Sofia Ramirez", "sofia", ["#d2defb", "#3e62e8", "#1a2ea8"], "#7a3ae0", "#12248a"),
  photo("Folded natural linen throws with fringed edges in soft window light", "linen", ["#eae0ca", "#a8946e"],
    blob("linen", 76, 62, 128, 84, "#fff6dc", 0.9) +
    hard("M48 112 q96 -26 192 0 l0 38 q-96 22 -192 0Z", "#faf3e2") +
    hard("M32 152 q112 -32 224 0 l0 46 q-112 28 -224 0Z", "#f2ead9") +
    hard("M32 200 q112 -28 224 0 l0 42 q-112 26 -224 0Z", "#e0d0ae") +
    strokes(201, 170, 32, 96, 256, 244, ["#b8a37c", "#ffffff", "#96855e"], 26, 0.08, 2.6, 0.5) +
    strokes(202, 90, 40, 100, 248, 240, ["#cbbc9c", "#fffaf0"], 18, 1.5, 2.2, 0.4) +
    hard("M32 176 q112 26 224 0 l0 11 q-112 24 -224 0Z", "#a8906a", 0.85) +
    hard("M48 136 q96 20 192 0 l0 9 q-96 18 -192 0Z", "#c4b090", 0.9) +
    strokes(203, 60, 44, 238, 248, 288, ["#8a764e", "#e2d4ba"], 30, 1.5, 2.6, 0.6)),
  photo("A calm alpine lake reflecting a rocky peak at golden hour", "alpine", ["#f2c284", "#7aa8c4"],
    dabs(211, 34, 0, 0, 288, 150, ["#f7d9a8", "#e89a5a", "#b8d4e4"], 40, 0.45) +
    hard("M44 172 L150 36 L256 172Z", "#6a5a4c") +
    strokes(212, 130, 52, 60, 248, 172, ["#42362c", "#9a8470", "#2a211a"], 24, 0.95, 3.2, 0.55) +
    hard("M150 36 L200 104 L170 118 L150 88 L126 116 L98 100Z", "#faf4e8") +
    speckle(213, 80, 98, 36, 202, 120, ["#c9bda6", "#ffffff"], 2, 0.6) +
    blob("alpine", 150, 84, 64, 62, "#f29a52", 0.5) +
    leaf(214, 0, 132, 84, 186, "#2e4e34", "#3e6e46", "#7ab86a", 40) +
    leaf(215, 206, 132, 288, 186, "#2e4e34", "#3e6e46", "#7ab86a", 40) +
    soft("alpine", "M0 172 h288 v116 H0Z", "#4a7e9e") +
    soft("alpine", "M66 284 L150 192 L234 284Z", "#7a6a58", 0.55) +
    strokes(216, 170, 0, 176, 288, 288, ["#2e5a76", "#a8cce0", "#f7d9a8", "#ffffff"], 32, 0.06, 2.8, 0.55)),
  avatar("Andre Williams", "andre", ["#e2dcfb", "#6a4ae8", "#2e1ea8"], "#2eb4d8", "#22148a"),
  photo("A made bed with striped linen pillows against an oak headboard", "bed", ["#f0e7d6", "#c4ae88"],
    hard("M30 44 h228 v104 H30Z", "#9a6e3e") +
    strokes(221, 110, 30, 44, 258, 148, ["#6e4a24", "#c49a5e", "#4a3014"], 30, 1.5, 3.2, 0.55) +
    hard("M48 114 h90 v56 H48Z M150 114 h90 v56 h-90Z", "#f3e7cc") + line("M48 114 h90 v56 H48Z M150 114 h90 v56 h-90Z", "#a8946e", 3, 0.7) +
    strokes(222, 70, 48, 114, 240, 170, ["#a8946e", "#ffffff", "#c9b894"], 18, 1.5, 2.6, 0.5) +
    soft("bed", "M10 196 h268 v92 H10Z", "#f5edd9") +
    soft("bed", "M10 234 q134 -24 268 0 v54 H10Z", "#e0d0ae") +
    strokes(223, 110, 10, 198, 278, 288, ["#b8a37c", "#ffffff", "#96855e"], 30, 0.12, 2.8, 0.5) +
    blob("bed", 80, 214, 80, 34, "#ffffff", 0.55)),
  avatar("Ryan Sullivan", "ryan", ["#f2dcfb", "#b45ae8", "#5e1ea8"], "#2e9ad8", "#4a148a"),
  photo("A hand pouring water from a ribbed glass carafe into tumblers", "carafe", ["#f2eee0", "#cbbc9c"],
    blob("carafe", 214, 72, 106, 84, "#fff8e4", 0.95) +
    dabs(231, 28, 0, 0, 288, 240, ["#faf3e0", "#b8a888"], 42, 0.35) +
    soft("carafe", "M0 242 h288 v46 H0Z", "#a8946e") +
    strokes(232, 50, 0, 244, 288, 288, ["#7a6642", "#dccea8"], 44, 0.05, 3.2, 0.5) +
    hard("M88 52 q76 -30 114 24 q-44 38 -106 20Z", "#eac49a") +
    strokes(233, 30, 92, 36, 198, 92, ["#c49a6e", "#f7dcba"], 22, 0.5, 2.8, 0.5) +
    hard("M124 92 q56 9 62 58 q5 56 -32 84 q-48 11 -67 -32 q-15 -67 37 -110Z", "#c2d8cc", 0.96) + line("M124 92 q56 9 62 58 q5 56 -32 84 q-48 11 -67 -32 q-15 -67 37 -110Z", "#5e8a7c", 3, 0.8) +
    strokes(234, 70, 92, 96, 184, 234, ["#8ab0a2", "#ffffff", "#5e8a7c"], 24, 1.35, 2.6, 0.55) +
    hard("M106 170 q48 15 90 -7 q7 44 -26 68 q-46 9 -62 -26 q-9 -20 -2 -35Z", "#93bcae", 0.85) +
    hard("M200 194 h48 l-7 56 h-34Z", "#e8f0ea", 0.96) +
    strokes(235, 24, 202, 196, 246, 248, ["#8ab0a2", "#ffffff"], 16, 1.5, 2.4, 0.55) +
    line("M188 150 q14 22 16 44", "#cfe4ea", 4, 0.8)),
  photo("A long coastline with waves rolling onto a beach below green cliffs", "coast", ["#8ac4e8", "#e8f0dc"],
    dabs(241, 28, 0, 0, 288, 120, ["#b8e0f4", "#5eaae0", "#ffffff"], 38, 0.4) +
    soft("coast", "M0 288 L0 124 Q92 88 154 146 Q216 204 288 194 L288 288Z", "#4a7a44") +
    leaf(242, 0, 104, 200, 288, "#2e5e36", "#4a8a52", "#a8d88a", 110) +
    soft("coast", "M116 288 Q158 186 288 164 L288 288Z", "#1e6e9e") +
    strokes(243, 150, 130, 168, 288, 288, ["#2e8ab8", "#0e4a6e", "#7ac4d4"], 30, 0.5, 2.8, 0.55) +
    foam(244, 138, 176, 288, 288, 120) +
    soft("coast", "M146 288 Q184 202 288 186 L288 212 Q212 224 178 288Z", "#f2f8fa", 0.8)),
  avatar("Nathan Cole", "nathan", ["#fbd8f2", "#e84ab0", "#8a1468"], "#6a4ae8", "#6e0f54"),
  photo("A warm restaurant dining room with woven pendant lights and a tree", "dine", ["#543a20", "#1c1004"],
    dabs(251, 40, 0, 0, 288, 238, ["#6e4a2a", "#2a1a0c", "#8a6238"], 44, 0.4) +
    blob("dine", 66, 64, 62, 52, "#f7c96a", 0.95) + blob("dine", 150, 50, 58, 48, "#fadb8e", 0.95) +
    blob("dine", 234, 70, 60, 52, "#f0ac4a", 0.9) +
    strokes(252, 70, 16, 18, 284, 118, ["#a87c34", "#ffe9b0", "#7a5a24"], 18, 1.2, 2.6, 0.55) +
    hard("M240 106 q7 86 -4 148 h-15 q-2 -86 6 -148Z", "#2e2012") +
    leaf(253, 188, 40, 288, 160, "#2e4e28", "#4a6e3e", "#8ab86a", 60) +
    soft("dine", "M0 240 h288 v48 H0Z", "#5e3e20") +
    strokes(254, 60, 0, 242, 288, 288, ["#3a2612", "#9a6e3a"], 46, 0.05, 3.2, 0.5) +
    hard("M30 208 h120 v13 H30Z M47 221 h11 v36 H47Z M124 221 h11 v36 h-11Z", "#96683a") +
    hard("M40 194 h28 v15 H40Z M98 192 h32 v17 H98Z", "#f7e8c8", 0.95) +
    speckle(255, 90, 0, 120, 220, 240, ["#f7d38a", "#3a2612"], 2.4, 0.6)),
  avatar("Hannah Walsh", "hannah", ["#d8f7e4", "#2ec488", "#0e7a5e"], "#2e9ad8", "#0a5e48"),
  photo("Two speckled stoneware cups with a lid on a pale table", "cups", ["#f0eadb", "#c9b996"],
    blob("cups", 86, 72, 128, 84, "#fff8e8", 0.9) +
    dabs(261, 28, 0, 0, 288, 234, ["#faf3e0", "#b8a888"], 42, 0.35) +
    soft("cups", "M0 236 h288 v52 H0Z", "#b09c72") +
    strokes(262, 50, 0, 238, 288, 288, ["#7a6642", "#dccea8"], 44, 0.05, 3.2, 0.5) +
    hard("M46 146 h100 l-11 90 H57Z", "#e2d2ae") + line("M46 146 h100 l-11 90 H57Z", "#8a764e", 3, 0.75) +
    hard("M46 146 h100 l-2 20 H48Z", "#bfae8a") +
    hard("M172 164 h82 l-9 72 h-64Z", "#d3c09a") + line("M172 164 h82 l-9 72 h-64Z", "#8a764e", 3, 0.75) +
    hard("M172 164 h82 l-2 18 h-78Z", "#96855e") +
    speckle(263, 260, 46, 146, 254, 238, ["#8a764e", "#5e4e34", "#ffffff"], 1.9, 0.65) +
    blob("cups", 92, 196, 36, 32, "#fffdf4", 0.8) + blob("cups", 208, 206, 30, 26, "#f7efdc", 0.8)),
  photo("A calm sea at dusk with a low island on the horizon", "dusk", ["#e89a72", "#4a4460"],
    dabs(271, 44, 0, 0, 288, 160, ["#f7c49a", "#d86a52", "#8a6a8a", "#ffe2b0"], 42, 0.45) +
    blob("dusk", 144, 92, 96, 46, "#fbd0a2", 0.95) +
    soft("dusk", "M0 160 Q92 148 172 158 Q242 166 288 158 L288 288 L0 288Z", "#243242") +
    strokes(272, 180, 0, 162, 288, 288, ["#3a5468", "#141e2a", "#e8a888", "#7a94a8"], 34, 0.05, 2.8, 0.55) +
    hard("M172 152 q48 -16 92 -2 l0 9 h-92Z", "#2e2838") +
    strokes(273, 26, 172, 140, 264, 160, ["#171220", "#5e4a52"], 18, 0.4, 2.8, 0.55) +
    blob("dusk", 118, 216, 116, 32, "#f0a878", 0.45)),
];
