export interface OrbPalette {
  name: string;
  base: string;
  glow: string;
  rim: string;
  deep: string;
}

export const ORBS: OrbPalette[] = [
  { name: "Iris", base: "#5b8def", glow: "#f2c894", rim: "#c98d5f", deep: "#2f5fd0" },
  { name: "Sunset", base: "#63d8b4", glow: "#cdeea0", rim: "#1fae94", deep: "#159a86" },
  { name: "Lagoon", base: "#e85aa8", glow: "#57d8e8", rim: "#b03fd0", deep: "#a83fd0" },
  { name: "Pearl", base: "#9a7ef0", glow: "#b8e8f2", rim: "#7a5fe0", deep: "#6a48c8" },
  { name: "Orchid", base: "#3f6fe8", glow: "#7fd8f2", rim: "#2a3fb8", deep: "#1e2fa0" },
  { name: "Dawn", base: "#4fc4c8", glow: "#f2a8d8", rim: "#e88ac4", deep: "#2a8aa8" },
];

let uid = 0;

export function Orb({ palette, size, fluid }: { palette: OrbPalette; size: number; fluid?: boolean }) {
  const id = `orb-${palette.name}-${++uid}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden
      className={fluid ? "block h-full w-full rounded-full" : "block shrink-0 rounded-full"}
    >
      <defs>
        <radialGradient id={`${id}-base`} cx="38%" cy="34%" r="78%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="22%" stopColor={palette.base} />
          <stop offset="72%" stopColor={palette.deep} />
          <stop offset="100%" stopColor={palette.rim} />
        </radialGradient>
        <radialGradient id={`${id}-glow`} cx="78%" cy="72%" r="55%">
          <stop offset="0%" stopColor={palette.glow} stopOpacity="0.95" />
          <stop offset="60%" stopColor={palette.glow} stopOpacity="0.35" />
          <stop offset="100%" stopColor={palette.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-shade`} cx="50%" cy="108%" r="72%">
          <stop offset="55%" stopColor="#1b1440" stopOpacity="0" />
          <stop offset="100%" stopColor="#1b1440" stopOpacity="0.32" />
        </radialGradient>
        <filter id={`${id}-blur`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4" /></filter>
        <clipPath id={`${id}-clip`}>
          <circle cx="50" cy="50" r="49" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <circle cx="50" cy="50" r="49" fill={`url(#${id}-base)`} />
        <circle cx="50" cy="50" r="49" fill={`url(#${id}-glow)`} />
        <ellipse cx="30" cy="24" rx="22" ry="12" fill="#ffffff" opacity="0.26" filter={`url(#${id}-blur)`} transform="rotate(-24 30 24)" />
        <ellipse cx="28" cy="52" rx="9" ry="30" fill={palette.glow} opacity="0.3" filter={`url(#${id}-blur)`} transform="rotate(10 28 52)" />
        <ellipse cx="72" cy="80" rx="30" ry="12" fill={palette.rim} opacity="0.55" transform="rotate(-18 72 80)" />
        <circle cx="50" cy="50" r="49" fill={`url(#${id}-shade)`} />
        <path d="M14 78 Q50 98 86 78" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2.4" />
      </g>
      <circle cx="50" cy="50" r="48.4" fill="none" stroke={palette.deep} strokeOpacity="0.35" strokeWidth="1.2" />
    </svg>
  );
}
