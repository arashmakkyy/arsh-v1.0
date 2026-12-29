// Notebook feature scene for the morph-nav demo: blue notebook, pencil, glass.
import { Dabs, Grain, Strokes, seeded } from "./art";

/** Bright caustic web refracted through the glass onto the desk. */
function Caustics() {
  const rand = seeded(131);
  return (
    <g fill="none" strokeLinecap="round">
      {Array.from({ length: 34 }, (_, i) => {
        const y = 66 + rand() * 52;
        const x = 138 + rand() * 26;
        const w = 16 + rand() * 34;
        return <path key={i} d={`M${x} ${y} q${w / 2} ${-6 + rand() * 12} ${w} ${-3 + rand() * 8}`}
          stroke={["#ffffff", "#fff6da", "#f2e2b0"][Math.floor(rand() * 3)]}
          strokeWidth={0.8 + rand() * 1.5} opacity={0.28 + rand() * 0.42} />;
      })}
      {Array.from({ length: 18 }, (_, i) => {
        const x = 146 + rand() * 50;
        const y = 62 + rand() * 34;
        return <path key={`v${i}`} d={`M${x} ${y} q${-5 + rand() * 10} 14 ${-2 + rand() * 8} 30`}
          stroke="#ffffff" strokeWidth={0.7 + rand()} opacity={0.25 + rand() * 0.4} />;
      })}
    </g>
  );
}

