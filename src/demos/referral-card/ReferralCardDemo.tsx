import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { ReferralCard } from "../../components/arsh/components/referral-card";
import { SAMPLE_REFERRALS, type Referral } from "../../components/arsh/components/referral-card/types";

/**
 * Pale iridescent orb avatar (presence-stack recipe): near-white centre,
 * hue concentrated at the rim, crescent + vertical streak + rim ring —
 * matching the reference photo orbs at reference lightness.
 * `hues` = [right rim, left rim, bottom rim] in oklch degrees.
 */
function orb(hues: [number, number, number], seed: number): string {
  const [right, left, bottom] = hues;
  const wobble = ((seed * 17) % 13) - 6;
  const rim: Array<[number, number, number, number, number]> = [
    [86, 44 + wobble, 34, right, 66],
    [10, 50 - wobble, 32, left, 68],
    [48 + wobble, 90, 34, bottom, 62],
    [74, 12, 24, right, 72],
    [22, 86, 24, left, 66],
    [50, 6, 22, bottom, 76],
  ];
  const blobs = rim
    .map(
      ([cx, cy, r, hue, light]) =>
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="oklch(${light}% 0.17 ${hue})" opacity="0.8"/>`,
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
<defs>
<radialGradient id="base" cx="46%" cy="42%" r="72%">
<stop offset="0%" stop-color="oklch(96% 0.025 ${left})"/>
<stop offset="55%" stop-color="oklch(92% 0.045 ${right})"/>
<stop offset="100%" stop-color="oklch(86% 0.07 ${bottom})"/>
</radialGradient>
<radialGradient id="centre" cx="46%" cy="44%" r="52%">
<stop offset="0%" stop-color="white" stop-opacity="0.72"/>
<stop offset="58%" stop-color="white" stop-opacity="0.36"/>
<stop offset="100%" stop-color="white" stop-opacity="0"/>
</radialGradient>
<radialGradient id="sheen" cx="50%" cy="50%" r="50%">
<stop offset="0%" stop-color="white" stop-opacity="0.95"/>
<stop offset="100%" stop-color="white" stop-opacity="0"/>
</radialGradient>
<filter id="soft"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="soft2"><feGaussianBlur stdDeviation="2.4"/></filter>
<clipPath id="clip"><circle cx="48" cy="48" r="48"/></clipPath>
</defs>
<g clip-path="url(#clip)">
<rect width="96" height="96" fill="url(#base)"/>
<g filter="url(#soft)">${blobs}</g>
<rect width="96" height="96" fill="url(#centre)"/>
<path d="M8 68 Q48 98 88 68 Q82 92 48 96 Q14 92 8 68" fill="oklch(65% 0.13 ${bottom})" opacity="0.4" filter="url(#soft)"/>
<path d="M12 32 Q30 8 60 8 Q34 15 20 38 Q14 37 12 32" fill="white" opacity="0.5" filter="url(#soft2)"/>
<ellipse cx="34" cy="25" rx="19" ry="10" fill="url(#sheen)" opacity="0.8" transform="rotate(-24 34 25)"/>
<rect x="56" y="-6" width="5" height="108" fill="white" opacity="0.34" filter="url(#soft2)" transform="rotate(7 58 48)"/>
<circle cx="48" cy="48" r="46.8" fill="none" stroke="oklch(60% 0.14 ${bottom})" stroke-width="2.2" opacity="0.6"/>
<circle cx="48" cy="48" r="44.6" fill="none" stroke="white" stroke-width="1.4" opacity="0.35"/>
</g>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const HUES: Record<string, [number, number, number]> = {
  ryan: [262, 198, 238], chloe: [165, 32, 152], priya: [215, 342, 322],
  daniel: [248, 195, 218], jasmine: [332, 262, 300], marcus: [158, 188, 140],
};
const WITH_AVATARS: Referral[] = SAMPLE_REFERRALS.map((r, i) => ({
  ...r,
  avatar: orb(HUES[r.id] ?? [262, 198, 238], i * 6 + 3),
}));

export function ReferralCardDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-6 text-foreground">
      <div className="flex w-full max-w-[744px] flex-col items-center gap-3">
        {/* Controlled sample so avatars show; simulate still plays the program. */}
        <ReferralCard key={run} referrals={WITH_AVATARS} simulate />
        <button
          type="button"
          onClick={() => setRun((v) => v + 1)}
          className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[13px] border border-transparent px-3 text-[13px] font-medium text-secondary transition-colors hover:bg-surface-muted"
        >
          <RotateCcw size={14} aria-hidden />
          Replay
        </button>
      </div>
    </div>
  );
}
