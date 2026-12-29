/** Painterly demo artwork: iridescent orb avatars and photo attachments. */

/** Plain receipt mark: outline, two short lines, zigzag foot. */
export function ReceiptIcon() {
  return (
    <svg width="17" height="19" viewBox="0 0 17 19" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2.5 17.5v-14A1.5 1.5 0 0 1 4 2h9a1.5 1.5 0 0 1 1.5 1.5v14l-2-1.6-2 1.6-2-1.6-2 1.6-2-1.6z" />
      <path d="M5.5 6h6M5.5 9.5h4" />
    </svg>
  );
}

export function Orb({ hueA, hueB, seed }: { hueA: number; hueB: number; seed: string }) {
  const id = `orb-${seed}`;
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
      <defs>
        <radialGradient id={`${id}-base`} cx="42%" cy="38%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="34%" stopColor={`oklch(88% 0.09 ${hueA})`} />
          <stop offset="72%" stopColor={`oklch(66% 0.18 ${hueA})`} />
          <stop offset="100%" stopColor={`oklch(48% 0.19 ${hueB})`} />
        </radialGradient>
        <filter id={`${id}-soft`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <clipPath id={`${id}-clip`}>
          <circle cx="16" cy="16" r="15.4" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect width="32" height="32" fill={`url(#${id}-base)`} />
        <ellipse cx="25" cy="9" rx="11" ry="8" fill={`oklch(60% 0.2 ${hueB})`} opacity="0.85" filter={`url(#${id}-soft)`} />
        <ellipse cx="6" cy="25" rx="10" ry="8" fill={`oklch(64% 0.18 ${hueA})`} opacity="0.8" filter={`url(#${id}-soft)`} />
        <ellipse cx="13" cy="11" rx="7" ry="5" fill="#ffffff" opacity="0.7" filter={`url(#${id}-soft)`} />
        <path d="M7 27a13 13 0 0 0 18-3" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.55" strokeLinecap="round" />
        <rect x="10.5" y="3" width="2.4" height="17" rx="1.2" fill="#ffffff" opacity="0.35" filter={`url(#${id}-soft)`} />
      </g>
      <circle cx="16" cy="16" r="15.4" fill="none" stroke={`oklch(55% 0.12 ${hueB})`} strokeOpacity="0.45" />
      <circle cx="16" cy="16" r="14.6" fill="none" stroke="#ffffff" strokeOpacity="0.5" />
    </svg>
  );
}

function Grain({ id }: { id: string }) {
  return (
    <>
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.6 0.6 0.6 0 0" />
      </filter>
      <rect width="240" height="180" filter={`url(#${id})`} opacity="0.07" />
    </>
  );
}

