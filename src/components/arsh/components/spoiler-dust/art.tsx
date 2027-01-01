import { VENUE_PHOTO } from "./art-data";

/** Sample artwork for the built-in conversation: Chloe's teal/pink
 * iridescent avatar orb and the photoreal venue photo (warm bar interior,
 * glossy blue tiled counter, brass pendant globes, metallic stools). */
export function AvatarOrb() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" className="block shrink-0 rounded-full">
      <defs>
        <radialGradient id="sd-orb" cx="42%" cy="36%" r="80%">
          <stop offset="0%" stopColor="oklch(94% 0.05 55)" />
          <stop offset="38%" stopColor="oklch(84% 0.1 32)" />
          <stop offset="68%" stopColor="oklch(72% 0.11 12)" />
          <stop offset="88%" stopColor="oklch(66% 0.1 185)" />
          <stop offset="100%" stopColor="oklch(52% 0.09 205)" />
        </radialGradient>
        <filter id="sd-orb-soft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
        <clipPath id="sd-orb-clip">
          <circle cx="16" cy="16" r="16" />
        </clipPath>
      </defs>
      <circle cx="16" cy="16" r="16" fill="url(#sd-orb)" />
      <g clipPath="url(#sd-orb-clip)" filter="url(#sd-orb-soft)">
        <ellipse cx="9" cy="9" rx="10" ry="7" fill="oklch(88% 0.09 42 / 0.85)" />
        <ellipse cx="24" cy="7" rx="8" ry="6" fill="oklch(76% 0.13 350 / 0.8)" />
        <ellipse cx="26" cy="20" rx="9" ry="8" fill="oklch(68% 0.12 190 / 0.9)" />
        <ellipse cx="12" cy="27" rx="12" ry="7" fill="oklch(60% 0.11 200 / 0.9)" />
        <ellipse cx="5" cy="20" rx="6" ry="8" fill="oklch(74% 0.1 170 / 0.75)" />
        <ellipse cx="17" cy="15" rx="7" ry="5" fill="oklch(92% 0.06 50 / 0.8)" />
      </g>
      <path d="M4 22c7 6 18 7 25 0-3 6-10 9-16 8C7 29 3 26 4 22Z" fill="oklch(58% 0.1 198 / 0.55)" />
      <ellipse cx="11" cy="8.6" rx="5.6" ry="2.9" fill="oklch(99% 0.02 85 / 0.9)" transform="rotate(-24 11 8.6)" />
      <ellipse cx="22.5" cy="23" rx="3.4" ry="1.7" fill="oklch(90% 0.07 190 / 0.65)" transform="rotate(-18 22.5 23)" />
      <circle cx="16" cy="16" r="15.4" fill="none" stroke="oklch(46% 0.07 200 / 0.55)" strokeWidth="1.1" />
      <circle cx="16" cy="16" r="14.6" fill="none" stroke="oklch(98% 0.03 80 / 0.35)" strokeWidth="0.7" />
    </svg>
  );
}

export function VenuePhoto() {
  return (
    <img
      src={VENUE_PHOTO}
      alt="The venue: a warm bar with a blue tiled counter and brass pendant lights"
      className="block h-full w-full object-cover"
      draggable={false}
    />
  );
}
