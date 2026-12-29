/** Procedural painterly helpers for the pool-house demo scene. */

let seed = 11;
export const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
export const resetSeed = () => {
  seed = 11;
};
const pick = (colors: string[]) => colors[Math.floor(rand() * colors.length)];

export const PINE_DARK = ["oklch(27% 0.065 148)", "oklch(34% 0.08 146)", "oklch(41% 0.09 144)"];
export const PINE_LITE = ["oklch(50% 0.11 140)", "oklch(59% 0.12 138)", "oklch(68% 0.11 136)"];
export const BOUG = [
  "oklch(40% 0.2 352)", "oklch(49% 0.23 350)", "oklch(58% 0.24 348)",
  "oklch(67% 0.22 346)", "oklch(74% 0.19 344)",
];
export const LEAF_DARK = ["oklch(26% 0.08 148)", "oklch(33% 0.1 146)", "oklch(40% 0.11 144)"];
export const LEAF_LITE = ["oklch(50% 0.13 142)", "oklch(59% 0.13 140)", "oklch(68% 0.11 138)"];

/** Dense rotated-ellipse dabs in an elliptical field — foliage / flower mass. */
export function Dabs({
  cx, cy, rx, ry, n, rMin, rMax, colors, opacity = 1, squash = 0.72, blur = false,
}: {
  cx: number; cy: number; rx: number; ry: number; n: number;
  rMin: number; rMax: number; colors: string[]; opacity?: number;
  squash?: number; blur?: boolean;
}) {
  const dots = Array.from({ length: n }, (_, i) => {
    const angle = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand());
    const r = rMin + rand() * (rMax - rMin);
    const x = cx + Math.cos(angle) * rx * dist;
    const y = cy + Math.sin(angle) * ry * dist;
    return (
      <ellipse
        key={i} cx={x} cy={y} rx={r} ry={r * squash}
        transform={`rotate(${(rand() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})`}
        fill={pick(colors)} opacity={opacity * (0.65 + rand() * 0.35)}
      />
    );
  });
  return <g filter={blur ? "url(#gm-blur1)" : undefined}>{dots}</g>;
}

/** Pine tuft: dark soft under-mass with drooping needle strokes and lit tips. */
export function Needles({
  cx, cy, rx, ry, n, len = 14,
}: {
  cx: number; cy: number; rx: number; ry: number; n: number; len?: number;
}) {
  const mass = Array.from({ length: 7 }, (_, i) => {
    const x = cx + (rand() - 0.5) * rx * 1.5;
    const y = cy + (rand() - 0.5) * ry * 1.3;
    return (
      <ellipse
        key={`m${i}`} cx={x} cy={y} rx={rx * (0.26 + rand() * 0.24)} ry={ry * (0.62 + rand() * 0.55)}
        fill={pick(PINE_DARK)} opacity={0.24 + rand() * 0.22} filter="url(#gm-blur2)"
      />
    );
  });
  const lines = Array.from({ length: n }, (_, i) => {
    const angle = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand());
    const x = cx + Math.cos(angle) * rx * dist;
    const y = cy + Math.sin(angle) * ry * dist;
    const dir = Math.PI / 2 + (rand() - 0.5) * 1.7 + Math.cos(angle) * 0.55;
    const l = len * (0.55 + rand() * 0.85);
    const lit = rand() > 0.58;
    return (
      <path
        key={i}
        d={`M${x.toFixed(1)} ${y.toFixed(1)} q${(Math.cos(dir) * l * 0.5).toFixed(1)} ${(Math.sin(dir) * l * 0.6).toFixed(1)} ${(Math.cos(dir) * l).toFixed(1)} ${(Math.sin(dir) * l).toFixed(1)}`}
        stroke={pick(lit ? PINE_LITE : PINE_DARK)}
        strokeWidth={0.9 + rand() * 1.1} fill="none" strokeLinecap="round"
        opacity={0.8 + rand() * 0.2}
      />
    );
  });
  return (
    <g>
      {mass}
      {lines}
    </g>
  );
}

/** Soft leaf-shadow dapple patches. */
export function Dapple({
  cx, cy, rx, ry, n, tone = "oklch(52% 0.05 72 / 0.34)",
}: {
  cx: number; cy: number; rx: number; ry: number; n: number; tone?: string;
}) {
  const dots = Array.from({ length: n }, (_, i) => {
    const angle = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand());
    const x = cx + Math.cos(angle) * rx * dist;
    const y = cy + Math.sin(angle) * ry * dist;
    const r = 3.5 + rand() * 10;
    return (
      <ellipse
        key={i} cx={x} cy={y} rx={r} ry={r * 0.55}
        transform={`rotate(${(-32 + rand() * 36).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})`}
        fill={tone} opacity={0.5 + rand() * 0.5}
      />
    );
  });
  return <g filter="url(#gm-blur2)">{dots}</g>;
}

