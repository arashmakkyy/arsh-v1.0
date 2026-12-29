/** SVG gradients, filters and clips for the pool-house demo scene. */
export function SceneDefs({ house, roof, terrace, pool, rock }: {
  house: string; roof: string; terrace: string; pool: string; rock: string;
}) {
  return (
    <defs>
<linearGradient id="gm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="oklch(48% 0.175 261)" /><stop offset="0.62" stopColor="oklch(56% 0.155 253)" /><stop offset="1" stopColor="oklch(61% 0.13 246)" /></linearGradient>
<linearGradient id="gm-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="oklch(54% 0.15 250)" /><stop offset="0.35" stopColor="oklch(45% 0.155 254)" /><stop offset="1" stopColor="oklch(37% 0.14 257)" /></linearGradient>
<linearGradient id="gm-pool" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor="oklch(74% 0.125 195)" /><stop offset="0.45" stopColor="oklch(60% 0.145 202)" /><stop offset="1" stopColor="oklch(45% 0.14 214)" /></linearGradient>
<linearGradient id="gm-plaster" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="oklch(96% 0.032 84)" /><stop offset="0.55" stopColor="oklch(90% 0.05 79)" /><stop offset="1" stopColor="oklch(80% 0.058 73)" /></linearGradient>
<linearGradient id="gm-roof-top" x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stopColor="oklch(97% 0.028 85)" /><stop offset="0.6" stopColor="oklch(91% 0.042 80)" /><stop offset="1" stopColor="oklch(83% 0.05 76)" /></linearGradient>
<linearGradient id="gm-roof-under" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stopColor="oklch(56% 0.105 63)" /><stop offset="0.5" stopColor="oklch(64% 0.11 65)" /><stop offset="0.85" stopColor="oklch(72% 0.1 68)" /><stop offset="1" stopColor="oklch(66% 0.095 66)" /></linearGradient>
<linearGradient id="gm-wedge" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="oklch(58% 0.055 73)" /><stop offset="1" stopColor="oklch(38% 0.046 71)" /></linearGradient>
<linearGradient id="gm-interior" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="oklch(38% 0.04 72)" /><stop offset="0.6" stopColor="oklch(26% 0.032 70)" /><stop offset="1" stopColor="oklch(44% 0.05 74)" /></linearGradient>
<linearGradient id="gm-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="oklch(56% 0.09 234)" /><stop offset="0.55" stopColor="oklch(36% 0.08 239)" /><stop offset="1" stopColor="oklch(29% 0.06 242)" /></linearGradient>
<linearGradient id="gm-pot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="oklch(68% 0.13 50)" /><stop offset="0.45" stopColor="oklch(58% 0.14 47)" /><stop offset="1" stopColor="oklch(42% 0.12 44)" /></linearGradient>
<linearGradient id="gm-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="oklch(58% 0.09 60)" /><stop offset="1" stopColor="oklch(42% 0.08 58)" /></linearGradient>
<linearGradient id="gm-cushion" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="oklch(92% 0.032 85)" /><stop offset="1" stopColor="oklch(79% 0.044 81)" /></linearGradient>
<linearGradient id="gm-towel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="oklch(68% 0.19 44)" /><stop offset="1" stopColor="oklch(54% 0.19 41)" /></linearGradient>
<linearGradient id="gm-bark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="oklch(62% 0.08 62)" /><stop offset="0.5" stopColor="oklch(44% 0.07 62)" /><stop offset="1" stopColor="oklch(30% 0.055 62)" /></linearGradient>
<linearGradient id="gm-sun" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor="oklch(98% 0.05 90 / 0.16)" /><stop offset="0.55" stopColor="oklch(98% 0.05 90 / 0)" /></linearGradient>
<filter id="gm-blur1" x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation="1.1" /></filter>
<filter id="gm-blur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6" /></filter>
<filter id="gm-blur5" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
<filter id="gm-rough" x="-6%" y="-6%" width="112%" height="112%">
  <feTurbulence type="fractalNoise" baseFrequency="0.016 0.03" numOctaves="3" seed="7" result="n" />
  <feDisplacementMap in="SourceGraphic" in2="n" scale="9" />
</filter>
<filter id="gm-rough2" x="-6%" y="-6%" width="112%" height="112%">
  <feTurbulence type="fractalNoise" baseFrequency="0.03 0.05" numOctaves="3" seed="13" result="n" />
  <feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" />
</filter>
<filter id="gm-mottle-d">
  <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="4" seed="5" result="n" />
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.32  0 0 0 0 0.24  0 0 0 0 0.14  0.9 0.9 0.9 0 -1.15" />
</filter>
<filter id="gm-mottle-l">
  <feTurbulence type="fractalNoise" baseFrequency="0.014 0.022" numOctaves="4" seed="9" result="n" />
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 0.96  0 0 0 0 0.86  0.85 0.85 0.85 0 -1.2" />
</filter>
<filter id="gm-speckle">
  <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="2" seed="3" result="n" />
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.23  0 0 0 0 0.13  0 0 0 0.16 0" />
</filter>
<filter id="gm-grain">
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.07 0" />
</filter>
<clipPath id="gm-clip-house"><path d={house} /></clipPath>
<clipPath id="gm-clip-roof"><path d={roof} /></clipPath>
<clipPath id="gm-clip-terrace"><path d={terrace} /></clipPath>
<clipPath id="gm-clip-pool"><path d={pool} /></clipPath>
<clipPath id="gm-clip-rock"><path d={rock} /></clipPath>
    </defs>
  );
}
