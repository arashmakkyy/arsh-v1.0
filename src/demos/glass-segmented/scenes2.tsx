import { Grain, Mottle, bougainvillea, dabs, foam, rand, speckle, strokes } from "./art";
import { Convertible } from "./car";

function town(seed: number) {
  const r = rand(seed);
  return Array.from({ length: 150 }, (_, i) => {
    const x = 330 + r() * 250;
    const y = 8 + r() * 96 + (x - 330) * 0.12;
    const w = 6 + r() * 13;
    const h = 5 + r() * 10;
    return (
      <g key={i}>
        <rect x={x} y={y} width={w} height={h} fill={r() > 0.35 ? "oklch(91% 0.04 76)" : "oklch(85% 0.06 58)"} />
        <path d={`M${x - 2} ${y} L${x + w / 2} ${y - 5 - r() * 4} L${x + w + 2} ${y} Z`} fill="oklch(56% 0.13 42)" />
        <rect x={x + w * 0.3} y={y + h * 0.35} width="2.6" height="3.6" fill="oklch(34% 0.05 62)" />
      </g>
    );
  });
}

function lemons(seed: number) {
  const r = rand(seed);
  const leaves = Array.from({ length: 150 }, (_, i) => {
    const x = 566 + r() * 190;
    const y = 268 + r() * 220;
    return (
      <ellipse key={`l${i}`} cx={x} cy={y} rx={10 + r() * 17} ry={4.5 + r() * 6}
        transform={`rotate(${-55 + r() * 110} ${x} ${y})`}
        fill={r() > 0.4 ? "oklch(50% 0.14 140)" : "oklch(36% 0.12 144)"} opacity={0.8 + r() * 0.2} />
    );
  });
  const fruit = Array.from({ length: 11 }, (_, i) => {
    const x = 596 + r() * 140;
    const y = 336 + r() * 138;
    const rad = 13 + r() * 11;
    return (
      <g key={`f${i}`}>
        <circle cx={x} cy={y} r={rad} fill="oklch(84% 0.16 94)" />
        <circle cx={x - rad * 0.34} cy={y - rad * 0.36} r={rad * 0.42} fill="oklch(92% 0.13 96)" />
        <path d={`M${x + rad * 0.4} ${y + rad * 0.55} a ${rad} ${rad} 0 0 1 ${-rad * 1.1} ${rad * 0.2}`}
          stroke="oklch(68% 0.14 88)" strokeWidth="2.4" fill="none" opacity="0.7" />
      </g>
    );
  });
  return [...leaves, ...fruit];
}