/** Fine irregular caustic web over the pool — two jittered layers, no regular grid. */
export function Caustics() {
  const web = (rows: number, y0: number, span: number, cell: number, bright: number) => {
    const cells = [];
    for (let row = 0; row < rows; row += 1) {
      const t = row / (rows - 1);
      const y = y0 + Math.pow(t, 1.55) * span;
      const h = (5 + t * 13) * (cell / 22);
      let x = 52 + rand() * 26;
      let col = 0;
      while (x < 756) {
        const w = cell * (0.55 + rand() * 1.05) * (0.8 + t * 0.55);
        if (rand() > 0.14) {
          const j = () => (rand() - 0.5) * 6;
          cells.push(
            <path
              key={`${row}-${col}`}
              d={`M${x.toFixed(0)} ${(y + j()).toFixed(0)} L${(x + w * (0.34 + rand() * 0.24)).toFixed(0)} ${(y - h * (0.4 + rand() * 0.35)).toFixed(0)} L${(x + w).toFixed(0)} ${(y + j()).toFixed(0)} L${(x + w * (0.6 + rand() * 0.24)).toFixed(0)} ${(y + h * (0.45 + rand() * 0.4)).toFixed(0)} L${(x + w * (0.16 + rand() * 0.26)).toFixed(0)} ${(y + h * (0.55 + rand() * 0.4)).toFixed(0)} Z`}
              fill="none"
              stroke={rand() > 0.42 ? "oklch(97% 0.045 195)" : "oklch(89% 0.09 200)"}
              strokeWidth={0.5 + rand() * 0.9}
              opacity={(0.05 + rand() * 0.3) * bright}
              strokeLinejoin="round"
            />,
          );
        }
        x += w * (0.82 + rand() * 0.3);
        col += 1;
      }
    }
    return cells;
  };
  const glints = Array.from({ length: 110 }, (_, i) => {
    const x = 110 + rand() * 620;
    const y = 390 + Math.pow(rand(), 1.6) * 168;
    const w = 4 + rand() * 15;
    return (
      <path
        key={`g${i}`} d={`M${x.toFixed(0)} ${y.toFixed(0)} q${(w / 2).toFixed(0)} ${(-2 - rand() * 3).toFixed(1)} ${w.toFixed(0)} 0`}
        stroke="oklch(98% 0.03 190)" strokeWidth={0.9 + rand() * 1.3}
        fill="none" strokeLinecap="round" opacity={0.3 + rand() * 0.55}
      />
    );
  });
  return (
    <g>
      <g filter="url(#gm-blur1)" opacity="0.8">{web(14, 396, 158, 24, 0.6)}</g>
      {web(21, 392, 166, 13, 0.9)}
      {glints}
    </g>
  );
}

/** Sea sparkle strokes. */
export function Sparkle({ n = 84 }: { n?: number }) {
  const lines = Array.from({ length: n }, (_, i) => {
    const x = 240 + rand() * 500;
    const y = 264 + rand() * rand() * 58;
    const w = 4 + rand() * (y > 300 ? 24 : 14);
    return (
      <path
        key={i} d={`M${x.toFixed(0)} ${y.toFixed(0)} h${w.toFixed(0)}`}
        stroke={rand() > 0.5 ? "oklch(90% 0.05 230)" : "oklch(72% 0.1 240)"}
        strokeWidth={1 + rand() * 1.2} strokeLinecap="round"
        opacity={0.16 + rand() * 0.4}
      />
    );
  });
  return <g>{lines}</g>;
}

