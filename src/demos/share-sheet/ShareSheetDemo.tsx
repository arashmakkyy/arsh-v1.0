import { Building2, Globe, Mail } from "lucide-react";
import { useRef, useState } from "react";
import { SlackLogo, XLogo } from "../../components/arsh/lib/brand-icons";
import { ShareSheet } from "../../components/arsh/components/share-sheet";

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/** Deep glossy iridescent orb avatar: saturated body, blurred hue pools, gloss + crescent. */
function orb(id: string, hues: [number, number, number]): string {
  const [a, b, c] = hues;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
<defs>
<radialGradient id="g${id}" cx="36%" cy="30%" r="82%">
<stop offset="0%" stop-color="oklch(92% 0.06 ${a})"/>
<stop offset="30%" stop-color="oklch(82% 0.11 ${a})"/>
<stop offset="58%" stop-color="oklch(69% 0.14 ${b})"/>
<stop offset="84%" stop-color="oklch(58% 0.13 ${c})"/>
<stop offset="100%" stop-color="oklch(49% 0.11 ${c})"/>
</radialGradient>
<radialGradient id="h${id}" cx="50%" cy="50%" r="50%">
<stop offset="0%" stop-color="oklch(99% 0.01 ${a} / 0.75)"/>
<stop offset="100%" stop-color="oklch(99% 0.01 ${a} / 0)"/>
</radialGradient>
<clipPath id="p${id}"><circle cx="40" cy="40" r="40"/></clipPath>
<filter id="f${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
</defs>
<g clip-path="url(#p${id})">
<circle cx="40" cy="40" r="40" fill="url(#g${id})"/>
<g filter="url(#f${id})">
<ellipse cx="60" cy="60" rx="30" ry="22" fill="oklch(60% 0.15 ${b} / 0.38)"/>
<ellipse cx="16" cy="62" rx="22" ry="26" fill="oklch(74% 0.11 ${c} / 0.38)"/>
<ellipse cx="62" cy="16" rx="24" ry="18" fill="oklch(68% 0.13 ${c} / 0.38)"/>
<ellipse cx="30" cy="74" rx="30" ry="14" fill="oklch(38% 0.11 ${b} / 0.35)"/>
</g>
<ellipse cx="29" cy="21" rx="16" ry="10" fill="url(#h${id})" transform="rotate(-24 29 21)"/>
<path d="M13 54 A31 31 0 0 1 29 11" fill="none" stroke="oklch(98% 0.02 ${a} / 0.75)" stroke-width="3" stroke-linecap="round"/>
<rect x="34" y="8" width="4.5" height="32" rx="2.25" fill="oklch(99% 0.01 ${a} / 0.4)" transform="rotate(9 36 24)"/>
</g>
<circle cx="40" cy="40" r="38.5" fill="none" stroke="oklch(36% 0.1 ${c} / 0.45)" stroke-width="2.5"/>
<circle cx="40" cy="40" r="36" fill="none" stroke="oklch(98% 0.01 ${a} / 0.35)" stroke-width="1.5"/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Circle-keyhole glyph (installed lucide has no such icon). */
function CircleKeyhole() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="10" r="1.9" fill="currentColor" stroke="none" />
      <path d="M12 11.4v3.4" strokeLinecap="round" strokeWidth={2.2} />
    </svg>
  );
}

const PEOPLE = [
  { id: "emma", name: "Emma Collins", avatar: orb("e", [235, 262, 42]) },
  { id: "marcus", name: "Marcus Johnson", avatar: orb("m", [122, 152, 192]) },
  { id: "jasmine", name: "Jasmine Brooks", avatar: orb("j", [340, 315, 205]) },
  { id: "daniel", name: "Daniel Kim", avatar: orb("d", [235, 258, 222]) },
  { id: "chloe", name: "Chloe Nguyen", avatar: orb("c", [54, 40, 175]) },
];

export function ShareSheetDemo() {
  const [fail, setFail] = useState(false);
  const failRef = useRef(false);
  failRef.current = fail;

  return (
    <div
      className="relative flex h-full min-h-[560px] w-full items-center justify-center font-sans text-foreground"
      style={{ backgroundColor: "color-mix(in oklab, var(--foreground) 1.5%, var(--background))" }}
    >
      <ShareSheet
        align="center"
        title="Q3 launch plan"
        link="https://nw.example/q3"
        people={PEOPLE}
        defaultAccess="northwind"
        access={[
          {
            value: "invited",
            label: "Only people invited",
            description: "Nobody else can open it",
            icon: <CircleKeyhole />,
          },
          {
            value: "northwind",
            label: "Anyone at Northwind",
            description: "Can view and comment",
            icon: <Building2 size={16} strokeWidth={1.5} aria-hidden="true" />,
          },
          {
            value: "link",
            label: "Anyone with the link",
            description: "Can view",
            icon: <Globe size={16} strokeWidth={1.5} aria-hidden="true" />,
          },
        ]}
        channels={[
          {
            id: "email",
            label: "Email",
            doneLabel: "Opened",
            icon: (
              <Mail
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
                className="[--ss-ink:var(--accent)] text-[var(--ss-ink)] dark:[--ss-ink:oklch(from_var(--accent)_calc(max(l,min(l+0.18,0.72)))_c_h)]"
              />
            ),
          },
          { id: "slack", label: "Slack", doneLabel: "Posted", icon: <SlackLogo size={16} /> },
          { id: "x", label: "X", doneLabel: "Drafted", icon: <XLogo size={14} /> },
        ]}
        onSend={async () => {
          await wait(1000);
          if (failRef.current) throw new Error("Simulated failure");
        }}
        onChannel={async () => {
          await wait(900);
        }}
      />
      <div className="absolute bottom-[13%] flex items-center gap-3">
        <span className="text-xs leading-4 text-secondary">Simulate</span>
        <span className="flex rounded-[14px] border border-border-subtle bg-surface-muted p-[3px]">
          {(["Success", "Failure"] as const).map((name) => {
            const active = fail === (name === "Failure");
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => setFail(name === "Failure")}
                className={`h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] leading-[1.45] font-medium transition-colors focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none ${
                  active
                    ? "bg-surface text-[var(--accent)] shadow-[0_1px_3px_oklch(0_0_0/0.08)] dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.18,0.72)))_c_h)]"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {name}
              </button>
            );
          })}
        </span>
      </div>
    </div>
  );
}