export function NotebookScene() {
  return (
    <svg viewBox="0 0 202 126" className="block aspect-[202/126] w-full" role="img" aria-label="Blue notebook, pencil, and a glass of water in sunlight">
      <defs>
        <linearGradient id="mn-desk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9e0cc" /><stop offset="0.6" stopColor="#cfc0a4" /><stop offset="1" stopColor="#a8977a" />
        </linearGradient>
        <linearGradient id="mn-book" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2f63f2" /><stop offset="0.45" stopColor="#1a44b4" /><stop offset="1" stopColor="#0c2670" />
        </linearGradient>
        <linearGradient id="mn-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#eef6fa" /><stop offset="0.3" stopColor="#b9cdd8" />
          <stop offset="0.55" stopColor="#e8f2f6" /><stop offset="0.8" stopColor="#9db4c2" /><stop offset="1" stopColor="#d8e6ec" />
        </linearGradient>
      </defs>
      <rect width="202" height="126" fill="url(#mn-desk)" />
      <path d="M104 0 L202 0 L202 126 L158 126z" fill="#f6edd6" opacity="0.6" />
      <Strokes seed={53} n={70} x={0} y={0} w={202} h={126} colors={["#b7a582", "#efe6d0", "#97866c"]} len={13} o={0.14} ang={-16} />
      {/* caustic glow under glass */}
      <ellipse cx="172" cy="92" rx="34" ry="30" fill="#fff0c0" opacity="0.4" filter="url(#mn-c-soft)" />
      {/* notebook */}
      <g transform="rotate(-13 62 68)">
        <rect x="24" y="26" width="84" height="94" rx="5" fill="#4c4234" opacity="0.4" filter="url(#mn-c-soft)" transform="translate(6 7)" />
        <rect x="27" y="24" width="84" height="94" rx="5" fill="#efe6d0" />
        <path d="M30 112 h78 M30 115.5 h78" stroke="#c9bda2" strokeWidth="1.1" />
        <rect x="22" y="20" width="84" height="94" rx="5" fill="url(#mn-book)" />
        <rect x="22" y="20" width="8" height="94" rx="3" fill="#0c2670" opacity="0.85" />
        <path d="M33 24 q34 12 68 5" stroke="#8fb0ff" strokeWidth="8" opacity="0.3" fill="none" />
        <Strokes seed={57} n={120} x={25} y={23} w={78} h={88} colors={["#3d6bff", "#0d2c8a", "#5d84ff", "#123a9e"]} len={6} o={0.2} ang={32} />
        <rect x="94" y="20" width="3.4" height="94" fill="#081f5e" opacity="0.8" />
        <path d="M22 108 q42 8 84 2 l0 4 q-42 6-84-2z" fill="#081f5e" opacity="0.45" />
      </g>
      {/* leaf shadows across notebook + desk */}
      <g fill="#2c3a24" opacity="0.28" filter="url(#mn-c-soft)">
        <ellipse cx="34" cy="34" rx="17" ry="9" transform="rotate(-28 34 34)" />
        <ellipse cx="52" cy="52" rx="13" ry="7" transform="rotate(-20 52 52)" />
        <ellipse cx="26" cy="64" rx="11" ry="6" transform="rotate(-34 26 64)" />
        <ellipse cx="118" cy="20" rx="15" ry="7" transform="rotate(-24 118 20)" />
      </g>
      {/* pencil */}
      <path d="M126 34 L112 112" stroke="#4c4234" strokeWidth="5" opacity="0.3" filter="url(#mn-c-soft)" strokeLinecap="round" />
      <g transform="rotate(17 122 70)">
        <rect x="118" y="24" width="7.4" height="84" fill="#e07b24" />
        <rect x="118" y="24" width="2.5" height="84" fill="#f6b25e" />
        <rect x="123" y="24" width="2.4" height="84" fill="#b85a14" />
        <Strokes seed={59} n={26} x={118} y={26} w={7} h={80} colors={["#f2a24a", "#c96a1a"]} len={7} o={0.4} ang={90} />
        <path d="M118 108 h7.4 l-3.7 14z" fill="#ecd9b8" />
        <path d="M120 108 l1.7 9 M123.4 108 l-1.7 9" stroke="#c9a87a" strokeWidth="0.9" />
        <path d="M120.4 116.4 h2.6 l-1.3 5.6z" fill="#2c2c30" />
        <rect x="118" y="18" width="7.4" height="6.4" fill="#c9ccd2" />
        <path d="M118 20.2 h7.4 M118 22.4 h7.4" stroke="#8a8f98" strokeWidth="0.9" />
        <rect x="118" y="11" width="7.4" height="7.4" rx="2" fill="#c9556b" />
        <rect x="118" y="11" width="2.5" height="7.4" rx="1" fill="#e08a9c" />
      </g>
      {/* glass of water */}
      <ellipse cx="174" cy="60" rx="27" ry="7" fill="#8f8271" opacity="0.45" filter="url(#mn-c-soft)" />
      <path d="M151 6 h45 l-5.4 50 q-17 7.4-34.2 0z" fill="url(#mn-glass)" opacity="0.78" />
      <path d="M151 6 h45 l-5.4 50 q-17 7.4-34.2 0z" fill="none" stroke="#7e97a6" strokeWidth="1.4" opacity="0.7" />
      <path d="M153.4 20 h40.4 l-1.2 12 H154.6z" fill="#f4fafc" opacity="0.75" />
      <ellipse cx="173.5" cy="7" rx="22.5" ry="5" fill="#eef6fa" opacity="0.9" />
      <ellipse cx="173.5" cy="7" rx="18" ry="3.6" fill="#c3d8e2" opacity="0.9" />
      <ellipse cx="168" cy="6.2" rx="8" ry="1.8" fill="#ffffff" opacity="0.95" />
      <path d="M157 12 q-2.4 24 2.6 42 M190 12 q2.4 24-2.6 42" stroke="#ffffff" strokeWidth="3.2" opacity="0.8" fill="none" strokeLinecap="round" />
      <path d="M164 14 q-1.4 20 1.4 36 M182 14 q1.4 20-1.4 36" stroke="#8fa9b8" strokeWidth="1.8" opacity="0.65" fill="none" />
      <path d="M156.4 50 q17 7 34.2 0 l-0.8 7 q-16.4 6.6-32.6 0z" fill="#d8e6ec" opacity="0.85" />
      <Dabs seed={61} n={30} x={156} y={14} w={34} h={38} colors={["#ffffff", "#b9cdd8"]} r={1.7} o={0.5} />
      <Caustics />
      <Dabs seed={67} n={70} x={0} y={0} w={202} h={126} colors={["#ffffff", "#8a7f6a"]} r={3.2} o={0.08} />
      <Grain id="mn-c" seed={9} />
    </svg>
  );
}
