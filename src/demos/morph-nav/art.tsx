// Painterly procedural feature artwork for the morph-nav demo scenes.
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function Dabs({ seed, n, x, y, w, h, colors, r = 3, o = 0.16 }: {
  seed: number; n: number; x: number; y: number; w: number; h: number;
  colors: string[]; r?: number; o?: number;
}) {
  const rand = seeded(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <ellipse key={i} cx={x + rand() * w} cy={y + rand() * h}
          rx={r * (0.5 + rand())} ry={r * 0.45 * (0.5 + rand())}
          fill={colors[Math.floor(rand() * colors.length)]}
          opacity={o * (0.5 + rand())}
          transform={`rotate(${-24 + rand() * 48} ${x} ${y})`} />
      ))}
    </g>
  );
}

/** Short directional brush strokes inside a box. */
export function Strokes({ seed, n, x, y, w, h, colors, len = 7, o = 0.2, ang = 0 }: {
  seed: number; n: number; x: number; y: number; w: number; h: number;
  colors: string[]; len?: number; o?: number; ang?: number;
}) {
  const rand = seeded(seed);
  return (
    <g strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const sx = x + rand() * w, sy = y + rand() * h;
        const a = ((ang + (rand() - 0.5) * 36) * Math.PI) / 180;
        const l = len * (0.5 + rand());
        return <line key={i} x1={sx} y1={sy} x2={sx + Math.cos(a) * l} y2={sy + Math.sin(a) * l}
          stroke={colors[Math.floor(rand() * colors.length)]}
          strokeWidth={0.7 + rand() * 1.1} opacity={o * (0.5 + rand())} />;
      })}
    </g>
  );
}