/** Modeled wooden sun lounger: frame, piped cushions, draped towel, contact shadow. */
export function Lounger({ x }: { x: number }) {
  return (
    <g>
      <ellipse cx={x + 52} cy="335" rx="56" ry="6" fill="oklch(36% 0.05 70 / 0.34)" filter="url(#gm-blur2)" />
      {/* rear leg + inclined back frame */}
      <path d={`M${x + 16} 318 L${x + 10} 334`} stroke="oklch(40% 0.07 58)" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${x + 6} 322 L${x + 42} 290`} stroke="url(#gm-wood)" strokeWidth="6" strokeLinecap="round" />
      <path d={`M${x + 14} 322 L${x + 48} 296`} stroke="oklch(46% 0.075 58)" strokeWidth="4" strokeLinecap="round" />
      {/* backrest cushion with piping + shade */}
      <path d={`M${x + 10} 320 L${x + 46} 288 Q${x + 50} 284 ${x + 56} 287 L${x + 64} 292 L${x + 30} 322 Z`} fill="url(#gm-cushion)" />
      <path d={`M${x + 16} 317 L${x + 49} 291`} stroke="oklch(99% 0.018 90)" strokeWidth="2.4" strokeLinecap="round" />
      <path d={`M${x + 24} 310 L${x + 44} 311 M${x + 31} 300 L${x + 50} 301 M${x + 38} 291 L${x + 55} 292`} stroke="oklch(80% 0.038 82)" strokeWidth="1.5" />
      <path d={`M${x + 56} 289 L${x + 64} 292 L${x + 30} 322 L${x + 24} 322 Z`} fill="oklch(74% 0.045 80 / 0.55)" />
      {/* side rail + front leg */}
      <path d={`M${x + 8} 323 L${x + 98} 323`} stroke="url(#gm-wood)" strokeWidth="6" strokeLinecap="round" />
      <path d={`M${x + 90} 323 L${x + 96} 334`} stroke="oklch(40% 0.07 58)" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${x + 30} 326 L${x + 88} 326`} stroke="oklch(34% 0.06 58 / 0.7)" strokeWidth="3" strokeLinecap="round" />
      {/* seat cushion: top, front face, seams */}
      <path d={`M${x + 28} 313 L${x + 98} 313 L${x + 98} 319 L${x + 28} 319 Z`} fill="oklch(97% 0.024 87)" />
      <path d={`M${x + 28} 319 L${x + 98} 319 L${x + 98} 324 L${x + 28} 324 Z`} fill="oklch(84% 0.04 82)" />
      <path d={`M${x + 46} 314 L${x + 46} 323 M${x + 64} 314 L${x + 64} 323`} stroke="oklch(81% 0.038 82)" strokeWidth="1.5" />
      {/* orange towel draped over the foot end, hanging with folds */}
      <path d={`M${x + 72} 312 L${x + 97} 312 L${x + 98} 335 Q${x + 92} 338 ${x + 87} 335 L${x + 85} 320 L${x + 80} 336 Q${x + 73} 337 ${x + 72} 331 Z`} fill="url(#gm-towel)" />
      <path d={`M${x + 72} 312 L${x + 80} 312 L${x + 80} 336 Q${x + 73} 337 ${x + 72} 331 Z`} fill="oklch(72% 0.19 45)" />
      <path d={`M${x + 90} 314 L${x + 91} 333`} stroke="oklch(48% 0.17 40)" strokeWidth="1.8" />
      <path d={`M${x + 78} 336 l0 3 M${x + 84} 337 l0 3 M${x + 93} 336 l0 3`} stroke="oklch(58% 0.18 42)" strokeWidth="1.4" />
    </g>
  );
}

/** Paneled red parasol with ribs, scalloped edge, finial and two-tone pole. */
export function Umbrella() {
  const panels = [
    "M388 166 Q340 176 300 214 Q344 200 388 208 Z",
    "M388 166 Q436 176 476 214 Q432 200 388 208 Z",
    "M388 166 Q316 184 284 220 Q330 204 356 208 Q344 186 388 166 Z",
    "M388 166 Q460 184 492 220 Q446 204 420 208 Q432 186 388 166 Z",
    "M388 166 Q362 186 356 208 Q372 204 388 208 Q404 204 420 208 Q414 186 388 166 Z",
  ];
  const shades = ["oklch(60% 0.22 32)", "oklch(52% 0.21 30)", "oklch(56% 0.22 31)", "oklch(47% 0.2 29)", "oklch(64% 0.21 34)"];
  return (
    <g>
      <ellipse cx="396" cy="337" rx="98" ry="7.5" fill="oklch(36% 0.05 70 / 0.3)" filter="url(#gm-blur2)" />
      <rect x="386" y="200" width="4" height="130" fill="oklch(36% 0.05 58)" />
      <rect x="386" y="200" width="1.6" height="130" fill="oklch(62% 0.07 62)" />
      <path d="M284 220 Q300 178 388 166 Q476 178 492 220 Q466 206 440 210 Q414 202 388 208 Q362 202 336 210 Q310 206 284 220 Z" fill="oklch(54% 0.22 31)" />
      {panels.map((d, i) => (
        <path key={i} d={d} fill={shades[i]} />
      ))}
      <path d="M388 166 L356 208 M388 166 L420 208 M388 166 L300 214 M388 166 L476 214 M388 166 L284 220 M388 166 L492 220" stroke="oklch(40% 0.17 29)" strokeWidth="1.7" />
      <path d="M312 198 Q352 176 424 180" stroke="oklch(78% 0.16 44 / 0.6)" strokeWidth="4.5" fill="none" filter="url(#gm-blur2)" />
      <path d="M284 220 Q310 206 336 210 Q362 202 388 208 Q414 202 440 210 Q466 206 492 220" fill="none" stroke="oklch(42% 0.18 29)" strokeWidth="2" />
      <rect x="386.6" y="158" width="2.8" height="10" fill="oklch(40% 0.16 29)" />
      <circle cx="388" cy="156" r="3.4" fill="oklch(48% 0.19 30)" />
    </g>
  );
}
