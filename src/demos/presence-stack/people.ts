import type { PresencePerson } from "../../components/arsh/components/presence-stack";

/**
 * Iridescent orb artwork, generated per person as an SVG data URI.
 * Pale near-white centre with hue concentrated at the rim (left / right /
 * bottom), a top-left crescent, a vertical streak and a thin rim ring —
 * matching the reference photo orbs at reference lightness.
 * `hues` = [right rim, left rim, bottom rim]; `tone` lightens the rim hues.
 */
function orb(hues: [number, number, number], seed: number, tone = 0): string {
  const [right, left, bottom] = hues;
  const wobble = ((seed * 17) % 13) - 6;
  // Rim blobs: centres near the edge so colour hugs the rim, blurred soft.
  const rim: Array<[number, number, number, number, number]> = [
    // cx, cy, r, hue, lightness
    [86, 44 + wobble, 34, right, 63],
    [10, 50 - wobble, 32, left, 65],
    [48 + wobble, 90, 34, bottom, 59],
    [74, 12, 24, right, 69],
    [22, 86, 24, left, 63],
    [50, 6, 22, bottom, 73],
  ];
  const blobs = rim
    .map(
      ([cx, cy, r, hue, light]) =>
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="oklch(${light + tone}% 0.19 ${hue})" opacity="0.82"/>`,
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
<defs>
<radialGradient id="base" cx="46%" cy="42%" r="72%">
<stop offset="0%" stop-color="oklch(95% 0.03 ${left})"/>
<stop offset="55%" stop-color="oklch(91% 0.05 ${right})"/>
<stop offset="100%" stop-color="oklch(84% 0.08 ${bottom})"/>
</radialGradient>
<radialGradient id="centre" cx="46%" cy="44%" r="52%">
<stop offset="0%" stop-color="white" stop-opacity="0.7"/>
<stop offset="58%" stop-color="white" stop-opacity="0.34"/>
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
<path d="M8 68 Q48 98 88 68 Q82 92 48 96 Q14 92 8 68" fill="oklch(${62 + tone}% 0.15 ${bottom})" opacity="0.42" filter="url(#soft)"/>
<path d="M12 32 Q30 8 60 8 Q34 15 20 38 Q14 37 12 32" fill="white" opacity="0.5" filter="url(#soft2)"/>
<ellipse cx="34" cy="25" rx="19" ry="10" fill="url(#sheen)" opacity="0.8" transform="rotate(-24 34 25)"/>
<rect x="56" y="-6" width="5" height="108" fill="white" opacity="0.34" filter="url(#soft2)" transform="rotate(7 58 48)"/>
<circle cx="48" cy="48" r="46.8" fill="none" stroke="oklch(${58 + tone}% 0.16 ${bottom})" stroke-width="2.2" opacity="0.65"/>
<circle cx="48" cy="48" r="44.6" fill="none" stroke="white" stroke-width="1.4" opacity="0.35"/>
</g>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export interface DemoPerson extends PresencePerson {
  section: string;
}

const person = (
  id: string,
  name: string,
  hues: [number, number, number],
  seed: number,
  section: string,
  status: PresencePerson["status"],
  detail?: string,
  tone = 0,
): DemoPerson => ({
  id,
  name,
  src: orb(hues, seed, tone),
  section,
  status,
  detail: detail ?? section,
});

export const SELF_ID = "jasmine";

export const INITIAL_PEOPLE: DemoPerson[] = [
  person("jasmine", "Jasmine Brooks", [332, 198, 262], 3, "Viewing Overview", "active", undefined, 2),
  person("emma", "Emma Collins", [80, 228, 248], 7, "Commenting on Pricing", "typing", undefined, 3),
  person("marcus", "Marcus Johnson", [158, 188, 138], 11, "Editing Timeline", "idle", "Away for a few minutes", 7),
  person("sofia", "Sofia Ramirez", [272, 222, 255], 5, "Editing Risks", "idle", "Away for a few minutes", 4),
  person("daniel", "Daniel Kim", [218, 195, 248], 13, "Editing Timeline", "active", undefined, 6),
  person("chloe", "Chloe Nguyen", [18, 345, 285], 17, "Editing Risks", "active", undefined, 4),
];

export const POOL: DemoPerson[] = [
  person("ryan", "Ryan Sullivan", [205, 262, 238], 19, "Editing Pricing", "active", undefined, 5),
  person("andre", "Andre Williams", [168, 142, 205], 23, "Editing Risks", "active", undefined, 7),
  person("mateo", "Mateo Alvarez", [32, 12, 355], 29, "Editing Press kit", "active", undefined, 4),
  person("nathan", "Nathan Cole", [252, 222, 282], 31, "Editing Pricing", "active", undefined, 6),
  person("diane", "Diane Foster", [205, 228, 245], 37, "Commenting on Timeline", "typing", undefined, 2),
  person("hannah", "Hannah Walsh", [158, 182, 140], 41, "Editing Risks", "active", undefined, 5),
  person("jordan", "Jordan Reyes", [338, 312, 285], 43, "Commenting on Pricing", "typing", undefined, 3),
  person("olivia", "Olivia Bennett", [282, 248, 300], 47, "Editing Press kit", "active", undefined, 5),
  person("ava", "Ava Mitchell", [322, 288, 255], 53, "Commenting on Risks", "typing", undefined, 4),
];
