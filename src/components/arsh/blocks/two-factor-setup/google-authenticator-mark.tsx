// Google Authenticator mark, harvested from the reference DOM (2026-12-30).
// Item-local pending promotion to lib/brand-icons (coordinator-owned).
// Trademarks belong to their respective owners; use for identification only.

const SPOKES: Array<[number, number, string]> = [
  [12, 3.4, "#EA4335"],
  [19.447818472546174, 7.7, "#4285F4"],
  [19.447818472546174, 16.3, "#4285F4"],
  [12, 20.6, "#34A853"],
  [4.552181527453827, 16.3, "#FBBC04"],
  [4.552181527453828, 7.7, "#EA4335"],
];

export function GoogleAuthenticatorMark({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {SPOKES.map(([x2, y2, stroke]) => (
        <line
          key={`${x2}-${y2}`}
          x1="12"
          y1="12"
          x2={x2}
          y2={y2}
          stroke={stroke}
          strokeWidth="4.4"
          strokeLinecap="round"
        />
      ))}
      <circle cx="12" cy="12" r="2.6" fill="#4285F4" />
    </svg>
  );
}
