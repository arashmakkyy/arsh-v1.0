import { SocialProofToast, sampleSocialProofEvents } from "../../components/arsh/components/social-proof-toast";
import type { SocialProofEvent } from "../../components/arsh/components/social-proof-toast";

/** Painterly iridescent orb portrait: pale centre, hue concentrated at the rim. */
function orb(hueA: number, hueB: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">
<defs>
<radialGradient id="c" cx="42%" cy="38%" r="75%">
<stop offset="0%" stop-color="hsl(${hueA} 75% 92%)"/>
<stop offset="45%" stop-color="hsl(${hueA} 70% 80%)"/>
<stop offset="78%" stop-color="hsl(${hueB} 65% 64%)"/>
<stop offset="100%" stop-color="hsl(${hueB} 60% 50%)"/>
</radialGradient>
<radialGradient id="g" cx="32%" cy="24%" r="45%">
<stop offset="0%" stop-color="white" stop-opacity=".85"/>
<stop offset="100%" stop-color="white" stop-opacity="0"/>
</radialGradient>
</defs>
<circle cx="36" cy="36" r="36" fill="url(#c)"/>
<path d="M6 52 A34 34 0 0 0 66 52 A40 40 0 0 1 6 52Z" fill="hsl(${hueB} 55% 45%)" opacity=".35"/>
<ellipse cx="25" cy="18" rx="16" ry="9" fill="url(#g)" transform="rotate(-24 25 18)"/>
<circle cx="36" cy="36" r="35" fill="none" stroke="hsl(${hueB} 50% 50%)" stroke-opacity=".45"/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const AVATARS: Record<string, string> = {
  sofia: orb(265, 205),
  daniel: orb(215, 160),
  chloe: orb(24, 174),
  hannah: orb(140, 265),
  mateo: orb(200, 24),
};

const events: SocialProofEvent[] = sampleSocialProofEvents.map((event) =>
  AVATARS[event.id] ? { ...event, avatar: AVATARS[event.id] } : event,
);

export function SocialProofToastDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background text-foreground"
    >
      <a
        href="#social-proof-toast-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to demo
      </a>
      <div
        id="social-proof-toast-demo"
        className="flex h-[300px] w-[744px] max-w-[calc(100vw-48px)] items-end justify-center px-4 pb-6 pt-[140px]"
      >
        <SocialProofToast events={events} interval={3000} prefill={2} />
      </div>
    </div>
  );
}