/** Cobalt sling chair in a sunlit walnut living room. */
export function ChairPhoto() {
  return (
    <svg viewBox="0 0 240 180" className="block h-[180px] w-[240px]" role="img" aria-label="A cobalt sling chair in a sunlit walnut living room">
      <defs>
        <linearGradient id="chair-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8dcc8" /><stop offset="70%" stopColor="#cbb493" /><stop offset="100%" stopColor="#a98a64" />
        </linearGradient>
        <linearGradient id="chair-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8a6544" /><stop offset="100%" stopColor="#5d3f27" />
        </linearGradient>
        <linearGradient id="chair-fabric" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b6fe0" /><stop offset="55%" stopColor="#1d46b8" /><stop offset="100%" stopColor="#122f7d" />
        </linearGradient>
        <radialGradient id="chair-sun" cx="78%" cy="18%" r="65%">
          <stop offset="0%" stopColor="#fff3d6" stopOpacity="0.95" /><stop offset="100%" stopColor="#fff3d6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="128" fill="url(#chair-wall)" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={i * 28} y="0" width="2" height="128" fill="#9a7c58" opacity="0.35" />
      ))}
      <rect x="158" y="14" width="64" height="92" fill="#f4e7cd" opacity="0.85" />
      <rect x="158" y="14" width="64" height="92" fill="none" stroke="#7d5f3d" strokeWidth="3" />
      <path d="M158 60h64M190 14v92" stroke="#7d5f3d" strokeWidth="2" />
      <rect y="128" width="240" height="52" fill="url(#chair-floor)" />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M0 ${136 + i * 8}h240`} stroke="#4a3018" strokeWidth="1" opacity="0.4" />
      ))}
      <ellipse cx="104" cy="162" rx="66" ry="9" fill="#2e1c0d" opacity="0.45" />
      <path d="M52 158 74 66l10 2-16 90zM156 158l-20-90-10 2 14 88z" fill="#6e4a2c" />
      <path d="M62 70q42-14 84 0l-6 34q-36 12-72 0z" fill="url(#chair-fabric)" />
      <path d="M68 104q36 12 72 0l8 30q-44 14-88 0z" fill="url(#chair-fabric)" opacity="0.92" />
      <path d="M62 70q42-14 84 0" fill="none" stroke="#8fb2ff" strokeWidth="3" opacity="0.8" />
      <path d="M74 76q30-9 60 0M76 112q28 9 56 0" fill="none" stroke="#0d2560" strokeWidth="2" opacity="0.5" />
      <rect width="240" height="180" fill="url(#chair-sun)" />
      <Grain id="chair-grain" />
    </svg>
  );
}

/** Redwood house above the Big Sur coast. */
export function CoastPhoto() {
  return (
    <svg viewBox="0 0 240 180" className="block h-[180px] w-[240px]" role="img" aria-label="A redwood house above the Big Sur coast">
      <defs>
        <linearGradient id="coast-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bcd6e8" /><stop offset="60%" stopColor="#e9d9bd" /><stop offset="100%" stopColor="#f2c99a" />
        </linearGradient>
        <linearGradient id="coast-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d7ea6" /><stop offset="100%" stopColor="#17486b" />
        </linearGradient>
        <linearGradient id="coast-hill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a98a5e" /><stop offset="100%" stopColor="#6d5133" />
        </linearGradient>
      </defs>
      <rect width="240" height="180" fill="url(#coast-sky)" />
      <path d="M60 92 150 34l90 34v40H60z" fill="#8d9aa4" opacity="0.55" />
      <path d="M96 100 196 44l44 22v44H96z" fill="#7c8b96" opacity="0.6" />
      <rect x="128" y="108" width="112" height="72" fill="url(#coast-sea)" />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${136 + i * 6} ${122 + i * 8}q14-5 28 0t28 0`} fill="none" stroke="#dceef7" strokeWidth="1.6" opacity="0.65" />
      ))}
      <path d="M0 180V96l70-18 62 30 34 40 14 32z" fill="url(#coast-hill)" />
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={(i * 37) % 150} cy={104 + ((i * 23) % 66)} r={2 + (i % 3)} fill={i % 3 ? "#7d5f38" : "#b59a68"} opacity="0.7" />
      ))}
      <path d="M18 108q30-8 62 2l-4 10H24z" fill="#5d4026" />
      <rect x="34" y="96" width="66" height="16" fill="#8a5a34" />
      <rect x="58" y="97" width="40" height="14" fill="#f7c873" opacity="0.9" />
      <path d="M58 97v14M72 97v14M86 97v14" stroke="#5d4026" strokeWidth="1.6" />
      <rect x="40" y="84" width="10" height="13" fill="#cbb493" />
      <path d="M8 180q6-58 26-84l7 3q-16 30-20 81z" fill="#6b4a2e" />
      <path d="M34 96q40-30 96-26-34 16-70 24zM30 104q52-18 104-8-44 10-82 14z" fill="#33513c" opacity="0.92" />
      <path d="M128 128q18 4 30 16-16 2-30-4z" fill="#ffffff" opacity="0.75" />
      <Grain id="coast-grain" />
    </svg>
  );
}
