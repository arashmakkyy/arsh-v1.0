"use client";

import { FileText, SquareArrowOutUpRight } from "lucide-react";
import { ShareAccess } from "../../components/arsh/components/share-access";
import type { ShareAccessContact, ShareAccessMember } from "../../components/arsh/components/share-access";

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

const MEMBERS: ShareAccessMember[] = [
  { id: "jasmine", name: "Jasmine Brooks", email: "jasmine.brooks@fieldwork.example", src: orb([205, 332, 300], 3), role: "owner" },
  { id: "nathan", name: "Nathan Cole", email: "nathan.cole@fieldwork.example", src: orb([330, 262, 300], 9), role: "editor" },
  { id: "chloe", name: "Chloe Nguyen", email: "chloe.nguyen@fieldwork.example", src: orb([150, 32, 62], 15), role: "commenter" },
  { id: "daniel", name: "Daniel Kim", email: "daniel.kim@fieldwork.example", src: orb([238, 258, 250], 21), role: "viewer" },
];

const DIRECTORY: ShareAccessContact[] = [
  { name: "Ava Mitchell", email: "ava.mitchell@fieldwork.example", src: orb([255, 205, 230], 27) },
  { name: "Mateo Alvarez", email: "mateo.alvarez@fieldwork.example", src: orb([232, 198, 215], 33) },
  { name: "Andre Williams", email: "andre.williams@fieldwork.example", src: orb([318, 258, 290], 39) },
  { name: "Olivia Bennett", email: "olivia.bennett@fieldwork.example", src: orb([282, 348, 315], 45) },
  { name: "Sofia Ramirez", email: "sofia.ramirez@fieldwork.example", src: orb([212, 168, 190], 51) },
  { name: "Ryan Sullivan", email: "ryan.sullivan@fieldwork.example", src: orb([168, 96, 140], 57) },
];

export function ShareAccessDemo() {
  return (
    <div data-accent="blue" className="mx-auto w-[440px] max-w-[calc(100%-48px)] pt-[82px] pb-16 font-sans max-[420px]:pt-[53px]">
      <div className="flex h-12 items-center justify-between rounded-[20px] border border-border bg-surface ps-5 pe-2 shadow-[var(--shadow-resting)] max-[420px]:border-transparent max-[420px]:bg-transparent max-[420px]:shadow-none">
        <span className="flex items-center gap-2 text-[13px] leading-[18.85px] font-medium text-foreground">
          <FileText className="size-4 text-secondary" strokeWidth={1.5} aria-hidden />
          <bdi dir="ltr">Q3 launch plan</bdi>
        </span>
        <button
          type="button"
          className="flex h-8 items-center gap-2 rounded-[13px] border px-3 text-[13px] leading-[18.85px] font-medium outline-none focus-visible:shadow-[var(--focus-ring)]"
          style={{
            backgroundColor: "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))",
            borderColor: "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))",
            color: "var(--control-thumb)",
          }}
        >
          <SquareArrowOutUpRight className="size-4" strokeWidth={1.5} aria-hidden />
          <bdi dir="ltr">Share</bdi>
        </button>
      </div>
      <div className="mt-2.5">
        <ShareAccess
          title="Q3 launch plan"
          defaultMembers={MEMBERS}
          directory={DIRECTORY}
          selfId="jasmine"
          link="https://fieldwork.example/q3-launch-plan"
          onInvite={() => new Promise((resolve) => window.setTimeout(resolve, 900))}
          onDone={() => undefined}
        />
      </div>
    </div>
  );
}
