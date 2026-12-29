import { Grain, Mottle, dabs, foam, rocks, speckle, strokes } from "./art";

/** Island: lighthouse and cottage on rocks, waves breaking at sunset. */
export function IslandScene() {
  return (
    <svg viewBox="0 0 744 480" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="A lighthouse above breaking waves">
      <defs>
        <linearGradient id="isle-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(50% 0.12 262)" />
          <stop offset="0.45" stopColor="oklch(72% 0.13 36)" />
          <stop offset="0.78" stopColor="oklch(82% 0.13 50)" />
          <stop offset="1" stopColor="oklch(86% 0.11 56)" />
        </linearGradient>
        <linearGradient id="isle-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(54% 0.12 202)" />
          <stop offset="1" stopColor="oklch(36% 0.12 220)" />
        </linearGradient>
        <linearGradient id="isle-wave" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="oklch(74% 0.13 192)" />
          <stop offset="0.55" stopColor="oklch(60% 0.13 200)" />
          <stop offset="1" stopColor="oklch(42% 0.12 212)" />
        </linearGradient>
        <filter id="isle-soft"><feGaussianBlur stdDeviation="10" /></filter>
        <filter id="isle-warp"><feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="3" seed="6" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="10" /></filter>
        <clipPath id="isle-rock-clip"><path d="M188 360 L224 306 L248 322 L272 258 L300 276 L330 226 L372 238 L404 208 L452 224 L500 210 L548 226 L596 218 L632 248 L668 240 L700 292 L724 352 L648 396 L296 396 L222 384 Z" /></clipPath>
      </defs>
      <rect width="744" height="480" fill="url(#isle-sky)" />
      {/* sunset clouds */}
      <g filter="url(#isle-soft)">
        {dabs(233, 90, -60, 6, 330, 190, ["oklch(76% 0.16 42)", "oklch(88% 0.13 56)", "oklch(64% 0.14 34)", "oklch(70% 0.1 320)"], 58, 0.3, 0.34)}
        {dabs(239, 100, 430, -6, 800, 180, ["oklch(76% 0.16 42)", "oklch(90% 0.12 58)", "oklch(62% 0.14 34)"], 60, 0.3, 0.32)}
        {dabs(241, 50, 120, 150, 660, 240, ["oklch(84% 0.13 50)", "oklch(68% 0.12 38)"], 56, 0.34, 0.3)}
      </g>
      {strokes(251, 46, -10, 16, 754, 220, ["oklch(92% 0.1 62)", "oklch(60% 0.13 36)"], 44, 0.02, 2.2, 0.16)}
      <rect y="252" width="744" height="228" fill="url(#isle-sea)" />
      {strokes(257, 90, 0, 256, 754, 330, ["oklch(88% 0.06 200)", "oklch(34% 0.11 222)"], 30, 0, 2, 0.4)}
      {/* island rock mass */}
      <path d="M188 360 L224 306 L248 322 L272 258 L300 276 L330 226 L372 238 L404 208 L452 224 L500 210 L548 226 L596 218 L632 248 L668 240 L700 292 L724 352 L648 396 L296 396 L222 384 Z" fill="oklch(32% 0.035 62)" filter="url(#isle-warp)" />
      <g clipPath="url(#isle-rock-clip)">
        {rocks(263, 340, 180, 226, 724, 400, ["oklch(17% 0.028 58)", "oklch(23% 0.032 60)", "oklch(30% 0.04 63)", "oklch(39% 0.048 66)", "oklch(48% 0.055 69)"], 0.52)}
        {dabs(269, 80, 190, 210, 720, 400, ["oklch(52% 0.05 66)", "oklch(20% 0.03 60)", "oklch(68% 0.06 70)"], 40, 0.24)}
        {strokes(271, 340, 190, 222, 724, 402, ["oklch(78% 0.06 70)", "oklch(16% 0.03 58)", "oklch(58% 0.06 66)"], 34, 0.34, 2.2, 0.5)}
        {strokes(273, 180, 200, 230, 720, 396, ["oklch(84% 0.09 62)", "oklch(30% 0.04 60)"], 22, -0.28, 1.8, 0.4)}
        {speckle(277, 1300, 190, 210, 724, 402, ["oklch(72% 0.05 70)", "oklch(16% 0.03 58)"], 2, 0.5)}
        {/* grass cap */}
        {dabs(283, 130, 268, 202, 664, 268, ["oklch(36% 0.09 136)", "oklch(47% 0.1 130)", "oklch(28% 0.08 140)", "oklch(57% 0.1 122)"], 20, 0.5, 0.3)}
        {strokes(281, 520, 262, 200, 668, 270, ["oklch(56% 0.11 128)", "oklch(33% 0.09 138)", "oklch(66% 0.11 118)", "oklch(43% 0.1 134)"], 11, -0.55, 1.8, 0.65)}
        {speckle(285, 500, 266, 202, 664, 268, ["oklch(76% 0.14 124)", "oklch(36% 0.11 142)"], 1.7, 0.6)}
      </g>
      {/* cottage */}
      <path d="M452 216 L452 168 L548 168 L548 216 Z" fill="oklch(93% 0.028 78)" />
      <path d="M518 216 L518 168 L548 168 L548 216 Z" fill="oklch(84% 0.035 74)" />
      <path d="M442 170 L500 138 L558 170 L546 178 L500 152 L454 178 Z" fill="oklch(52% 0.19 30)" />
      <path d="M442 170 L500 138 L558 170 L500 158 Z" fill="oklch(62% 0.2 32)" />
      {speckle(293, 120, 444, 140, 556, 178, ["oklch(40% 0.16 28)", "oklch(76% 0.18 36)"], 1.8, 0.55)}
      <rect x="472" y="132" width="13" height="26" fill="oklch(62% 0.08 48)" />
      <rect x="516" y="136" width="13" height="24" fill="oklch(62% 0.08 48)" />
      {[464, 492, 524].map((x) => (
        <g key={x}>
          <rect x={x} y="184" width="14" height="20" fill="oklch(34% 0.05 62)" />
          <rect x={x} y="184" width="14" height="5" fill="oklch(82% 0.1 76)" />
        </g>
      ))}
      {speckle(307, 220, 450, 166, 550, 218, ["oklch(78% 0.04 72)", "oklch(97% 0.02 84)"], 1.6, 0.45)}
      {/* lighthouse */}
      <path d="M336 222 L348 74 L398 74 L410 222 Z" fill="oklch(95% 0.018 84)" />
      <path d="M388 74 L398 74 L410 222 L396 222 Z" fill="oklch(82% 0.03 80)" />
      <path d="M343 138 L403 138 L406 182 L340 182 Z" fill="oklch(54% 0.22 28)" />
      <path d="M394 138 L403 138 L406 182 L396 182 Z" fill="oklch(42% 0.19 27)" />
      {speckle(311, 420, 336, 72, 412, 224, ["oklch(76% 0.04 74)", "oklch(98% 0.015 86)", "oklch(40% 0.16 27)"], 1.7, 0.45)}
      <rect x="366" y="104" width="14" height="20" fill="oklch(32% 0.04 62)" />
      <rect x="366" y="152" width="14" height="20" fill="oklch(96% 0.02 84)" />
      <rect x="366" y="194" width="14" height="22" fill="oklch(32% 0.04 62)" />
      <rect x="338" y="62" width="70" height="11" rx="3" fill="oklch(28% 0.035 62)" />
      {Array.from({ length: 11 }, (_, i) => (
        <rect key={i} x={342 + i * 6.2} y="46" width="2.4" height="17" fill="oklch(26% 0.035 62)" />
      ))}
      <rect x="340" y="44" width="66" height="3.4" fill="oklch(26% 0.035 62)" />
      <rect x="354" y="26" width="38" height="36" fill="oklch(90% 0.14 82)" />
      <rect x="354" y="26" width="38" height="36" fill="none" stroke="oklch(30% 0.04 62)" strokeWidth="3.4" />
      <path d="M366 26 L366 62 M380 26 L380 62" stroke="oklch(30% 0.04 62)" strokeWidth="3" />
      <ellipse cx="373" cy="44" rx="30" ry="17" fill="oklch(92% 0.15 84)" opacity="0.55" filter="url(#isle-soft)" />
      <path d="M346 28 L373 2 L400 28 Z" fill="oklch(50% 0.2 28)" />
      <circle cx="373" cy="0" r="6" fill="oklch(50% 0.2 28)" />
      {/* foreground rocks */}
      <path d="M0 480 L0 392 L120 344 L300 366 L420 420 L430 480 Z" fill="oklch(28% 0.03 60)" filter="url(#isle-warp)" />
      {rocks(313, 240, -20, 348, 444, 488, ["oklch(15% 0.026 58)", "oklch(22% 0.032 60)", "oklch(30% 0.04 63)", "oklch(41% 0.05 67)"], 0.55)}
      {strokes(317, 110, 0, 350, 440, 486, ["oklch(72% 0.05 70)", "oklch(14% 0.03 58)"], 28, 0.45, 2.4, 0.45)}
      {speckle(331, 600, 0, 344, 440, 484, ["oklch(70% 0.05 70)", "oklch(14% 0.03 58)"], 2, 0.5)}
      {/* breaking waves + spray */}
      <path d="M330 480 C 380 404, 500 366, 620 380 C 694 388, 736 424, 744 480 Z" fill="url(#isle-wave)" />
      <path d="M430 480 C 480 420, 580 398, 680 414 C 720 422, 740 446, 744 480 Z" fill="oklch(66% 0.13 196)" opacity="0.8" />
      {strokes(337, 190, 340, 376, 750, 484, ["oklch(90% 0.06 196)", "oklch(34% 0.11 216)", "oklch(78% 0.1 192)"], 40, -0.16, 3, 0.5)}
      <path d="M40 330 C 66 238, 150 186, 232 204 C 196 252, 168 308, 160 372 L84 396 C 52 376, 34 356, 40 330 Z"
        fill="oklch(97% 0.014 220)" opacity="0.66" filter="url(#isle-soft)" />
      <path d="M96 356 C 116 282, 176 240, 228 248 C 196 292, 178 338, 176 384 L122 392 C 102 380, 92 368, 96 356 Z"
        fill="oklch(99% 0.008 90)" opacity="0.62" filter="url(#isle-soft)" />
      {foam(347, 1100, 16, 176, 330, 438, 19, 50)}
      {foam(349, 760, 290, 322, 736, 458, 13, 38)}
      {foam(353, 560, 0, 394, 480, 488, 12, 28)}
      {speckle(359, 420, 12, 150, 350, 424, ["oklch(98% 0.012 90)", "oklch(88% 0.07 66)"], 2.2, 0.75)}
      <path d="M0 452 C 140 430, 300 438, 470 452 L470 480 L0 480 Z" fill="oklch(58% 0.12 202)" opacity="0.55" />
      {strokes(367, 120, -6, 436, 560, 486, ["oklch(94% 0.04 198)", "oklch(36% 0.11 216)"], 36, -0.04, 2.6, 0.5)}
      <Mottle id="isle-mottle" dark="oklch(26% 0.07 260)" light="oklch(94% 0.09 66)" freq={0.017} opacity={0.15} />
      <Grain id="isle-grain" />
    </svg>
  );
}
