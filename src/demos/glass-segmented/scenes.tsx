import { Grain, Mottle, bougainvillea, caustics, dabs, foam, needles, rand, speckle, strokes } from "./art";

/** Sail: red-sailed yacht heeling across deep blue chop, foam wake astern. */
export function SailScene() {
  const crew: [number, number, number][] = [[196, 266, 0.72], [262, 288, 0.66], [300, 296, 0.7], [356, 310, 0.66], [392, 316, 0.62]];
  return (
    <svg viewBox="0 0 744 480" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="A red sailboat cutting across deep blue water">
      <defs>
        <linearGradient id="sail-sea" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="oklch(36% 0.13 248)" />
          <stop offset="0.5" stopColor="oklch(29% 0.12 252)" />
          <stop offset="1" stopColor="oklch(19% 0.09 256)" />
        </linearGradient>
        <linearGradient id="sail-main" x1="0" y1="0" x2="1" y2="0.7">
          <stop offset="0" stopColor="oklch(60% 0.24 27)" />
          <stop offset="0.55" stopColor="oklch(54% 0.25 26)" />
          <stop offset="1" stopColor="oklch(42% 0.21 25)" />
        </linearGradient>
        <linearGradient id="sail-jib" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(62% 0.24 28)" />
          <stop offset="1" stopColor="oklch(46% 0.22 25)" />
        </linearGradient>
        <linearGradient id="sail-hull" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="oklch(58% 0.2 27)" />
          <stop offset="0.45" stopColor="oklch(46% 0.19 26)" />
          <stop offset="1" stopColor="oklch(30% 0.13 25)" />
        </linearGradient>
        <filter id="sail-soft"><feGaussianBlur stdDeviation="8" /></filter>
        <clipPath id="sail-main-clip"><path d="M448 -16 L448 306 L218 268 C 286 170, 374 66, 448 -16 Z" /></clipPath>
        <clipPath id="sail-jib-clip"><path d="M468 -10 C 536 108, 590 238, 624 356 L468 316 Z" /></clipPath>
      </defs>
      <rect width="744" height="480" fill="url(#sail-sea)" />
      {dabs(11, 130, -30, -20, 770, 500, ["oklch(44% 0.13 242)", "oklch(16% 0.08 258)", "oklch(54% 0.12 236)"], 52, 0.2)}
      {strokes(13, 520, -10, 0, 754, 480, ["oklch(60% 0.11 240)", "oklch(74% 0.08 234)", "oklch(14% 0.07 256)"], 19, -0.12, 2, 0.4)}
      {strokes(17, 160, 470, 0, 754, 480, ["oklch(82% 0.06 230)"], 18, -0.1, 1.6, 0.5)}
      {/* wake */}
      <path d="M-16 6 C 60 96, 116 184, 176 262 L262 300 C 170 196, 92 92, 30 -14 Z" fill="oklch(90% 0.03 232)" opacity="0.24" filter="url(#sail-soft)" />
      {foam(19, 420, -6, 16, 250, 322, 13, 30)}
      {foam(23, 200, 30, 300, 470, 418, 12, 22)}
      {foam(29, 110, 470, 396, 660, 420, 7, 14)}
      {/* main sail */}
      <path d="M448 -16 L448 306 L218 268 C 286 170, 374 66, 448 -16 Z" fill="url(#sail-main)" />
      <g clipPath="url(#sail-main-clip)">
        {dabs(31, 60, 210, -10, 460, 310, ["oklch(68% 0.22 30)", "oklch(38% 0.19 24)"], 46, 0.22, 0.8)}
        {[0.14, 0.3, 0.46, 0.62, 0.78, 0.9].map((t) => (
          <path key={t} d={`M448 ${-16 + 322 * t} C ${400 - 60 * t} ${30 + 250 * t}, ${300 - 40 * t} ${120 + 150 * t}, ${218 + 230 * (1 - t) * 0.16} ${268 + 38 * t}`}
            stroke="oklch(36% 0.17 24)" strokeWidth="1.7" fill="none" opacity="0.42" />
        ))}
        <path d="M448 -16 L448 306 L392 300 C 418 190, 436 84, 448 -16 Z" fill="oklch(34% 0.17 24)" opacity="0.5" />
        <path d="M330 40 C 300 130, 272 206, 252 258 L300 266 C 316 190, 330 110, 330 40 Z" fill="oklch(72% 0.21 32)" opacity="0.3" />
      </g>
      {/* jib */}
      <path d="M468 -10 C 536 108, 590 238, 624 356 L468 316 Z" fill="url(#sail-jib)" />
      <g clipPath="url(#sail-jib-clip)">
        {dabs(37, 46, 460, 0, 630, 360, ["oklch(70% 0.22 30)", "oklch(38% 0.19 24)"], 42, 0.22, 0.8)}
        <path d="M468 -10 C 506 104, 534 216, 550 320 L468 316 Z" fill="oklch(74% 0.21 32)" opacity="0.34" />
        <path d="M560 130 C 592 214, 612 292, 624 356 L576 340 C 566 268, 560 196, 560 130 Z" fill="oklch(36% 0.18 24)" opacity="0.42" />
        {[0.2, 0.42, 0.64, 0.84].map((t) => (
          <path key={t} d={`M${468 + 40 * t} ${-10 + 330 * t} L${468 + 156 * t} ${316 + 40 * t}`}
            stroke="oklch(36% 0.17 24)" strokeWidth="1.6" opacity="0.4" />
        ))}
      </g>
      <rect x="452" y="-16" width="9" height="338" rx="4" fill="oklch(56% 0.1 62)" />
      <rect x="452" y="-16" width="3" height="338" fill="oklch(74% 0.09 66)" />
      <path d="M456 -6 L624 356 M456 -6 L218 268 M456 60 L150 252" stroke="oklch(22% 0.04 252)" strokeWidth="1.4" opacity="0.6" />
      <path d="M212 262 L452 302" stroke="oklch(62% 0.11 60)" strokeWidth="7" strokeLinecap="round" />
      {/* hull */}
      <path d="M138 252 L646 378 C 596 414, 486 428, 388 412 C 286 396, 190 332, 138 252 Z" fill="url(#sail-hull)" />
      <path d="M138 252 L646 378 L624 386 L176 278 Z" fill="oklch(78% 0.1 70)" />
      <path d="M170 274 L606 382" stroke="oklch(94% 0.02 82)" strokeWidth="2.6" opacity="0.8" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${196 + i * 30} ${306 + i * 22} L${584 - i * 36} ${392 + i * 8}`}
          stroke="oklch(28% 0.11 25)" strokeWidth="2.4" opacity="0.45" />
      ))}
      {strokes(41, 60, 180, 290, 620, 410, ["oklch(70% 0.18 30)", "oklch(34% 0.14 25)"], 40, 0.22, 2.4, 0.35)}
      {/* deck + crew */}
      <path d="M160 258 L606 374 L566 380 L214 280 Z" fill="oklch(82% 0.09 72)" />
      {strokes(43, 44, 190, 262, 580, 378, ["oklch(66% 0.1 64)", "oklch(90% 0.07 76)"], 30, 0.24, 2, 0.5)}
      <rect x="286" y="288" width="86" height="17" rx="4" transform="rotate(13 329 296)" fill="oklch(58% 0.11 56)" />
      <circle cx="222" cy="272" r="13" fill="none" stroke="oklch(40% 0.08 52)" strokeWidth="3.4" />
      {crew.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <ellipse cx="2" cy="16" rx="15" ry="5" fill="oklch(30% 0.08 40)" opacity="0.4" />
          <path d="M-11 16 q 2 -24 13 -27 q 13 1 15 20 l 6 8 q -18 7 -34 -1 Z" fill="oklch(93% 0.02 84)" />
          <path d="M-11 16 q 2 -24 13 -27 l 2 28 q -9 2 -15 -1 Z" fill="oklch(84% 0.03 80)" />
          <circle cx="4" cy="-17" r="7.5" fill="oklch(76% 0.08 54)" />
          <path d="M-4 -21 q 8 -7 16 0 l 1 4 q -9 -3 -18 0 Z" fill="oklch(96% 0.01 90)" />
          <path d="M12 2 q 12 4 17 12" stroke="oklch(76% 0.08 54)" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {foam(47, 150, 210, 366, 600, 420, 10, 16)}
      <Mottle id="sail-mottle" dark="oklch(12% 0.06 256)" light="oklch(88% 0.05 232)" freq={0.02} opacity={0.34} />
      <Grain id="sail-grain" />
    </svg>
  );
}

/** Villa: curved plaster house, disc roof, cantilever terrace over a pool. */
export function VillaScene() {
  const r = rand(53);
  return (
    <svg viewBox="0 0 744 480" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="A seaside villa with a pool and red parasol">
      <defs>
        <linearGradient id="villa-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(46% 0.19 256)" />
          <stop offset="0.7" stopColor="oklch(58% 0.16 248)" />
          <stop offset="1" stopColor="oklch(68% 0.13 240)" />
        </linearGradient>
        <linearGradient id="villa-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(44% 0.15 246)" />
          <stop offset="1" stopColor="oklch(34% 0.14 250)" />
        </linearGradient>
        <linearGradient id="villa-pool" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="oklch(76% 0.12 200)" />
          <stop offset="0.5" stopColor="oklch(64% 0.13 208)" />
          <stop offset="1" stopColor="oklch(50% 0.13 216)" />
        </linearGradient>
        <linearGradient id="villa-wall" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0" stopColor="oklch(92% 0.032 80)" />
          <stop offset="0.6" stopColor="oklch(87% 0.04 76)" />
          <stop offset="1" stopColor="oklch(78% 0.045 72)" />
        </linearGradient>
        <linearGradient id="villa-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(88% 0.042 78)" />
          <stop offset="0.3" stopColor="oklch(80% 0.05 74)" />
          <stop offset="1" stopColor="oklch(56% 0.055 66)" />
        </linearGradient>
        <filter id="villa-soft"><feGaussianBlur stdDeviation="7" /></filter>
        <filter id="villa-warp"><feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="3" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="7" /></filter>
        <clipPath id="villa-wall-clip"><path d="M64 330 L64 96 C 64 30, 130 -8, 196 2 L252 12 C 268 60, 262 120, 238 168 L300 190 L300 330 Z" /></clipPath>
        <clipPath id="villa-pool-clip"><path d="M0 480 L86 382 L700 382 L744 404 L744 480 Z" /></clipPath>
      </defs>
      <rect width="744" height="480" fill="url(#villa-sky)" />
      {dabs(59, 40, 200, -20, 770, 270, ["oklch(64% 0.15 246)", "oklch(40% 0.18 258)"], 60, 0.16)}
      {/* sea + headland */}
      <path d="M300 272 L744 272 L744 420 L560 420 C 470 380, 380 322, 300 272 Z" fill="url(#villa-sea)" />
      {strokes(61, 120, 430, 276, 750, 410, ["oklch(82% 0.06 232)", "oklch(30% 0.13 252)"], 24, 0, 1.8, 0.4)}
      <path d="M648 322 q 52 -20 96 0 q -8 16 -44 18 q -40 2 -52 -18 Z" fill="oklch(52% 0.05 74)" filter="url(#villa-warp)" />
      {speckle(67, 160, 640, 306, 744, 342, ["oklch(70% 0.05 72)", "oklch(38% 0.08 130)"], 2.4, 0.6)}
      {/* house tower */}
      <path d="M64 330 L64 96 C 64 30, 130 -8, 196 2 L252 12 C 268 60, 262 120, 238 168 L300 190 L300 330 Z" fill="url(#villa-wall)" />
      <g clipPath="url(#villa-wall-clip)">
        {dabs(71, 90, 50, -10, 310, 340, ["oklch(80% 0.045 72)", "oklch(96% 0.025 84)", "oklch(70% 0.05 68)"], 34, 0.2)}
        {speckle(73, 500, 56, 0, 304, 334, ["oklch(76% 0.04 70)", "oklch(97% 0.02 85)"], 1.8, 0.45)}
        {/* leaf shadows */}
        {dabs(79, 130, 56, 20, 280, 330, ["oklch(62% 0.05 76)"], 15, 0.2, 0.7)}
      </g>
      <rect x="196" y="46" width="17" height="44" fill="oklch(26% 0.04 62)" />
      <rect x="196" y="46" width="5" height="44" fill="oklch(52% 0.05 66)" />
      {/* arched glass */}
      <path d="M112 330 L112 216 C 112 164, 156 138, 198 146 C 244 154, 272 192, 272 240 L272 330 Z" fill="oklch(30% 0.045 62)" />
      <path d="M124 330 L124 222 C 124 178, 160 154, 196 161 C 234 168, 260 200, 260 242 L260 330 Z" fill="oklch(42% 0.09 224)" />
      <path d="M124 330 L124 222 C 124 178, 160 154, 196 161 L196 330 Z" fill="oklch(56% 0.09 218)" opacity="0.75" />
      <path d="M150 330 L150 238 C 150 206, 172 190, 196 194 C 220 198, 236 218, 236 244 L236 330 Z" fill="oklch(40% 0.07 220)" opacity="0.85" />
      {bougainvillea(83, 60, 176, 224, 232, 292, 0.8)}
      <rect x="146" y="298" width="72" height="20" rx="6" fill="oklch(80% 0.035 76)" opacity="0.9" />
      <rect x="146" y="298" width="72" height="7" rx="3" fill="oklch(88% 0.03 78)" />
      <path d="M124 200 L260 176 L260 196 L124 224 Z" fill="oklch(96% 0.02 220)" opacity="0.28" />
      <path d="M112 330 L112 216 C 112 164, 156 138, 198 146 C 244 154, 272 192, 272 240 L272 330" fill="none" stroke="oklch(94% 0.03 80)" strokeWidth="7" />
      <rect x="190" y="158" width="5" height="172" fill="oklch(24% 0.035 62)" />
      {/* disc roof: warm underside + thin top sliver */}
      <path d="M84 122 C 170 68, 430 54, 540 90 C 564 100, 556 122, 510 140 C 396 182, 196 186, 112 156 C 78 144, 66 134, 84 122 Z" fill="url(#villa-roof)" filter="url(#villa-warp)" />
      <path d="M84 128 C 160 66, 430 52, 540 92 C 520 76, 420 58, 300 62 C 190 66, 112 92, 84 128 Z" fill="oklch(96% 0.026 84)" />
      <path d="M110 162 C 190 196, 400 192, 516 146 C 470 186, 340 212, 220 202 C 160 197, 122 182, 110 162 Z" fill="oklch(66% 0.055 68)" opacity="0.75" filter="url(#villa-soft)" />
      {dabs(89, 70, 90, 70, 550, 180, ["oklch(80% 0.045 72)", "oklch(97% 0.02 85)"], 30, 0.16)}
      {speckle(97, 420, 84, 62, 552, 186, ["oklch(78% 0.04 70)", "oklch(97% 0.02 85)"], 1.7, 0.4)}
      {/* terrace slab */}
      <path d="M96 330 L612 318 C 644 318, 650 332, 624 344 L300 366 L150 362 L96 348 Z" fill="oklch(90% 0.035 78)" />
      <path d="M150 362 L624 344 C 560 380, 420 398, 300 392 L176 384 Z" fill="oklch(74% 0.045 72)" />
      <path d="M176 384 L300 392 C 420 398, 560 380, 624 344 L612 356 C 520 392, 360 404, 220 394 Z" fill="oklch(60% 0.05 68)" opacity="0.8" />
      {speckle(101, 300, 100, 318, 640, 392, ["oklch(78% 0.04 70)", "oklch(96% 0.025 84)"], 1.8, 0.42)}
      {/* parasol */}
      <ellipse cx="392" cy="322" rx="104" ry="12" fill="oklch(40% 0.06 66)" opacity="0.3" filter="url(#villa-soft)" />
      <rect x="389" y="196" width="5" height="128" fill="oklch(36% 0.05 55)" />
      <path d="M292 222 Q392 158 492 222 Q442 204 392 216 Q342 204 292 222 Z" fill="oklch(56% 0.23 30)" />
      <path d="M292 222 Q392 158 492 222 Q452 192 392 186 Q332 192 292 222 Z" fill="oklch(64% 0.23 32)" />
      {[-72, -36, 0, 36, 72].map((dx) => (
        <path key={dx} d={`M392 182 L${392 + dx * 1.3} ${216 - Math.abs(dx) * 0.12}`} stroke="oklch(42% 0.19 28)" strokeWidth="2" opacity="0.65" />
      ))}
      <circle cx="392" cy="178" r="4" fill="oklch(42% 0.18 28)" />
      {/* loungers */}
      {([[300, 292], [416, 292]] as const).map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x + 34} cy={y + 34} rx="46" ry="7" fill="oklch(40% 0.06 66)" opacity="0.32" />
          <path d={`M${x} ${y + 22} L${x + 26} ${y - 8} L${x + 40} ${y - 2} L${x + 22} ${y + 24} Z`} fill="oklch(93% 0.025 80)" />
          <path d={`M${x + 18} ${y + 24} L${x + 78} ${y + 22} L${x + 78} ${y + 31} L${x + 18} ${y + 32} Z`} fill="oklch(90% 0.03 78)" />
          <path d={`M${x + 44} ${y + 22} L${x + 60} ${y + 22} L${x + 58} ${y + 44} L${x + 46} ${y + 44} Z`} fill="oklch(62% 0.2 32)" />
          <path d={`M${x + 6} ${y + 32} L${x + 2} ${y + 44} M${x + 70} ${y + 31} L${x + 74} ${y + 44}`} stroke="oklch(52% 0.09 54)" strokeWidth="4" />
          <path d={`M${x} ${y + 22} L${x + 26} ${y - 8}`} stroke="oklch(58% 0.1 54)" strokeWidth="4" />
        </g>
      ))}
      <rect x="386" y="302" width="26" height="26" rx="4" fill="oklch(88% 0.035 78)" />
      <circle cx="399" cy="298" r="8" fill="oklch(78% 0.15 78)" />
      {/* potted bougainvillea */}
      <path d="M508 286 h44 l-6 42 h-32 Z" fill="oklch(58% 0.12 46)" />
      <path d="M508 286 h44 l-2 10 h-40 Z" fill="oklch(68% 0.12 48)" />
      {bougainvillea(103, 170, 470, 232, 594, 292, 0.85)}
      {/* steps + rocks + shrub left */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${52 - i * 4} ${330 + i * 15} L${128 - i * 2} ${330 + i * 15} L${122 - i * 2} ${344 + i * 15} L${48 - i * 4} ${344 + i * 15} Z`}
          fill={i % 2 ? "oklch(84% 0.04 76)" : "oklch(90% 0.035 78)"} />
      ))}
      <path d="M0 480 L0 300 L34 322 L52 402 L36 480 Z" fill="oklch(66% 0.04 70)" filter="url(#villa-warp)" />
      {speckle(107, 320, 0, 296, 58, 480, ["oklch(50% 0.04 66)", "oklch(86% 0.04 74)", "oklch(38% 0.1 140)"], 2.6, 0.55)}
      {dabs(109, 60, 18, 300, 104, 392, ["oklch(42% 0.12 142)", "oklch(56% 0.13 138)"], 16, 0.5, 0.7)}
      {/* pool */}
      <path d="M0 480 L86 382 L700 382 L744 404 L744 480 Z" fill="url(#villa-pool)" />
      <g clipPath="url(#villa-pool-clip)">
        {dabs(113, 90, 0, 378, 750, 486, ["oklch(84% 0.09 196)", "oklch(44% 0.13 220)", "oklch(70% 0.12 202)"], 46, 0.22)}
        {caustics(127, -10, 388, 754, 482, 10)}
        <path d="M86 382 L700 382" stroke="oklch(97% 0.02 200)" strokeWidth="3" opacity="0.85" />
        <path d="M120 392 L660 392 L700 430 L180 430 Z" fill="oklch(92% 0.05 198)" opacity="0.2" filter="url(#villa-soft)" />
      </g>
      <path d="M0 480 L86 382 L118 382 L52 480 Z" fill="oklch(90% 0.035 78)" />
      {speckle(131, 200, 0, 384, 116, 480, ["oklch(78% 0.04 70)", "oklch(97% 0.02 85)"], 1.8, 0.45)}
      {/* pine top-right */}
      <path d="M744 168 C 700 116, 648 76, 566 44 L578 28 C 664 58, 720 102, 744 138 Z" fill="oklch(34% 0.055 54)" />
      <path d="M744 120 C 706 84, 664 56, 606 38 L612 26 C 672 42, 718 72, 744 100 Z" fill="oklch(42% 0.06 54)" />
      {Array.from({ length: 46 }, (_, i) => {
        const x = 560 + r() * 184;
        const y = 20 + r() * 130;
        return <path key={i} d={`M${x} ${y} l ${26 + r() * 40} ${-8 + r() * 20}`} stroke="oklch(36% 0.05 52)" strokeWidth={2 + r() * 2.6} opacity="0.8" />;
      })}
      {needles(137, [[520, 26, 52], [610, 14, 62], [700, 22, 66], [566, 66, 46], [664, 62, 56], [734, 92, 44], [616, 104, 40]])}
      {/* bougainvillea left edge */}
      {bougainvillea(139, 420, -16, -12, 104, 300, 1.15)}
      <Mottle id="villa-mottle" dark="oklch(30% 0.08 250)" light="oklch(97% 0.03 84)" freq={0.016} opacity={0.22} />
      <Grain id="villa-grain" />
    </svg>
  );
}