/** Drive: yellow convertible rounding a cliff road above the sea. */
export function DriveScene() {
  const r = rand(149);
  return (
    <svg viewBox="0 0 744 480" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="A yellow convertible on a winding coastal road">
      <defs>
        <linearGradient id="drive-sea" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="oklch(52% 0.15 240)" />
          <stop offset="0.55" stopColor="oklch(46% 0.15 242)" />
          <stop offset="1" stopColor="oklch(38% 0.14 246)" />
        </linearGradient>
        <linearGradient id="drive-road" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(50% 0.014 72)" />
          <stop offset="1" stopColor="oklch(36% 0.014 72)" />
        </linearGradient>
        <filter id="drive-soft"><feGaussianBlur stdDeviation="7" /></filter>
        <filter id="drive-warp"><feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="3" seed="9" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="8" /></filter>
        <clipPath id="drive-wall-clip"><path d="M252 92 C 380 78, 512 128, 574 226 C 632 318, 620 420, 566 480 L500 480 C 556 404, 560 306, 502 222 C 446 142, 348 104, 252 116 Z" /></clipPath>
        <clipPath id="drive-cliff-clip"><path d="M0 0 L196 0 C 168 60, 150 120, 138 196 C 124 286, 128 392, 108 480 L0 480 Z" /></clipPath>
      </defs>
      <rect width="744" height="480" fill="url(#drive-sea)" />
      {dabs(151, 80, 420, -10, 760, 420, ["oklch(60% 0.14 236)", "oklch(36% 0.14 250)"], 48, 0.2)}
      {strokes(157, 200, 470, 10, 754, 430, ["oklch(86% 0.05 228)", "oklch(34% 0.13 250)"], 22, -0.06, 1.8, 0.42)}
      {/* headland + town */}
      <path d="M300 0 L660 0 C 640 44, 590 84, 520 108 C 448 132, 380 128, 338 96 C 312 68, 300 34, 300 0 Z" fill="oklch(44% 0.09 146)" filter="url(#drive-warp)" />
      {dabs(163, 90, 300, -6, 660, 140, ["oklch(62% 0.11 140)", "oklch(40% 0.1 148)", "oklch(72% 0.06 84)"], 30, 0.24)}
      {town(167)}
      <path d="M392 96 l26 -18 l26 18 l-6 26 l-40 0 Z" fill="oklch(90% 0.045 72)" />
      <path d="M404 80 a14 14 0 0 1 28 0 Z" fill="oklch(64% 0.12 66)" />
      {/* boats */}
      {([[640, 150], [688, 196], [616, 226], [706, 116], [664, 262]] as const).map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 17} ${y} L${x + 20} ${y} L${x + 11} ${y + 8} L${x - 10} ${y + 8} Z`} fill="oklch(96% 0.01 90)" />
          <path d={`M${x + 20} ${y + 3} L${x + 82} ${y - 9}`} stroke="oklch(95% 0.02 228)" strokeWidth="3.4" opacity="0.55" />
          {foam(170 + i, 16, x + 16, y + 2, x + 76, y - 8, 4, 6)}
        </g>
      ))}
      {/* hillside under road */}
      <path d="M108 480 C 128 392, 124 286, 138 196 C 150 120, 196 52, 268 30 L380 60 C 500 104, 590 190, 622 300 L566 480 Z" fill="oklch(54% 0.09 140)" />
      {dabs(173, 110, 110, 30, 640, 490, ["oklch(64% 0.12 138)", "oklch(40% 0.1 146)", "oklch(74% 0.07 92)"], 34, 0.22)}
      {/* road */}
      <path d="M116 480 C 128 380, 132 282, 158 200 C 182 124, 238 84, 318 88 C 430 94, 530 168, 576 268 C 614 352, 592 434, 540 480 Z" fill="url(#drive-road)" />
      {dabs(179, 120, 120, 80, 620, 490, ["oklch(58% 0.014 72)", "oklch(30% 0.014 72)"], 40, 0.2)}
      {speckle(181, 900, 120, 84, 620, 484, ["oklch(66% 0.014 74)", "oklch(28% 0.014 70)"], 1.7, 0.5)}
      <path d="M150 480 C 160 384, 162 288, 186 208 C 208 138, 256 102, 322 106" fill="none" stroke="oklch(94% 0.012 86)" strokeWidth="5" opacity="0.85" />
      <path d="M322 106 C 428 112, 520 182, 564 276 C 600 354, 578 432, 528 480" fill="none" stroke="oklch(94% 0.012 86)" strokeWidth="5" opacity="0.7" />
      {/* stone wall */}
      <path d="M252 92 C 380 78, 512 128, 574 226 C 632 318, 620 420, 566 480 L500 480 C 556 404, 560 306, 502 222 C 446 142, 348 104, 252 116 Z" fill="oklch(70% 0.045 72)" />
      <g clipPath="url(#drive-wall-clip)">
        {Array.from({ length: 520 }, (_, i) => {
          const x = 240 + r() * 400;
          const y = 76 + r() * 410;
          const w = 14 + r() * 24;
          const h = 8 + r() * 11;
          return (
            <rect key={i} x={x} y={y} width={w} height={h} rx="3"
              transform={`rotate(${-24 + (y / 480) * 44 + (r() - 0.5) * 10} ${x} ${y})`}
              fill={["oklch(78% 0.045 74)", "oklch(66% 0.045 70)", "oklch(58% 0.04 68)", "oklch(84% 0.04 76)"][Math.floor(r() * 4)]}
              stroke="oklch(46% 0.04 66)" strokeWidth="1.4" opacity={0.85 + r() * 0.15} />
          );
        })}
        {speckle(191, 500, 240, 76, 640, 484, ["oklch(50% 0.04 66)", "oklch(90% 0.035 78)"], 1.8, 0.5)}
        <path d="M252 92 C 380 78, 512 128, 574 226 C 632 318, 620 420, 566 480 L540 480 C 592 412, 600 316, 544 226 C 484 130, 368 94, 252 106 Z" fill="oklch(88% 0.04 76)" opacity="0.85" />
      </g>
      {/* cliff left */}
      <path d="M0 0 L196 0 C 168 60, 150 120, 138 196 C 124 286, 128 392, 108 480 L0 480 Z" fill="oklch(74% 0.055 72)" filter="url(#drive-warp)" />
      <g clipPath="url(#drive-cliff-clip)">
        {dabs(193, 130, -10, -10, 200, 490, ["oklch(84% 0.05 74)", "oklch(58% 0.05 68)", "oklch(92% 0.04 78)"], 26, 0.15)}
        {strokes(197, 130, 0, 0, 190, 480, ["oklch(52% 0.045 66)", "oklch(90% 0.04 78)"], 34, 1.25, 2.6, 0.4)}
        {speckle(199, 700, 0, 0, 196, 480, ["oklch(50% 0.045 66)", "oklch(94% 0.035 80)"], 2.2, 0.5)}
        {dabs(211, 50, 0, 180, 150, 480, ["oklch(44% 0.11 142)"], 20, 0.4, 0.7)}
      </g>
      {bougainvillea(223, 640, -18, -16, 252, 210, 1.02)}
      <Convertible />
      {lemons(229)}
      <Mottle id="drive-mottle" dark="oklch(24% 0.06 250)" light="oklch(97% 0.03 86)" freq={0.018} opacity={0.2} />
      <Grain id="drive-grain" />
    </svg>
  );
}

