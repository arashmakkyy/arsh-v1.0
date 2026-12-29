/** Painterly pool-house scene behind the glass menu, matching the reference sample. */
import { useEffect, useState } from "react";
import {
  BOUG, Caustics, Dabs, Dapple, LEAF_DARK, LEAF_LITE, Lounger, Needles,
  Sparkle, Umbrella, rand, resetSeed,
} from "./scene-parts";
import { SceneDefs } from "./scene-defs";

const HOUSE = "M24 340 L24 60 Q24 -34 110 -44 Q192 -40 218 32 Q234 78 236 142 L242 340 Z";
const ROOF = "M30 146 Q52 72 232 60 Q428 50 514 82 Q554 96 540 119 Q502 154 386 166 Q236 178 146 160 Q44 160 30 146 Z";
const TERRACE = "M54 336 L604 323 Q646 323 644 333 Q640 344 594 348 L210 358 Q104 360 74 348 Q48 342 54 336 Z";
const POOL = "M58 604 L196 392 L606 380 Q700 382 744 406 L744 604 Z";
const ROCK = "M0 604 L0 330 L30 306 L58 344 L52 402 L78 448 L96 604 Z";

export function PoolHouseScene() {
  resetSeed();
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const bark = Array.from({ length: 84 }, (_, i) => {
    const t = rand();
    const x = 742 - t * 88 + (rand() - 0.5) * 17;
    const y = 262 - t * 224;
    const l = 10 + rand() * 19;
    return (
      <path
        key={i} d={`M${x.toFixed(0)} ${y.toFixed(0)} q${(-3 - rand() * 5).toFixed(1)} ${(-l * 0.5).toFixed(0)} ${(-6 - rand() * 7).toFixed(1)} ${(-l).toFixed(0)}`}
        stroke={rand() > 0.52 ? "oklch(28% 0.05 62)" : "oklch(60% 0.085 62)"}
        strokeWidth={1.2 + rand() * 2.4} fill="none" strokeLinecap="round"
        opacity={0.55 + rand() * 0.45}
      />
    );
  });
  return (
    <svg
      aria-hidden="true"
      viewBox={narrow ? "66 -112 560 672" : "0 0 744 480"}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
    >
      <SceneDefs house={HOUSE} roof={ROOF} terrace={TERRACE} pool={POOL} rock={ROCK} />

      {/* sky + sea + headland */}
      <rect x="-90" y="-190" width="930" height="490" fill="url(#gm-sky)" />
      <rect x="-90" y="260" width="930" height="360" fill="url(#gm-sea)" />
      <rect x="-90" y="258" width="930" height="3" fill="oklch(84% 0.07 235 / 0.32)" />
      <Sparkle />
      <g filter="url(#gm-rough2)">
        <path d="M634 308 L674 288 L714 292 L744 300 L744 322 L658 320 Z" fill="oklch(52% 0.045 77)" />
        <path d="M658 320 L700 301 L744 307 L744 322 Z" fill="oklch(43% 0.04 74)" />
        <path d="M674 288 L696 296 L680 307 L660 301 Z" fill="oklch(74% 0.04 80)" />
        <path d="M692 294 L720 298 L706 310 L688 305 Z" fill="oklch(63% 0.042 78)" />
      </g>
      <Dabs cx={706} cy={298} rx={34} ry={9} n={70} rMin={1.6} rMax={4.2} colors={LEAF_DARK} />
      <rect x="628" y="282" width="118" height="42" filter="url(#gm-mottle-d)" opacity="0.5" />

      {/* curved plaster tower */}
      <path d={HOUSE} fill="url(#gm-plaster)" />
      <g clipPath="url(#gm-clip-house)">
        <rect x="16" y="-50" width="235" height="400" filter="url(#gm-mottle-d)" opacity="0.55" />
        <rect x="16" y="-50" width="235" height="400" filter="url(#gm-mottle-l)" opacity="0.5" />
        <rect x="16" y="-50" width="235" height="400" filter="url(#gm-speckle)" />
        <path d="M204 -20 L242 340 L196 340 Q208 150 192 10 Z" fill="oklch(64% 0.05 74 / 0.42)" filter="url(#gm-blur5)" />
        <path d="M24 60 Q90 10 170 2 L170 340 L24 340 Z" fill="oklch(98% 0.026 86 / 0.35)" filter="url(#gm-blur5)" />
        {/* disc cast shadow across the tower wall */}
        <path d="M30 168 Q130 196 242 178 L242 232 Q140 244 30 216 Z" fill="oklch(50% 0.05 72 / 0.34)" filter="url(#gm-blur5)" />
        <Dapple cx={96} cy={118} rx={60} ry={92} n={64} />
        <Dapple cx={158} cy={70} rx={46} ry={42} n={30} />
        <Dapple cx={120} cy={252} rx={52} ry={58} n={36} />
      </g>
      {/* slit window */}
      <path d="M184 94 L184 52 Q184 42 193 42 L198 42 Q204 42 204 54 L204 94 Z" fill="oklch(23% 0.03 68)" />
      <path d="M188 94 L188 54 Q188 47 193 47 L196 47 L196 94 Z" fill="oklch(44% 0.07 238)" />
      <path d="M201 94 L201 46 L204 50 L204 94 Z" fill="oklch(74% 0.045 76)" />

      {/* arched opening with modeled interior */}
      <path d="M104 340 L104 230 Q104 158 172 154 Q240 158 240 230 L240 340 Z" fill="url(#gm-interior)" />
      <path d="M152 326 L152 234 Q152 194 188 192 Q222 194 222 234 L222 326 Z" fill="url(#gm-glass)" />
      <Dabs cx={196} cy={260} rx={20} ry={37} n={170} rMin={1.1} rMax={3.1} colors={BOUG} opacity={0.88} />
      <Dabs cx={186} cy={232} rx={15} ry={24} n={40} rMin={1.6} rMax={4} colors={LEAF_DARK} />
      <path d="M100 340 L100 232 Q100 164 162 160 L162 340 Z" fill="oklch(48% 0.07 235 / 0.22)" />
      <path d="M108 340 L146 178 L162 176 L132 340 Z" fill="oklch(93% 0.04 222 / 0.36)" />
      <path d="M96 340 L232 340 L232 326 L96 326 Z" fill="oklch(56% 0.05 76 / 0.55)" />
      <g>
        <ellipse cx="140" cy="330" rx="44" ry="5" fill="oklch(18% 0.03 68 / 0.5)" filter="url(#gm-blur2)" />
        <path d="M102 308 Q102 293 116 293 L160 293 Q173 293 173 308 L173 326 L102 326 Z" fill="oklch(74% 0.04 80)" />
        <path d="M108 306 Q108 297 118 297 L132 297 L132 320 L108 320 Z" fill="oklch(84% 0.034 83)" />
        <path d="M136 306 Q136 297 146 297 L162 297 Q168 297 168 306 L168 320 L136 320 Z" fill="oklch(79% 0.038 82)" />
        <path d="M100 320 L176 320 L176 330 L100 330 Z" fill="oklch(66% 0.04 80)" />
        <path d="M180 314 L208 314 L212 330 L178 330 Z" fill="oklch(44% 0.05 72)" />
        <circle cx="194" cy="309" r="5" fill="oklch(72% 0.14 62)" />
      </g>
      <path d="M104 340 L104 230 Q104 158 172 154 Q240 158 240 230 L240 340" fill="none" stroke="oklch(21% 0.028 66)" strokeWidth="6" />
      <rect x="169" y="156" width="5" height="184" fill="oklch(21% 0.028 66)" />

      {/* roof disc merging into the tower: top surface, rim, shaded underside */}
      <path d="M70 196 Q240 224 430 196 Q330 238 190 232 Q100 226 70 196 Z" fill="oklch(42% 0.05 71 / 0.3)" filter="url(#gm-blur5)" />
      <path d={ROOF} fill="url(#gm-roof-under)" filter="url(#gm-rough2)" />
      <path d="M30 146 Q52 72 232 60 Q428 50 514 82 Q554 96 540 119 Q450 92 314 96 Q164 100 30 146 Z" fill="url(#gm-roof-top)" filter="url(#gm-rough2)" />
      <g clipPath="url(#gm-clip-roof)">
        <rect x="34" y="42" width="524" height="142" filter="url(#gm-mottle-d)" opacity="0.8" />
        <rect x="34" y="42" width="524" height="142" filter="url(#gm-mottle-l)" opacity="0.18" />
        <rect x="34" y="42" width="524" height="142" filter="url(#gm-speckle)" />
        <path d="M30 146 Q164 100 314 96 Q450 92 540 119 L540 148 Q434 116 302 118 Q164 122 30 162 Z" fill="oklch(44% 0.09 64 / 0.45)" filter="url(#gm-blur5)" />
        <path d="M30 146 L164 102 L210 104 L124 174 L44 168 Z" fill="oklch(45% 0.085 64 / 0.38)" filter="url(#gm-blur5)" />
        <Dapple cx={250} cy={134} rx={120} ry={28} n={64} tone="oklch(40% 0.054 70 / 0.44)" />
        <Dapple cx={360} cy={122} rx={90} ry={22} n={30} tone="oklch(54% 0.05 71 / 0.26)" />
        <Dapple cx={128} cy={96} rx={54} ry={24} n={26} />
      </g>
      <path d="M52 152 Q330 188 528 128" stroke="oklch(95% 0.04 80 / 0.65)" strokeWidth="5" fill="none" filter="url(#gm-blur2)" />
      <path d="M120 92 Q310 58 492 90" stroke="oklch(99% 0.02 87 / 0.8)" strokeWidth="4" fill="none" strokeLinecap="round" filter="url(#gm-blur2)" />
      <path d="M70 164 Q340 192 510 142" stroke="oklch(40% 0.052 70 / 0.5)" strokeWidth="5" fill="none" filter="url(#gm-blur2)" />
      {/* plaster fillet blending disc into tower */}
      <path d="M30 146 Q52 72 150 62 L168 172 Q92 172 46 162 Q30 156 30 146 Z" fill="url(#gm-plaster)" opacity="0.45" filter="url(#gm-blur5)" />
      <Dapple cx={110} cy={124} rx={58} ry={40} n={46} />

      {/* terrace slab: sunlit top, fascia, warm wedge underside */}
      <path d="M116 356 L300 352 L254 400 L142 402 Z" fill="oklch(70% 0.05 76)" />
      <path d="M214 358 L592 349 Q544 380 424 388 L282 390 Q232 380 214 358 Z" fill="url(#gm-wedge)" />
      <path d="M214 358 L592 349 L560 366 L260 374 Z" fill="oklch(62% 0.052 73 / 0.55)" filter="url(#gm-blur2)" />
      <path d={TERRACE} fill="url(#gm-plaster)" />
      <g clipPath="url(#gm-clip-terrace)">
        <rect x="48" y="316" width="602" height="56" filter="url(#gm-mottle-d)" opacity="0.42" />
        <rect x="48" y="316" width="602" height="56" filter="url(#gm-speckle)" />
        <Dapple cx={330} cy={342} rx={196} ry={15} n={42} tone="oklch(56% 0.05 72 / 0.3)" />
        <path d="M54 344 L644 333 L644 352 L54 362 Z" fill="oklch(72% 0.052 75 / 0.5)" />
      </g>
      <path d="M72 350 Q320 366 602 352" stroke="oklch(97% 0.026 86 / 0.65)" strokeWidth="3.5" fill="none" filter="url(#gm-blur1)" />

      <Umbrella />
      <Lounger x={276} />
      <Lounger x={402} />
      {/* stone side table with fruit bowl */}
      <path d="M374 310 L402 310 L400 334 L376 334 Z" fill="oklch(88% 0.036 83)" />
      <path d="M374 310 L388 310 L387 334 L376 334 Z" fill="oklch(95% 0.028 85)" />
      <path d="M374 310 L402 310 L401 316 L375 316 Z" fill="oklch(76% 0.04 81)" />
      <path d="M378 306 Q388 300 398 306 Q396 311 388 311 Q380 311 378 306 Z" fill="oklch(48% 0.06 66)" />
      <circle cx="389" cy="302" r="6" fill="oklch(77% 0.16 66)" />
      <circle cx="381" cy="305" r="4.4" fill="oklch(68% 0.19 46)" />
      <circle cx="396" cy="305" r="4.2" fill="oklch(73% 0.15 58)" />

      {/* terracotta pot with flowering shrub */}
      <ellipse cx="516" cy="337" rx="36" ry="5.5" fill="oklch(36% 0.05 70 / 0.32)" filter="url(#gm-blur2)" />
      <path d="M493 293 L539 293 L532 335 Q516 340 500 335 Z" fill="url(#gm-pot)" />
      <path d="M491 289 L541 289 L540 299 L492 299 Z" fill="oklch(63% 0.135 49)" />
      <path d="M501 301 L507 301 L504 334 L499 332 Z" fill="oklch(78% 0.12 54 / 0.55)" />
      <path d="M516 292 L512 268 M508 292 L498 272 M524 292 L534 274" stroke="oklch(34% 0.08 146)" strokeWidth="2.4" />
      <Dabs cx={516} cy={262} rx={37} ry={27} n={210} rMin={2.2} rMax={6.2} colors={LEAF_DARK} />
      <Dabs cx={516} cy={253} rx={35} ry={25} n={150} rMin={1.9} rMax={5.2} colors={LEAF_LITE} />
      <Dabs cx={516} cy={249} rx={39} ry={26} n={80} rMin={1.3} rMax={3.2} colors={["oklch(62% 0.2 8)", "oklch(70% 0.21 6)", "oklch(77% 0.18 4)"]} />

      {/* steps + foreground rocks */}
      <g>
        <path d="M46 352 L156 348 L156 362 L46 366 Z" fill="oklch(89% 0.04 82)" />
        <path d="M38 368 L156 364 L156 378 L38 382 Z" fill="oklch(85% 0.042 81)" />
        <path d="M30 384 L156 380 L156 396 L30 400 Z" fill="oklch(81% 0.044 80)" />
        <path d="M46 366 L156 362 L156 368 L46 372 Z M38 382 L156 378 L156 384 L38 388 Z" fill="oklch(56% 0.045 76)" />
        <rect x="28" y="344" width="130" height="58" filter="url(#gm-speckle)" />
        <Dapple cx={98} cy={372} rx={54} ry={20} n={24} />
      </g>
      <path d={ROCK} fill="oklch(74% 0.038 79)" filter="url(#gm-rough2)" />
      <g clipPath="url(#gm-clip-rock)">
        <path d="M0 402 L44 376 L60 420 L26 604 L0 604 Z" fill="oklch(52% 0.044 77)" />
        <path d="M6 362 L36 330 L54 368 L24 398 Z" fill="oklch(86% 0.034 82)" />
        <path d="M40 420 L66 404 L80 448 L52 520 L34 452 Z" fill="oklch(57% 0.042 78)" />
        <path d="M14 440 L44 424 L52 470 L22 492 Z" fill="oklch(80% 0.036 81)" />
        <rect x="0" y="300" width="98" height="304" filter="url(#gm-mottle-d)" opacity="0.65" />
        <rect x="0" y="300" width="98" height="304" filter="url(#gm-speckle)" />
        <path d="M12 380 L34 404 L22 438 M48 360 L40 396 L56 424 M18 470 L40 492" stroke="oklch(45% 0.04 74)" strokeWidth="2" fill="none" opacity="0.6" />
      </g>
      <Dabs cx={52} cy={330} rx={30} ry={24} n={110} rMin={2.1} rMax={5.8} colors={LEAF_DARK} />
      <Dabs cx={48} cy={319} rx={26} ry={18} n={76} rMin={1.7} rMax={4.4} colors={LEAF_LITE} />

      {/* bougainvillea cascading down the left wall */}
      <path d="M-8 -70 L56 -70 Q44 40 50 130 Q54 202 32 256 Q14 278 -8 268 Z" fill="oklch(29% 0.09 148)" filter="url(#gm-rough)" />
      <Dabs cx={18} cy={40} rx={35} ry={86} n={540} rMin={1.2} rMax={3.9} colors={BOUG} />
      <Dabs cx={27} cy={176} rx={30} ry={74} n={480} rMin={1.2} rMax={3.7} colors={BOUG} />
      <Dabs cx={20} cy={112} rx={30} ry={118} n={170} rMin={1.8} rMax={4.6} colors={LEAF_DARK} opacity={0.85} />
      <Dabs cx={14} cy={26} rx={27} ry={58} n={130} rMin={1.4} rMax={3.6} colors={["oklch(77% 0.18 344)", "oklch(83% 0.15 342)"]} />

      {/* gnarled pine, right: bent trunk, branches, clustered needle tufts */}
      <path d="M672 96 Q596 56 502 62 M686 128 Q612 96 530 104 M706 168 Q648 142 586 150 M658 64 Q600 30 526 38 M696 148 Q664 118 622 108" stroke="oklch(39% 0.065 62)" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M744 274 Q714 196 688 132 Q668 86 652 40 L674 30 Q702 94 726 152 Q739 188 744 214 Z" fill="url(#gm-bark)" />
      <path d="M688 132 Q668 86 652 40" stroke="oklch(70% 0.085 64)" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.8" />
      {bark}
      <Needles cx={508} cy={56} rx={62} ry={20} n={300} />
      <Needles cx={596} cy={38} rx={58} ry={19} n={280} />
      <Needles cx={684} cy={28} rx={64} ry={22} n={320} />
      <Needles cx={726} cy={78} rx={48} ry={20} n={220} />
      <Needles cx={612} cy={96} rx={46} ry={17} n={200} />
      <Needles cx={528} cy={98} rx={40} ry={15} n={150} len={12} />
      <Needles cx={590} cy={146} rx={42} ry={15} n={170} len={12} />
      <Needles cx={660} cy={122} rx={40} ry={15} n={150} len={12} />
      <Needles cx={700} cy={-10} rx={62} ry={20} n={220} len={12} />
      <Needles cx={612} cy={-20} rx={54} ry={17} n={160} len={11} />
      <Needles cx={470} cy={72} rx={34} ry={14} n={130} len={11} />

      {/* pool deck + infinity pool */}
      <path d="M0 604 L0 402 L104 396 L196 390 L58 604 Z" fill="oklch(87% 0.04 82)" />
      <path d="M0 446 L128 404 L196 390 L58 604 L0 604 Z" fill="oklch(79% 0.042 80)" />
      <path d="M8 470 L104 424 M20 520 L84 452" stroke="oklch(60% 0.044 78)" strokeWidth="2.4" opacity="0.75" />
      <path d="M0 430 L70 412 L120 430 L40 500 L0 510 Z" fill="oklch(58% 0.045 76 / 0.35)" filter="url(#gm-blur5)" />
      <rect x="0" y="388" width="200" height="216" filter="url(#gm-speckle)" />
      <path d={POOL} fill="url(#gm-pool)" />
      <g clipPath="url(#gm-clip-pool)">
        <ellipse cx="330" cy="432" rx="196" ry="36" fill="oklch(89% 0.08 192 / 0.5)" filter="url(#gm-blur5)" />
        <ellipse cx="584" cy="470" rx="176" ry="42" fill="oklch(44% 0.15 218 / 0.52)" filter="url(#gm-blur5)" />
        <ellipse cx="214" cy="486" rx="126" ry="34" fill="oklch(47% 0.145 212 / 0.46)" filter="url(#gm-blur5)" />
        <ellipse cx="470" cy="540" rx="200" ry="44" fill="oklch(42% 0.15 216 / 0.48)" filter="url(#gm-blur5)" />
        <Caustics />
        <path d="M196 392 L606 380 Q700 382 744 406 L744 426 Q684 398 602 396 L204 406 Z" fill="oklch(94% 0.05 196 / 0.5)" filter="url(#gm-blur2)" />
      </g>
      <path d="M606 380 Q700 382 744 406 L744 604 L696 604 Q714 420 606 380 Z" fill="oklch(39% 0.14 245 / 0.55)" />
      <path d="M196 392 L606 380" stroke="oklch(96% 0.04 194 / 0.85)" strokeWidth="2.5" />
      {/* shrubs below the terrace tip and at the pool edge */}
      <Dabs cx={560} cy={380} rx={44} ry={15} n={170} rMin={1.6} rMax={4.4} colors={LEAF_DARK} />
      <Dabs cx={632} cy={376} rx={40} ry={14} n={150} rMin={1.6} rMax={4.4} colors={LEAF_DARK} />
      <Dabs cx={596} cy={368} rx={52} ry={13} n={130} rMin={1.8} rMax={4.8} colors={LEAF_LITE} />
      <Dabs cx={726} cy={400} rx={30} ry={12} n={70} rMin={2} rMax={5} colors={LEAF_DARK} />
      <rect x="-90" y="-190" width="930" height="800" fill="url(#gm-sun)" />
      <rect x="-90" y="-190" width="930" height="800" filter="url(#gm-grain)" opacity="0.7" />
    </svg>
  );
}
