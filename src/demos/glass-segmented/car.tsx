import { speckle } from "./art";

/** Yellow vintage convertible, aerial front three-quarter: top deck, hood
 * plane, left flank and front fascia modeled as separate lit planes. */
export function Convertible() {
  return (
    <g transform="translate(-38 26) scale(1.13 0.93)">
      <defs>
        <linearGradient id="car-top" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="oklch(93% 0.14 97)" />
          <stop offset="0.6" stopColor="oklch(88% 0.155 94)" />
          <stop offset="1" stopColor="oklch(82% 0.16 91)" />
        </linearGradient>
        <linearGradient id="car-flank" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="oklch(87% 0.155 93)" />
          <stop offset="0.55" stopColor="oklch(80% 0.165 90)" />
          <stop offset="1" stopColor="oklch(66% 0.15 86)" />
        </linearGradient>
        <linearGradient id="car-nose" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor="oklch(89% 0.15 94)" />
          <stop offset="1" stopColor="oklch(72% 0.16 88)" />
        </linearGradient>
        <linearGradient id="car-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(88% 0.05 222)" />
          <stop offset="0.5" stopColor="oklch(68% 0.08 228)" />
          <stop offset="1" stopColor="oklch(52% 0.09 234)" />
        </linearGradient>
        <radialGradient id="car-lamp" cx="0.38" cy="0.34" r="0.85">
          <stop offset="0" stopColor="oklch(100% 0 0)" />
          <stop offset="0.55" stopColor="oklch(94% 0.035 96)" />
          <stop offset="1" stopColor="oklch(74% 0.05 88)" />
        </radialGradient>
        <filter id="car-soft"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>

      {/* cast shadow, thrown left/down like the reference sun */}
      <path d="M232 252 L392 232 L486 322 L452 356 L268 344 L214 292 Z"
        fill="oklch(15% 0.02 70)" opacity="0.5" filter="url(#car-soft)" />
      <ellipse cx="340" cy="338" rx="128" ry="20" fill="oklch(14% 0.02 70)" opacity="0.42" filter="url(#car-soft)" />

      {/* rear deck (top plane) + tail */}
      <path d="M238 214 C 246 198, 272 190, 306 192 L338 198 L318 226 L262 232 C 244 230, 234 224, 238 214 Z" fill="url(#car-top)" />
      <path d="M238 214 L262 232 L258 262 C 240 254, 230 236, 238 214 Z" fill="oklch(76% 0.16 89)" />
      <path d="M246 208 C 272 198, 306 196, 332 200" stroke="oklch(97% 0.09 98)" strokeWidth="3.4" fill="none" opacity="0.85" />
      <circle cx="244" cy="238" r="5" fill="oklch(56% 0.21 28)" stroke="oklch(84% 0.03 86)" strokeWidth="2" />

      {/* left flank */}
      <path d="M258 232 L318 226 L378 244 L408 298 L400 326 L312 330 L264 300 L256 262 Z" fill="url(#car-flank)" />
      <path d="M264 300 L312 330 L400 326 L398 312 L316 316 L276 290 Z" fill="oklch(58% 0.14 84)" opacity="0.75" />
      {/* door cut + handle + chrome spear */}
      <path d="M292 234 L352 244 L366 308 L306 314 L288 272 Z" fill="none" stroke="oklch(62% 0.15 87)" strokeWidth="2.4" opacity="0.8" />
      <rect x="330" y="254" width="20" height="5.5" rx="2.75" transform="rotate(9 340 257)" fill="oklch(90% 0.02 86)" />
      <path d="M262 262 C 310 262, 366 276, 404 300" stroke="oklch(92% 0.03 88)" strokeWidth="3.2" fill="none" opacity="0.9" />
      <path d="M262 266 C 310 266, 364 280, 402 303" stroke="oklch(60% 0.14 86)" strokeWidth="1.8" fill="none" opacity="0.7" />

      {/* cockpit opening, seats, dash */}
      <path d="M300 198 L368 204 L392 238 L378 252 L322 248 L296 224 Z" fill="oklch(30% 0.045 56)" />
      <path d="M306 206 L336 208 L344 232 L314 232 Z" fill="oklch(52% 0.13 40)" />
      <path d="M342 208 L370 212 L382 236 L352 236 Z" fill="oklch(46% 0.12 38)" />
      <path d="M306 206 L336 208 M342 208 L370 212" stroke="oklch(72% 0.12 48)" strokeWidth="3" />
      <path d="M368 226 L392 238 L384 250 L362 240 Z" fill="oklch(38% 0.05 58)" />

      {/* occupants */}
      <path d="M300 214 q 4 -20 20 -20 q 15 1 16 18 l -4 14 l -30 -2 Z" fill="oklch(96% 0.02 84)" />
      <circle cx="318" cy="186" r="10.5" fill="oklch(76% 0.085 54)" />
      <path d="M306 184 q 1 -13 13 -13 q 11 1 11 12 q -12 -6 -24 1 Z" fill="oklch(84% 0.15 90)" />
      <path d="M330 176 q 12 4 10 18 l -8 2 q 2 -12 -2 -20 Z" fill="oklch(78% 0.15 88)" />
      <rect x="311" y="184" width="14" height="5" rx="2.75" fill="oklch(20% 0.03 60)" />
      <path d="M340 210 q 6 -22 24 -21 q 17 1 18 20 l -5 16 l -35 -3 Z" fill="oklch(97% 0.012 88)" />
      <circle cx="362" cy="181" r="11" fill="oklch(70% 0.085 52)" />
      <path d="M350 179 q 0 -14 13 -14 q 12 0 12 12 q -13 -6 -25 2 Z" fill="oklch(27% 0.045 50)" />
      <rect x="355" y="179" width="15" height="5" rx="2.75" fill="oklch(20% 0.03 60)" />
      <path d="M374 202 q 18 4 26 16" stroke="oklch(70% 0.085 52)" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M348 206 q -8 10 -4 20" stroke="oklch(70% 0.085 52)" strokeWidth="7" fill="none" strokeLinecap="round" />
      {/* steering wheel */}
      <ellipse cx="392" cy="226" rx="17" ry="10" transform="rotate(24 392 226)" fill="none" stroke="oklch(24% 0.04 58)" strokeWidth="3.6" />
      <path d="M392 226 L404 238" stroke="oklch(24% 0.04 58)" strokeWidth="3.4" />

      {/* windshield, raked, chrome frame */}
      <path d="M358 202 L406 208 L430 244 L384 240 Z" fill="url(#car-glass)" opacity="0.94" />
      <path d="M366 205 L388 208 L402 238 L384 237 Z" fill="oklch(94% 0.03 220)" opacity="0.55" />
      <path d="M358 202 L406 208 L430 244 L384 240 Z" fill="none" stroke="oklch(90% 0.02 86)" strokeWidth="4" strokeLinejoin="round" />
      <path d="M382 204 L404 241" stroke="oklch(90% 0.02 86)" strokeWidth="2.6" opacity="0.8" />

      {/* hood top plane + centre crease + fender crowns */}
      <path d="M384 240 L430 244 L468 282 L452 300 L408 298 L378 252 Z" fill="url(#car-top)" />
      <path d="M402 246 L446 288" stroke="oklch(72% 0.15 89)" strokeWidth="2.6" opacity="0.85" />
      <path d="M390 244 C 420 252, 448 268, 462 284" stroke="oklch(97% 0.09 98)" strokeWidth="3.6" fill="none" opacity="0.8" />
      <path d="M378 252 C 368 276, 372 300, 390 316 L408 298 Z" fill="oklch(84% 0.16 91)" />
      <path d="M382 258 C 376 278, 380 298, 392 310" stroke="oklch(96% 0.1 97)" strokeWidth="3.4" fill="none" opacity="0.85" />

      {/* front fascia */}
      <path d="M408 298 L452 300 L468 282 L470 312 L448 334 L404 330 Z" fill="url(#car-nose)" />
      <path d="M404 330 L448 334 L470 312 L468 326 L446 344 L408 342 Z" fill="oklch(64% 0.15 86)" />
      {/* shield grille with vertical slats */}
      <path d="M430 292 L452 290 L446 328 L436 330 Z" fill="oklch(66% 0.03 84)" stroke="oklch(92% 0.02 88)" strokeWidth="2.6" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${434 + i * 4.6} 293 L${437 + i * 3.8} 327`} stroke="oklch(34% 0.03 78)" strokeWidth="2.2" />
      ))}
      {/* headlights in chrome buckets on the fender tips */}
      <circle cx="414" cy="296" r="14.5" fill="oklch(62% 0.04 82)" />
      <circle cx="414" cy="295" r="12" fill="url(#car-lamp)" />
      <circle cx="410" cy="290" r="4" fill="oklch(100% 0 0)" />
      <circle cx="462" cy="282" r="12.5" fill="oklch(62% 0.04 82)" />
      <circle cx="462" cy="281" r="10.2" fill="url(#car-lamp)" />
      <circle cx="458" cy="277" r="3.4" fill="oklch(100% 0 0)" />
      <circle cx="420" cy="318" r="4.6" fill="oklch(78% 0.16 66)" stroke="oklch(88% 0.03 86)" strokeWidth="1.8" />
      <circle cx="460" cy="306" r="4.2" fill="oklch(78% 0.16 66)" stroke="oklch(88% 0.03 86)" strokeWidth="1.8" />
      {/* chrome bumper + plate */}
      <path d="M396 334 C 424 342, 456 338, 476 320 L472 334 C 452 350, 420 352, 398 346 Z" fill="oklch(86% 0.02 86)" />
      <path d="M398 336 C 426 344, 454 340, 474 322" stroke="oklch(98% 0.01 90)" strokeWidth="3" fill="none" />
      <rect x="428" y="334" width="24" height="11" rx="2" transform="rotate(-4 440 340)" fill="oklch(96% 0.015 88)" stroke="oklch(50% 0.03 80)" strokeWidth="1.6" />

      {/* mirror */}
      <path d="M378 238 L368 226" stroke="oklch(80% 0.03 84)" strokeWidth="3" />
      <ellipse cx="366" cy="223" rx="8" ry="5.4" transform="rotate(-18 366 223)" fill="oklch(88% 0.02 86)" stroke="oklch(52% 0.03 80)" strokeWidth="1.8" />

      {/* wheel arches + modeled wheels */}
      <path d="M240 302 a34 34 0 0 1 62 -8 l -4 18 l -54 4 Z" fill="oklch(20% 0.03 70)" />
      <path d="M356 322 a40 40 0 0 1 74 -10 l -6 22 l -64 6 Z" fill="oklch(20% 0.03 70)" />
      {([[272, 304, 24], [392, 328, 28]] as const).map(([x, y, rad], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={rad * 0.92} ry={rad} fill="oklch(16% 0.015 70)" />
          <ellipse cx={x} cy={y} rx={rad * 0.74} ry={rad * 0.8} fill="none" stroke="oklch(34% 0.02 72)" strokeWidth="3" />
          <ellipse cx={x} cy={y} rx={rad * 0.52} ry={rad * 0.57} fill="oklch(82% 0.02 86)" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a}
              d={`M${x} ${y} L${x + Math.cos((a * Math.PI) / 180) * rad * 0.5} ${y + Math.sin((a * Math.PI) / 180) * rad * 0.55}`}
              stroke="oklch(48% 0.03 80)" strokeWidth="2.6" />
          ))}
          <circle cx={x} cy={y} r={rad * 0.2} fill="oklch(90% 0.02 88)" stroke="oklch(52% 0.03 80)" strokeWidth="2" />
          <path d={`M${x - rad * 0.7} ${y - rad * 0.62} a ${rad} ${rad} 0 0 1 ${rad * 0.9} ${-rad * 0.34}`}
            stroke="oklch(72% 0.03 84)" strokeWidth="3" fill="none" opacity="0.8" />
        </g>
      ))}
      <path d="M238 300 a36 36 0 0 1 66 -10 M354 320 a42 42 0 0 1 78 -12" fill="none"
        stroke="oklch(70% 0.15 88)" strokeWidth="3" opacity="0.8" />
      {speckle(401, 130, 238, 188, 472, 340, ["oklch(97% 0.09 98)", "oklch(66% 0.15 87)"], 1.5, 0.35)}
    </g>
  );
}
