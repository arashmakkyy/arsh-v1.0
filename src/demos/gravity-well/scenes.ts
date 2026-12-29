/** Painterly sample tiles (1/2): iridescent orbs + textured scenes. */
import { avatar, blob, caust, dabs, foam, hard, leaf, line, photo, soft, speckle, strokes, wins, type TileSpec } from "./art";
import { TILES_B } from "./scenes2";

const TILES_A: TileSpec[] = [
  photo("A red sailboat cutting across deep blue water", "sail", ["#1d5a80", "#081f36"],
    dabs(11, 60, 0, 0, 288, 288, ["#2e7aa8", "#0e3a5c", "#1a5a84"], 34, 0.4) +
    strokes(12, 260, 0, 0, 288, 288, ["#3e8ab8", "#0a2c48", "#7ab8d4", "#ffffff"], 30, 0.12, 2.6, 0.5) +
    hard("M154 6 L154 198 L246 198 Z", "#d81030") + hard("M140 30 L140 198 L58 198 Z", "#e82644") +
    hard("M154 6 L246 198 L226 198 L154 40 Z", "#8f0a22", 0.6) +
    strokes(13, 40, 66, 60, 240, 196, ["#a80e28", "#f24a62"], 34, 1.05, 3, 0.35) +
    line("M154 6 L58 198 M154 6 L246 198 M154 6 L96 204", "#2a1408", 2.4, 0.8) +
    hard("M40 206 L258 204 L224 242 L78 244 Z", "#6e1c14") +
    hard("M40 206 L258 204 L248 218 L56 220 Z", "#a83a24") +
    strokes(14, 30, 60, 208, 250, 240, ["#4a120c", "#c45a3a"], 26, 0.05, 2.4, 0.5) +
    foam(15, 0, 196, 288, 288, 130) + foam(16, 20, 226, 190, 262, 70)),
  photo("A glass carafe of red wine on a bar table in low evening light", "wine", ["#4a3820", "#140c04"],
    dabs(21, 50, 0, 0, 288, 220, ["#c99a4a", "#6e5230", "#2a1c0e", "#e8c47a"], 40, 0.4) +
    speckle(22, 90, 0, 0, 288, 200, ["#f7dca0", "#8a6a38"], 3.4, 0.7) +
    soft("wine", "M0 222 L288 204 L288 288 L0 288 Z", "#9a743c") +
    strokes(23, 70, 0, 214, 288, 288, ["#6e4e24", "#c49a54", "#4a3416"], 44, 0.06, 3, 0.5) +
    hard("M150 74 h18 v48 c24 14 34 34 34 58 c0 38 -20 58 -43 58 c-23 0 -43 -20 -43 -58 c0 -24 10 -44 34 -58Z", "#1c080e") +
    hard("M124 192 c12 -10 64 -10 70 2 c3 28 -13 46 -35 46 c-22 0 -38 -18 -35 -48Z", "#7a1424", 0.95) +
    blob("wine", 138, 150, 9, 66, "#f7dc9e", 0.9) + blob("wine", 186, 196, 12, 34, "#e88a6a", 0.55) +
    hard("M58 150 h10 v72 h-10Z M222 132 h9 v86 h-9Z", "#3a2a16", 0.85) +
    blob("wine", 64, 138, 26, 20, "#f2c46a", 0.8) + blob("wine", 228, 120, 24, 18, "#f7d38a", 0.8)),
  avatar("Chloe Nguyen", "chloe", ["#f9e8d8", "#f0a888", "#5fbfa8"], "#3ea88e", "#2e8a72"),
  photo("Two stacked speckled ceramic bowls against a dark wall", "bowls", ["#555557", "#1c1c1e"],
    dabs(31, 40, 0, 0, 288, 240, ["#6a6a6e", "#333335", "#7a7a7e"], 44, 0.4) +
    soft("bowls", "M0 240 L288 240 L288 288 L0 288 Z", "#9a968e") +
    strokes(32, 40, 0, 242, 288, 288, ["#6e6a62", "#c4c0b6"], 40, 0.02, 3, 0.45) +
    hard("M182 96 c30 -5 52 7 54 26 c2 24 -19 40 -51 42 c-32 -2 -53 -18 -51 -42 c2 -19 21 -30 48 -26Z", "#f0ece2") +
    hard("M140 142 c12 14 74 14 88 0 c6 8 2 16 -10 20 c-24 8 -48 8 -68 0 c-12 -4 -16 -12 -10 -20Z", "#c9c2b2") +
    hard("M148 166 h108 c5 38 -20 70 -54 70 c-34 0 -59 -32 -54 -70Z", "#e2dccf") +
    hard("M148 166 h108 c1 9 -1 16 -7 22 H155 c-6 -6 -8 -13 -7 -22Z", "#a89f8c") +
    speckle(33, 220, 130, 92, 258, 238, ["#8a8272", "#5e584c", "#ffffff"], 1.8, 0.65) +
    blob("bowls", 168, 196, 26, 34, "#ffffff", 0.55)),
  photo("A yellow tram on a street lined with historic buildings in Lisbon", "tram", ["#b8d2e8", "#e8d9b8"],
    hard("M0 0 h92 l28 288 H0Z", "#d3b183") + hard("M288 0 h-80 l-32 288 h112Z", "#bd9868") +
    strokes(41, 90, 0, 0, 110, 288, ["#a87f52", "#e8cca0", "#8a6a42"], 26, 1.45, 3, 0.4) +
    strokes(42, 90, 186, 0, 288, 288, ["#966f44", "#dcb98a"], 26, 1.6, 3, 0.4) +
    wins(43, 12, 26, 2, 4, 30, 38, 14, ["#4a3826", "#6e5638", "#2e3e4a", "#8a6a48"]) +
    wins(44, 222, 26, 2, 4, 30, 38, 14, ["#42301f", "#5e4a30", "#33424e"]) +
    soft("tram", "M92 288 L136 168 h38 l34 120Z", "#6e665c") +
    strokes(45, 90, 92, 190, 214, 288, ["#4a443c", "#9a9284", "#c9c2b2"], 20, 0.5, 2.6, 0.5) +
    line("M128 288 L150 196 M186 288 L164 196", "#3a352e", 3.4, 0.8) +
    hard("M118 188 h76 v70 h-76Z", "#f0b014") + hard("M110 176 h92 l-8 14 h-76Z", "#7a4e1c") +
    hard("M128 200 h22 v26 h-22Z M160 200 h22 v26 h-22Z", "#26343f") +
    hard("M118 238 h76 v10 h-76Z", "#b87a10") +
    strokes(46, 26, 118, 190, 194, 258, ["#c98a0e", "#ffd34a"], 18, 1.5, 2.6, 0.45) +
    speckle(47, 60, 100, 0, 200, 120, ["#ffffff", "#cfe4f2"], 2.4, 0.5)),
  photo("A seaside villa with a pool and red parasol", "villa", ["#6fb8e8", "#cfe8f2"],
    dabs(51, 36, 0, 0, 288, 130, ["#9fd4f2", "#4a9ad4", "#ffffff"], 36, 0.35) +
    leaf(52, 196, 0, 288, 110, "#2e5e36", "#3e7a4a", "#7ab86a", 60) +
    hard("M16 100 q76 -42 152 0 l0 18 q-76 -30 -152 0Z", "#efe4d0") +
    hard("M34 118 h116 v58 H34Z", "#f7efdd") +
    strokes(53, 50, 34, 118, 150, 176, ["#c9b894", "#fff8ea"], 22, 1.5, 2.6, 0.4) +
    hard("M50 130 h34 v46 H50Z M98 130 h34 v46 h-34Z", "#3a2c1c", 0.92) +
    blob("villa", 66, 146, 14, 22, "#f2c46a", 0.7) +
    hard("M168 66 L258 124 H78Z", "#d83a26") +
    strokes(54, 30, 92, 76, 244, 122, ["#a82414", "#f26a4a"], 30, 0.9, 3, 0.45) +
    hard("M166 124 h6 v52 h-6Z", "#5e4226") +
    soft("villa", "M0 196 h288 v92 H0Z", "#1598b8") +
    dabs(55, 40, 0, 196, 288, 288, ["#3ec4dc", "#0a6e92", "#7fe0ea"], 30, 0.45) +
    caust(56, 0, 200, 288, 286, 130) +
    leaf(57, 0, 120, 44, 210, "#2e5e36", "#4a8a52", "#a8d88a", 34)),
  photo("Curved stainless steel panels of the Walt Disney Concert Hall against a blue sky", "hall", ["#8abce4", "#d7e6f0"],
    dabs(61, 30, 0, 0, 288, 120, ["#bcdcf4", "#5e9ad4", "#ffffff"], 38, 0.4) +
    hard("M8 288 L52 84 q66 -56 104 4 l-32 200Z", "#7e97a9") +
    hard("M116 288 L166 48 q62 -30 90 32 l16 208Z", "#a3b8c6") +
    hard("M192 288 L230 110 q38 -18 56 16 l2 162Z", "#6e8799") +
    hard("M52 84 q66 -56 104 4 l-9 48 q-48 -44 -95 -6Z", "#d3e0e9") +
    strokes(62, 160, 8, 60, 288, 288, ["#5e7688", "#e4eef4", "#93aebd", "#42586a"], 40, 1.25, 3, 0.45) +
    speckle(63, 120, 8, 60, 288, 288, ["#ffffff", "#4a6274"], 2, 0.5)),
  avatar("Ava Mitchell", "ava", ["#d8ecfb", "#4a94e8", "#1e4fc4"], "#2ec4b8", "#14409e"),
  photo("A sculptural ceramic lamp with a linen shade on a walnut sideboard", "lamp1", ["#eae3d4", "#c2b298"],
    dabs(71, 36, 0, 0, 288, 232, ["#f7f0dd", "#b8a888", "#8a7a5e"], 40, 0.35) +
    soft("lamp1", "M0 232 h288 v56 H0Z", "#6e5234") +
    strokes(72, 70, 0, 234, 288, 288, ["#4a341c", "#9a743c", "#c49a54"], 48, 0.04, 3.2, 0.5) +
    hard("M88 76 h72 l12 62 H76Z", "#f3e9d2") + line("M88 76 h72 l12 62 H76Z", "#8a764e", 3, 0.8) +
    strokes(73, 40, 80, 78, 168, 136, ["#d9cbb0", "#ffffff"], 18, 1.5, 2.2, 0.5) +
    hard("M106 138 c-18 32 -18 66 2 90 h32 c20 -24 20 -58 2 -90Z", "#d3c2a0") +
    speckle(74, 90, 92, 140, 158, 228, ["#a8946e", "#ffffff"], 1.8, 0.6) +
    hard("M196 142 h7 v90 h-7Z M180 232 h40 v7 h-40Z", "#3a2c1c", 0.9) +
    blob("lamp1", 124, 106, 52, 34, "#fff3d0", 0.95) +
    hard("M222 176 q20 -6 24 12 q3 24 -12 40 h-24 q-10 -30 12 -52Z", "#5e5648", 0.9)),
  avatar("Emma Collins", "emma", ["#e8edfb", "#7a9ae8", "#3e56c4"], "#f2a888", "#2e44a8"),
  photo("A yellow convertible on a winding coastal road", "road", ["#7abce8", "#dcefe8"],
    dabs(81, 30, 0, 0, 288, 120, ["#a8d8f4", "#ffffff", "#5eaae0"], 36, 0.4) +
    soft("road", "M0 118 Q120 64 288 128 L288 288 L0 288Z", "#4a7a4a") +
    leaf(82, 0, 96, 288, 210, "#2e5e36", "#4a8a52", "#a8d88a", 90) +
    soft("road", "M0 200 Q110 148 184 198 T288 244 L288 288 L0 288Z", "#3f4448") +
    strokes(83, 110, 0, 176, 288, 288, ["#26292c", "#6e7478", "#c9c2b2"], 24, 0.35, 2.8, 0.5) +
    line("M6 232 Q110 184 184 226 T286 262", "#f2ead9", 4, 0.75) +
    hard("M104 198 q36 -22 74 -7 l18 19 q-52 12 -98 3Z", "#f5bc14") +
    hard("M126 194 q16 -17 40 -9 l10 12 h-58Z", "#26343f") +
    strokes(84, 22, 108, 192, 192, 214, ["#c98a0e", "#ffd34a"], 16, 0.15, 2.6, 0.5) +
    hard("M118 212 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M164 210 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0", "#1c1e20")),
  photo("A white tiled building facade with curved balconies", "facade", ["#f2f3f0", "#ccd2cc"],
    hard("M30 8 q64 28 0 56 q-64 28 0 56 q64 28 0 56 q-64 28 0 56 q-64 28 0 56 l-30 0 V8Z", "#fafaf6") +
    hard("M124 8 q64 28 0 56 q-64 28 0 56 q64 28 0 56 q-64 28 0 56 q-64 28 0 56 h-64 V8Z", "#e6eae4") +
    hard("M218 8 q64 28 0 56 q-64 28 0 56 q64 28 0 56 q-64 28 0 56 q-64 28 0 56 h-64 V8Z", "#f4f4ef") +
    wins(91, 40, 30, 1, 5, 40, 34, 22, ["#5e6e76", "#93a5ad", "#42525a", "#c9d4d8"]) +
    wins(92, 134, 30, 1, 5, 40, 34, 22, ["#66767e", "#a8b8be", "#4a5a62"]) +
    wins(93, 228, 30, 1, 5, 40, 34, 22, ["#5e6e76", "#b8c6ca", "#42525a"]) +
    strokes(94, 120, 0, 0, 288, 288, ["#b8beb8", "#ffffff", "#93a39a"], 30, 1.5, 2.4, 0.4) +
    leaf(95, 0, 216, 90, 288, "#3e6e46", "#5e9a5e", "#a8d88a", 36)),
  avatar("Daniel Kim", "daniel", ["#d8f2fb", "#3ea8e8", "#1e56c4"], "#7a5ae0", "#14449e"),
  photo("A bright living room with timber beams, arched windows, and cream sofas", "living", ["#f5ead6", "#cdb28c"],
    hard("M0 0 h288 v30 L0 56Z", "#7a5a38") +
    strokes(101, 50, 0, 0, 288, 52, ["#543c20", "#a87c4c"], 40, 0.12, 3.4, 0.55) +
    hard("M36 62 q24 -30 48 0 v112 H36Z M204 62 q24 -30 48 0 v112 h-48Z", "#c4ded6") +
    dabs(102, 30, 36, 40, 252, 174, ["#e4f2ea", "#8ab8a8", "#ffffff"], 24, 0.4) +
    line("M60 40 v134 M228 40 v134 M36 108 h48 M204 108 h48", "#7a6a52", 3, 0.7) +
    soft("living", "M0 228 h288 v60 H0Z", "#9a743f") +
    strokes(103, 70, 0, 230, 288, 288, ["#6e4e24", "#c49a54"], 46, 0.05, 3.2, 0.5) +
    hard("M44 192 h200 v48 H44Z", "#f3e7cc") + line("M44 192 h200 v48 H44Z", "#a8946e", 3, 0.7) + hard("M44 192 h200 v16 H44Z", "#e2d4ba") +
    strokes(104, 44, 48, 194, 240, 238, ["#c4b090", "#ffffff"], 20, 1.45, 2.4, 0.45) +
    hard("M126 168 h36 v38 h-36Z", "#6e4e24", 0.9) + blob("living", 144, 116, 76, 62, "#fff2d8", 0.75)),
  avatar("Marcus Johnson", "marcus", ["#dcf7dc", "#3ec478", "#128a5e"], "#7ae8b8", "#0c6e4a"),
  photo("A lighthouse above breaking waves", "light", ["#f29a6a", "#5e4a72"],
    dabs(111, 44, 0, 0, 288, 160, ["#f7c49a", "#e87a5a", "#8a6a9a", "#ffe2b0"], 40, 0.45) +
    blob("light", 222, 62, 76, 48, "#ffe9bc", 0.95) +
    soft("light", "M0 198 Q90 158 172 194 T288 188 L288 288 L0 288Z", "#1e3e54") +
    strokes(112, 170, 0, 186, 288, 288, ["#2e6e8a", "#0e2a3e", "#7ac4d4", "#ffffff"], 30, 0.1, 2.8, 0.55) +
    hard("M84 202 L146 116 h52 l34 86Z", "#332a28") +
    strokes(113, 90, 88, 122, 228, 206, ["#171210", "#5e4a3a", "#8a7262"], 22, 0.9, 3.2, 0.55) +
    hard("M148 40 h28 l7 90 h-42Z", "#f7f2e6") +
    hard("M145 72 h34 l2 24 h-38Z M142 110 h40 l2 18 h-44Z", "#d42e22") +
    strokes(114, 26, 144, 42, 184, 130, ["#c4b8a2", "#ffffff"], 16, 1.5, 2.4, 0.45) +
    hard("M150 24 h24 v18 h-24Z", "#221e1c") + blob("light", 162, 33, 34, 18, "#ffedb0", 0.95) +
    hard("M188 128 h44 l6 30 h-56Z", "#efe4d0") + hard("M184 128 L210 110 L236 128Z", "#a83a2a") +
    foam(115, 0, 196, 288, 288, 150) + foam(116, 60, 176, 240, 224, 80)),
  photo("A modern glass house beside a long pool under a clear sky", "pool", ["#7ac0ee", "#dff0f4"],
    dabs(121, 28, 0, 0, 288, 92, ["#b8e0f7", "#4a9ad4", "#ffffff"], 36, 0.4) +
    hard("M22 88 h244 v16 H22Z", "#2e363d") + hard("M36 104 h216 v68 H36Z", "#a8c8d8") +
    wins(122, 42, 110, 5, 1, 36, 56, 7, ["#3e5a6a", "#7aa8bc", "#2a404c", "#c4e2ea"]) +
    dabs(123, 26, 36, 104, 252, 172, ["#e4f4f7", "#5e8aa0"], 22, 0.4) +
    soft("pool", "M0 184 h288 v104 H0Z", "#d8e8ec") +
    strokes(124, 50, 0, 186, 288, 288, ["#aebfc4", "#ffffff"], 44, 0.04, 3, 0.45) +
    soft("pool", "M14 204 h260 v68 H14Z", "#1298bc") +
    dabs(125, 34, 14, 204, 274, 272, ["#3ec4dc", "#0a6e92", "#8fe2ee"], 28, 0.5) +
    caust(126, 14, 206, 274, 270, 120)),
  avatar("Jordan Reyes", "jordan", ["#fbd8e8", "#f05a9e", "#b81e72"], "#9a5ae0", "#8e165a"),
  photo("A sunroom with a round dining table, plants, and windows on three sides", "sun", ["#eef2dc", "#b8c496"],
    hard("M20 24 h70 v162 H20Z M109 24 h70 v162 h-70Z M198 24 h70 v162 h-70Z", "#d4e8ce") +
    dabs(131, 40, 20, 24, 268, 186, ["#eef7e0", "#8ab87a", "#ffffff"], 28, 0.4) +
    line("M55 24 v162 M144 24 v162 M233 24 v162 M20 104 h248", "#7a8a62", 3.4, 0.7) +
    leaf(132, 4, 118, 96, 238, "#2e5e36", "#4a8a52", "#a8d88a", 70) +
    leaf(133, 196, 110, 288, 238, "#2e5e36", "#5e9a5e", "#b8e09a", 70) +
    soft("sun", "M0 230 h288 v58 H0Z", "#b8945e") +
    strokes(134, 60, 0, 232, 288, 288, ["#7a5c34", "#dcb98a"], 46, 0.05, 3.2, 0.5) +
    hard("M78 206 q66 -22 132 0 q-9 24 -66 24 q-57 0 -66 -24Z", "#f7efdd") +
    strokes(135, 24, 84, 196, 204, 226, ["#c4b090", "#ffffff"], 18, 0.1, 2.4, 0.5) +
    hard("M137 228 h14 v38 h-14Z", "#6e4e24")),
  avatar("Jasmine Brooks", "jasmine", ["#ecdffb", "#9a5ae8", "#4e24b8"], "#f05a9e", "#3c1a96"),
  photo("A woven oak lounge chair with a sheepskin and linen cushion on a concrete floor", "chair1", ["#eae3d4", "#b8a888"],
    dabs(141, 34, 0, 0, 288, 236, ["#f7f0dd", "#a8946e", "#8a7a5e"], 42, 0.35) +
    soft("chair1", "M0 238 h288 v50 H0Z", "#968a72") +
    strokes(142, 60, 0, 240, 288, 288, ["#6e6250", "#c4b8a2"], 44, 0.04, 3.2, 0.5) +
    hard("M86 76 q58 -26 108 7 l-16 96 q-44 16 -84 -5Z", "#c49a5e") +
    strokes(143, 110, 88, 62, 196, 180, ["#8a6234", "#e8c88a", "#6e4e24"], 20, 0.85, 2.6, 0.55) +
    strokes(144, 90, 88, 62, 196, 180, ["#a87c44", "#f2dcb0"], 20, -0.7, 2.4, 0.45) +
    hard("M100 94 q44 -18 80 5 l-11 66 q-34 12 -62 -3Z", "#efe0c2") + line("M100 94 q44 -18 80 5 l-11 66 q-34 12 -62 -3Z", "#8a6234", 3, 0.7) +
    speckle(145, 130, 100, 82, 184, 168, ["#d9cbb0", "#ffffff", "#a8946e"], 2.2, 0.6) +
    hard("M76 188 h138 l-14 34 H90Z", "#a87c44") +
    hard("M90 222 l-16 48 M200 222 l18 48", "#6e4e24") +
    blob("chair1", 148, 134, 64, 54, "#fff8ea", 0.6)),
  photo("Wavy terracotta walls rising toward a blue sky", "terra", ["#4aa4e4", "#bcdcf2"],
    dabs(151, 28, 0, 0, 288, 110, ["#8ac8f2", "#2e84c4", "#ffffff"], 38, 0.4) +
    hard("M0 288 L0 88 q56 -38 90 24 q28 50 9 176Z", "#c4542c") +
    hard("M288 288 L288 62 q-62 -34 -94 32 q-26 54 -7 194Z", "#d86a36") +
    hard("M82 288 q7 -104 64 -138 q54 32 60 138Z", "#9e3f20") +
    strokes(152, 200, 0, 60, 288, 288, ["#8a3418", "#f09a62", "#6e2810", "#e87a44"], 30, 1.35, 3.2, 0.5) +
    speckle(153, 160, 0, 60, 288, 288, ["#5e2210", "#ffb488"], 2, 0.55)),
];

export const TILES: TileSpec[] = [...TILES_A, ...TILES_B];
