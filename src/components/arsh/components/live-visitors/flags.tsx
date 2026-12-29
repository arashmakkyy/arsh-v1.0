/** Small built-in country flags drawn from foundation tone tokens. */

const RED = "oklch(from var(--tone-rose) 0.55 calc(c * 1.05) h)";
const BLUE = "oklch(from var(--tone-sky) 0.45 calc(c * 1.7) calc(h + 14))";
const NAVY = "oklch(from var(--tone-sky) 0.34 calc(c * 1.5) calc(h + 16))";
const YELLOW = "oklch(from var(--tone-amber) 0.82 c h)";
const GOLD = "oklch(from var(--tone-amber) 0.74 calc(c * 1.25) h)";
const GREEN = "oklch(from var(--tone-green) 0.55 calc(c * 1.3) h)";
const ORANGE = "oklch(from var(--tone-amber) 0.68 calc(c * 1.45) calc(h - 24))";
const BLACK = "oklch(from var(--foreground) calc(min(l, 0.22)) c h)";
const WHITE = "oklch(from var(--background) calc(max(l, 0.97)) c h)";

function FlagArt({ country }: { country: string }) {
  switch (country) {
    case "US":
      return (
        <>
          <rect width="16" height="12" fill={WHITE} />
          {[0, 2, 4, 6, 8, 10].map((y) => (
            <rect key={y} y={y * 0.92} width="16" height="0.92" fill={RED} />
          ))}
          <rect width="7" height="6.4" fill={NAVY} />
          {[1.4, 3.5, 5.6].map((x) =>
            [1.4, 3.2, 5].map((y) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="0.55" fill={WHITE} />
            )),
          )}
        </>
      );
    case "GB":
      return (
        <>
          <rect width="16" height="12" fill={NAVY} />
          <path d="M0 0L16 12M16 0L0 12" stroke={WHITE} strokeWidth="2.4" />
          <path d="M0 0L16 12M16 0L0 12" stroke={RED} strokeWidth="0.9" />
          <path d="M8 0V12M0 6H16" stroke={WHITE} strokeWidth="4" />
          <path d="M8 0V12M0 6H16" stroke={RED} strokeWidth="2.4" />
        </>
      );
    case "DE":
      return (
        <>
          <rect width="16" height="4" fill={BLACK} />
          <rect y="4" width="16" height="4" fill={RED} />
          <rect y="8" width="16" height="4" fill={GOLD} />
        </>
      );
    case "FR":
      return (
        <>
          <rect width="5.4" height="12" fill={BLUE} />
          <rect x="5.4" width="5.3" height="12" fill={WHITE} />
          <rect x="10.7" width="5.3" height="12" fill={RED} />
        </>
      );
    case "NL":
      return (
        <>
          <rect width="16" height="4" fill={RED} />
          <rect y="4" width="16" height="4" fill={WHITE} />
          <rect y="8" width="16" height="4" fill={BLUE} />
        </>
      );
    case "SE":
      return (
        <>
          <rect width="16" height="12" fill={BLUE} />
          <rect x="4.4" width="2.4" height="12" fill={YELLOW} />
          <rect y="4.8" width="16" height="2.4" fill={YELLOW} />
        </>
      );
    case "CH":
      return (
        <>
          <rect width="16" height="12" fill={RED} />
          <path d="M8 2.6V9.4M4.6 6H11.4" stroke={WHITE} strokeWidth="2.6" />
        </>
      );
    case "JP":
      return (
        <>
          <rect width="16" height="12" fill={WHITE} />
          <circle cx="8" cy="6" r="3" fill={RED} />
        </>
      );
    case "IN":
      return (
        <>
          <rect width="16" height="4" fill={ORANGE} />
          <rect y="4" width="16" height="4" fill={WHITE} />
          <rect y="8" width="16" height="4" fill={GREEN} />
          <circle cx="8" cy="6" r="1.7" fill="none" stroke={NAVY} strokeWidth="0.7" />
          <circle cx="8" cy="6" r="0.5" fill={NAVY} />
        </>
      );
    case "BR":
      return (
        <>
          <rect width="16" height="12" fill={GREEN} />
          <path d="M8 1.4L14.6 6L8 10.6L1.4 6Z" fill={YELLOW} />
          <circle cx="8" cy="6" r="2.5" fill={BLUE} />
        </>
      );
    default:
      return (
        <>
          <rect width="16" height="12" fill="var(--surface-muted)" />
          <circle cx="8" cy="6" r="2.2" fill="var(--text-muted)" />
        </>
      );
  }
}

export function Flag({
  country,
  custom,
  className = "",
}: {
  country: string;
  custom?: React.ReactNode;
  className?: string;
}) {
  if (custom) return <span className={className}>{custom}</span>;
  return (
    <span
      aria-hidden="true"
      className={`relative inline-block h-3 w-4 flex-none overflow-hidden rounded-[2px] ${className}`}
    >
      <svg viewBox="0 0 16 12" className="block h-full w-full">
        <FlagArt country={country.toUpperCase()} />
      </svg>
      <span className="absolute inset-0 rounded-[2px] shadow-[inset_0_0_0_0.5px_oklch(0%_0_0/0.16)]" />
    </span>
  );
}
