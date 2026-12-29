import { useEffect, useRef, useState } from "react";
import { Shatter, ShatterButton } from "../../components/arsh/components/shatter-button";

interface Member {
  id: string;
  name: string;
  role: string;
  hues: [string, string, string];
}

const MEMBERS: Member[] = [
  { id: "emma", name: "Emma Collins", role: "Product designer", hues: ["#5b8fe0", "#dd84ae", "#4668c4"] },
  { id: "marcus", name: "Marcus Johnson", role: "Frontend engineer", hues: ["#4fc78d", "#2ea88d", "#7fd8ae"] },
  { id: "jasmine", name: "Jasmine Brooks", role: "Design lead", hues: ["#dd62a8", "#7d5fd6", "#45a8cc"] },
  { id: "daniel", name: "Daniel Kim", role: "Backend engineer", hues: ["#4398dd", "#5a4fd0", "#2bb3ac"] },
];

function Orb({ hues, seed }: { hues: [string, string, string]; seed: string }) {
  const gid = `orb-${seed}`;
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
      <defs>
        <radialGradient id={`${gid}-base`} cx="50%" cy="46%" r="58%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="38%" stopColor="#eef1f8" />
          <stop offset="100%" stopColor={hues[2]} />
        </radialGradient>
        <filter id={`${gid}-soft`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <clipPath id={`${gid}-clip`}>
          <circle cx="20" cy="20" r="19.4" />
        </clipPath>
      </defs>
      <circle cx="20" cy="20" r="19.4" fill={`url(#${gid}-base)`} />
      <g clipPath={`url(#${gid}-clip)`} filter={`url(#${gid}-soft)`}>
        <ellipse cx="6" cy="16" rx="11" ry="15" fill={hues[0]} opacity="0.95" />
        <ellipse cx="35" cy="14" rx="10" ry="14" fill={hues[1]} opacity="0.8" />
        <ellipse cx="20" cy="39" rx="16" ry="10" fill={hues[2]} opacity="0.85" />
        <ellipse cx="20" cy="16" rx="10.5" ry="9" fill="#ffffff" opacity="0.78" />
      </g>
      <path d="M7 12a15 15 0 0 1 9-6.4" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.9" />
      <ellipse cx="15" cy="11" rx="5" ry="3" fill="#ffffff" opacity="0.75" transform="rotate(-24 15 11)" />
      <circle cx="20" cy="20" r="19.4" fill="none" stroke={hues[2]} strokeOpacity="0.45" />
    </svg>
  );
}

export function ShatterButtonDemo() {
  const [removed, setRemoved] = useState<Member | null>(null);
  const undoRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (removed) undoRef.current?.focus();
  }, [removed]);

  return (
    <div
      data-accent="blue"
      className="@container flex min-h-full w-full items-center justify-center bg-background px-4 py-10 text-foreground"
    >
      <a
        href="#shatter-button-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to demo
      </a>
      <div id="shatter-button-demo" className="w-[440px] max-w-full">
        <div className="rounded-3xl border border-border bg-surface px-4 py-1 @max-[480px]:border-transparent @max-[480px]:bg-transparent">
          {MEMBERS.map((member, i) => (
            <Shatter
              key={member.id}
              shattered={removed?.id === member.id}
              onShatteredChange={(gone) => {
                if (gone) setRemoved(member);
              }}
            >
              <div
                className="flex h-[68px] items-center gap-3 bg-surface @max-[480px]:bg-transparent"
                style={
                  i > 0
                    ? { boxShadow: "inset 0 1px 0 0 var(--border-subtle)" }
                    : undefined
                }
              >
                <Orb hues={member.hues} seed={member.id} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] leading-[18.85px] font-medium">
                    <bdi>{member.name}</bdi>
                  </span>
                  <span className="block truncate text-[13px] leading-[18.85px] text-text-secondary">
                    <bdi>{member.role}</bdi>
                  </span>
                </span>
                <ShatterButton aria-label={`Remove ${member.name}`} confirmLabel="Confirm">
                  Remove
                </ShatterButton>
              </div>
            </Shatter>
          ))}
        </div>
        <div className="flex h-[74px] items-start pt-3">
          {removed ? (
            <div className="flex w-full items-center gap-3 rounded-2xl border border-border bg-surface py-2 ps-4 pe-2 shadow-[var(--shadow-raised)]">
              <span className="min-w-0 flex-1 truncate text-[13px] leading-[18.85px]">
                Removed <bdi>{removed.name}</bdi>
              </span>
              <button
                ref={undoRef}
                type="button"
                onClick={() => setRemoved(null)}
                className="inline-flex h-8 cursor-pointer items-center justify-center rounded-[13px] border border-accent bg-accent px-3 text-[13px] leading-[18.85px] font-medium text-control-thumb transition-colors duration-150 hover:border-accent-strong hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:border-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
              >
                Undo
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