export function Grain({ id, seed = 7 }: { id: string; seed?: number }) {
  return (
    <>
      <filter id={`${id}-grain`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.6 0.6 0.6 0 0" />
      </filter>
      <filter id={`${id}-soft`} x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <rect width="202" height="126" filter={`url(#${id}-grain)`} opacity="0.09" />
    </>
  );
}

export function BrandMark() {
  return (
    <svg viewBox="0 0 26 26" className="size-full" aria-hidden="true">
      <path d="M14.5 2.5h9L15 11h-9z" fill="var(--accent)" />
      <path d="M11 15h9l-8.5 8.5h-9z" fill="var(--accent)" opacity="0.82" />
    </svg>
  );
}

/** Yellow blossom spray fanning from a vase mouth at (cx, cy). */
function Blossom({ cx, cy }: { cx: number; cy: number }) {
  const rand = seeded(97);
  const stems = Array.from({ length: 15 }, (_, i) => {
    const spread = (i / 14 - 0.5) * 2;
    const tx = cx + spread * 34 + (rand() - 0.5) * 8;
    const ty = cy - 30 - Math.abs(1 - Math.abs(spread)) * 14 + rand() * 10;
    const mx = cx + spread * 14, my = cy - 16;
    const dots = Array.from({ length: 26 }, (_, j) => {
      const t = 0.25 + (j / 26) * 0.75;
      const px = (1 - t) * (1 - t) * cx + 2 * (1 - t) * t * mx + t * t * tx + (rand() - 0.5) * 7;
      const py = (1 - t) * (1 - t) * cy + 2 * (1 - t) * t * my + t * t * ty + (rand() - 0.5) * 6;
      return <circle key={j} cx={px} cy={py} r={0.7 + rand() * 1.3}
        fill={["#e8c84a", "#d9a92e", "#f2dd8a", "#c98f1d"][Math.floor(rand() * 4)]}
        opacity={0.55 + rand() * 0.45} />;
    });
    return (
      <g key={i}>
        <path d={`M${cx} ${cy} Q${mx} ${my} ${tx} ${ty}`} stroke="#8a6d2a" strokeWidth="0.8" fill="none" opacity="0.8" />
        {dots}
      </g>
    );
  });
  return <g>{stems}</g>;
}

export function InteriorScene() {
  return (
    <svg viewBox="0 0 202 126" className="block aspect-[202/126] w-full" role="img" aria-label="Sunlit studio interior with a steel desk and blue chair">
      <defs>
        <linearGradient id="mn-wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#efe8da" /><stop offset="0.55" stopColor="#ddd3bf" /><stop offset="1" stopColor="#b3a58c" />
        </linearGradient>
        <linearGradient id="mn-panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1d49c9" /><stop offset="0.5" stopColor="#12349e" /><stop offset="1" stopColor="#0a2170" />
        </linearGradient>
        <linearGradient id="mn-steel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a463e" /><stop offset="0.18" stopColor="#a89f8c" /><stop offset="0.34" stopColor="#5d594f" />
          <stop offset="0.52" stopColor="#c9c0aa" /><stop offset="0.68" stopColor="#57534a" /><stop offset="0.85" stopColor="#9c9482" /><stop offset="1" stopColor="#6e6a60" />
        </linearGradient>
        <linearGradient id="mn-steel-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4efe2" /><stop offset="0.5" stopColor="#b9b2a2" /><stop offset="1" stopColor="#7c7668" />
        </linearGradient>
        <linearGradient id="mn-chair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4d7dff" /><stop offset="0.4" stopColor="#1d49e0" /><stop offset="1" stopColor="#0a2391" />
        </linearGradient>
        <linearGradient id="mn-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8cbb2" /><stop offset="1" stopColor="#97866c" />
        </linearGradient>
      </defs>
      <rect width="202" height="126" fill="url(#mn-wall)" />
      <Dabs seed={13} n={70} x={0} y={0} w={202} h={80} colors={["#ffffff", "#c9bda2", "#a8987c"]} r={4} o={0.12} />
      {/* blue wall panel + blossom vase */}
      <rect x="17" y="0" width="79" height="53" fill="url(#mn-panel)" />
      <rect x="17" y="0" width="79" height="53" fill="#081f6e" opacity="0.25" />
      <Strokes seed={17} n={60} x={19} y={2} w={75} h={49} colors={["#2b5cff", "#0d2c8a", "#3d6bff"]} len={9} o={0.16} ang={24} />
      <Blossom cx={57} cy={44} />
      <path d="M51 44 h12 l-1.6 13 q-4.4 2-8.8 0z" fill="#cfdde6" opacity="0.5" />
      <path d="M53.5 45 q-1 6 0.6 11 M60.5 45 q1 6-0.6 11" stroke="#ffffff" strokeWidth="1.6" opacity="0.7" fill="none" />
      <path d="M54 44 l1.5 12 M57 44 v13 M60 44 l-1.5 12" stroke="#7a5f22" strokeWidth="0.9" opacity="0.8" />
      {/* window light + mullion shadows, right wall */}
      <path d="M96 0 h86 v78 L118 92 L96 60z" fill="#f8f2e0" opacity="0.75" />
      <g fill="#8d8271" opacity="0.4" filter="url(#mn-a-soft)">
        <path d="M118 0 h7 L96 62 h-7z" /><path d="M146 0 h6 L118 74 h-6z" />
        <path d="M96 26 L182 8 v7 L96 34z" /><path d="M104 58 L182 38 v6 L110 68z" />
      </g>
      <Dabs seed={19} n={46} x={104} y={2} w={76} h={66} colors={["#ffffff", "#e8dfc8", "#b7ab92"]} r={3.4} o={0.2} />
      {/* concrete column, far right */}
      <rect x="182" y="0" width="20" height="86" fill="#b8ab94" />
      <Dabs seed={29} n={70} x={182} y={0} w={20} h={84} colors={["#d6cbb4", "#978a72", "#7d7260"]} r={2.2} o={0.35} />
      <path d="M196 0 v86" stroke="#5d574c" strokeWidth="2.4" opacity="0.7" />
      <path d="M182 30 L202 18 M182 58 L202 46" stroke="#5d574c" strokeWidth="2" opacity="0.45" />
      {/* floor */}
      <path d="M0 96 L120 84 L202 92 L202 126 L0 126z" fill="url(#mn-floor)" />
      <path d="M8 126 L66 92 h16 L34 126z M58 126 L104 90 h13 L84 126z" fill="#fff3d4" opacity="0.4" />
      <Strokes seed={31} n={50} x={0} y={94} w={150} h={30} colors={["#8a7a5e", "#e6dbc2", "#6e6152"]} len={11} o={0.18} ang={-8} />
      {/* steel credenza */}
      <path d="M14 58 L122 52 L130 58 L22 64z" fill="url(#mn-steel-top)" />
      <rect x="14" y="58" width="108" height="38" fill="url(#mn-steel)" />
      <rect x="14" y="58" width="108" height="38" fill="#3f3b33" opacity="0.22" />
      <path d="M20 58 h16 v38 H20z M84 58 h13 v38 H84z" fill="#ffffff" opacity="0.28" />
      <Strokes seed={37} n={130} x={16} y={60} w={104} h={34} colors={["#ffffff", "#6e6a60", "#d6d0c2", "#57534a"]} len={6} o={0.22} ang={90} />
      <path d="M14 58 h108 M68 58 v38" stroke="#4c463c" strokeWidth="1" opacity="0.5" />
      <path d="M14 96 h108 l6 7 H20z" fill="#4c463c" opacity="0.4" filter="url(#mn-a-soft)" />
      <ellipse cx="86" cy="54" rx="10" ry="3.4" fill="#8a8578" />
      <path d="M76 53 q10 7 20 0 q-2 6-10 6 q-8 0-10-6z" fill="url(#mn-steel)" />
      <ellipse cx="86" cy="52.6" rx="7" ry="2" fill="#efe8d8" opacity="0.85" />
      {/* foreground steel desk */}
      <path d="M76 82 L202 72 L202 82 L88 92z" fill="url(#mn-steel-top)" />
      <path d="M76 82 L88 92 L88 104 L76 96z" fill="#5d594f" />
      <path d="M88 92 L202 82 L202 90 L88 100z" fill="url(#mn-steel)" />
      <Strokes seed={41} n={80} x={90} y={84} w={108} h={13} colors={["#ffffff", "#6e6a60", "#e3dccb"]} len={7} o={0.25} ang={-4} />
      <path d="M168 90 L202 87 L202 126 L172 126z" fill="#a79d89" />
      <Strokes seed={43} n={44} x={170} y={92} w={30} h={32} colors={["#c9bfa8", "#857a66", "#6e6152"]} len={8} o={0.22} ang={90} />
      <path d="M88 100 L168 93 L172 126 L96 126z" fill="#2e2b25" opacity="0.72" />
      {/* book stack + lamp on desk */}
      <g transform="rotate(-2 122 78)">
        <rect x="108" y="74" width="30" height="5" rx="1" fill="#e8dfc8" />
        <rect x="110" y="70" width="26" height="4.6" rx="1" fill="#cbbfa2" />
        <path d="M110 72.3 h26 M108 76.5 h30" stroke="#978a72" strokeWidth="0.8" />
      </g>
      <ellipse cx="176" cy="76" rx="9" ry="2.6" fill="#57534a" />
      <path d="M176 76 L178 52 L146 36" stroke="#6e6a60" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M176 75 L178 52 L147 37" stroke="#d6d0c2" strokeWidth="0.9" fill="none" />
      <g transform="rotate(38 142 34)">
        <rect x="134" y="24" width="14" height="19" rx="2" fill="url(#mn-steel)" />
        <ellipse cx="141" cy="43" rx="7" ry="2.4" fill="#fff3cf" />
      </g>
      {/* blue chair, bottom right + seat sliver */}
      <path d="M118 126 q16-9 44-8 l-3 8z" fill="url(#mn-chair)" />
      <path d="M202 74 q-20 2-26 20 q-5 16 2 32 h24z" fill="url(#mn-chair)" />
      <path d="M202 84 q-12 3-16 15 q-3 11 2 22" stroke="#8fb0ff" strokeWidth="2.6" fill="none" opacity="0.8" />
      <path d="M196 96 q-7 12-4 26" stroke="#0a2391" strokeWidth="3" fill="none" opacity="0.6" />
      <Dabs seed={47} n={90} x={0} y={0} w={202} h={126} colors={["#ffffff", "#8a7f6a"]} r={3.2} o={0.08} />
      <Grain id="mn-a" seed={3} />
    </svg>
  );
}
