import type { ReactNode, RefObject } from "react";
import type { OrbitLogo } from "./types";
import { LogoChip } from "./parts";
import { ringOf } from "./use-orbit";

function CenterMark() {
  return (
    <svg viewBox="0 0 32 32" className="size-7 @min-[760px]:size-9" aria-hidden>
      <circle cx="16" cy="16" r="5" fill="currentColor" />
      <circle cx="16" cy="16" r="11.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeDasharray="4 3.2" />
    </svg>
  );
}

const ACCENT_STROKE =
  "stroke-accent/50 dark:stroke-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h/0.5)]";

export interface StageProps {
  logos: OrbitLogo[];
  label: string;
  center?: ReactNode;
  selectedIndex: number;
  category: string | null;
  connectedIds: ReadonlySet<string>;
  tabbable: number;
  reduced: boolean;
  stageRef: RefObject<HTMLDivElement | null>;
  chipRefs: RefObject<(HTMLButtonElement | null)[]>;
  lineRef: RefObject<SVGLineElement | null>;
  onPick: (index: number) => void;
  onFocus: (index: number) => void;
  onKey: (event: React.KeyboardEvent, index: number) => void;
}

export function OrbitStage(p: StageProps) {
  const ringClass = (ring: 0 | 1) =>
    p.selectedIndex >= 0 && ringOf(p.selectedIndex, p.logos.length) === ring ? ACCENT_STROKE : "stroke-border";
  return (
    <div
      ref={p.stageRef}
      role="list"
      aria-label={p.label}
      className="relative aspect-square w-full max-w-[480px] shrink-0"
    >
      <svg viewBox="0 0 480 480" className="absolute inset-0 size-full" aria-hidden>
        <circle cx="240" cy="240" r="120.27" fill="none" strokeWidth="1" vectorEffect="non-scaling-stroke" className={ringClass(0)} />
        <circle cx="240" cy="240" r="211" fill="none" strokeWidth="1" vectorEffect="non-scaling-stroke" className={ringClass(1)} />
        <line
          ref={p.lineRef}
          x1="240"
          y1="240"
          x2="240"
          y2="240"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          style={{ opacity: 0, transition: "opacity 200ms ease" }}
          className="stroke-accent dark:stroke-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
        />
      </svg>
      <div
        aria-hidden
        style={{ left: "50%" }}
        className={`absolute top-1/2 grid size-[66px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border bg-surface text-accent shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)] @min-[760px]:size-[81px] dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] ${
          p.selectedIndex >= 0 ? "border-accent/40" : "border-border"
        }`}
      >
        {p.center ?? <CenterMark />}
      </div>
      {p.logos.map((logo, index) => (
        <span key={logo.id ?? logo.name} role="listitem" className="contents">
          <LogoChip
            logo={logo}
            index={index}
            selected={index === p.selectedIndex}
            dimmed={p.category !== null && logo.category !== p.category}
            connected={p.connectedIds.has(logo.id ?? logo.name)}
            tabbable={index === p.tabbable}
            reduced={p.reduced}
            register={(el) => {
              p.chipRefs.current[index] = el;
            }}
            onPick={p.onPick}
            onFocus={p.onFocus}
            onKey={p.onKey}
          />
        </span>
      ))}
    </div>
  );
}
