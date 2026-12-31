import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { SearchPersonRef } from "./data";
import type { SearchSort } from "./search";

/**
 * Glossy gradient avatar orb; identical in light and dark.
 * Pool anatomy measured from the reference discs: saturated base, deep
 * core pool, contrasting bottom crescent, dark rim ring, gloss highlight.
 * [base, core, crescent, rim, top?] oklch.
 */
const ORB_POOLS: Record<string, [string, string, string, string, string?]> = {
  "Emma Collins": ["78% 0.085 264", "58% 0.17 263", "87% 0.048 60", "56% 0.135 265"],
  "Nathan Cole": ["74% 0.11 322", "66% 0.19 323", "80% 0.09 255", "54% 0.165 320"],
  "Chloe Nguyen": ["86% 0.06 41", "77% 0.095 45", "76% 0.04 175", "72% 0.05 55", "88% 0.07 178"],
  "Hannah Walsh": ["84% 0.09 178", "76% 0.11 172", "82% 0.09 192", "64% 0.115 175"],
  "Jordan Reyes": ["74% 0.09 354", "62% 0.17 358", "76% 0.085 269", "54% 0.155 355"],
  "Ava Mitchell": ["82% 0.045 200", "62% 0.1 264", "54% 0.105 252", "50% 0.1 255"],
  "Sofia Ramirez": ["80% 0.06 240", "61% 0.155 267", "70% 0.1 240", "53% 0.135 267"],
  "Diane Foster": ["76% 0.065 212", "66% 0.115 206", "55% 0.1 243", "49% 0.095 240"],
  "Mateo Alvarez": ["78% 0.06 242", "63% 0.14 255", "51% 0.115 252", "47% 0.105 252"],
};

export function Orb({ person, size }: { person: SearchPersonRef; size: number }) {
  const h = person.hue;
  const [base, core, crescent, rim, top] = ORB_POOLS[person.name] ?? [
    `80% 0.07 ${h}`,
    `64% 0.15 ${h}`,
    `78% 0.08 ${(h + 75) % 360}`,
    `52% 0.13 ${h}`,
  ];
  return (
    <span
      role="img"
      aria-label={person.name}
      className="relative block shrink-0 overflow-hidden rounded-full bg-surface-muted ring-1 ring-border ring-inset"
      style={{ width: size, height: size }}
    >
      <span
        aria-hidden
        className="absolute inset-[1px] rounded-full"
        style={{
          background: [
            `radial-gradient(circle at 30% 18%, oklch(98% 0.012 ${h} / 0.9) 0%, transparent 32%)`,
            `radial-gradient(circle at 50% 112%, oklch(${crescent}) 0%, oklch(${crescent}) 28%, transparent 60%)`,
            ...(top
              ? [`radial-gradient(circle at 50% -14%, oklch(${top}) 0%, oklch(${top}) 20%, transparent 50%)`]
              : []),
            `radial-gradient(circle closest-side, transparent 70%, oklch(${rim}) 93%, oklch(${rim}) 100%)`,
            `radial-gradient(circle at 43% 43%, oklch(${core}) 0%, oklch(${core}) 33%, transparent 73%)`,
            `linear-gradient(155deg, oklch(${base}), oklch(${base}))`,
          ].join(", "),
        }}
      />
    </span>
  );
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Text with every query term wrapped in a mark. */
export function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0) return <>{text}</>;
  const pattern = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) =>
        terms.some((t) => part.toLowerCase() === t) ? (
          <mark
            key={i}
            className="-mx-px rounded-[5px] bg-accent-subtle px-[2px] text-accent-strong"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[6px] border border-border bg-surface px-[5px] font-sans text-[12px] leading-none text-muted",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

export interface FacetOption {
  id: string;
  label: string;
  count: number;
  checked: boolean;
}

export function FacetGroup({
  legend,
  options,
  onToggle,
}: {
  legend: string;
  options: FacetOption[];
  onToggle: (id: string) => void;
}) {
  return (
    <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
      <legend className="float-left mb-0 p-0 text-[12px] leading-[1.4] text-muted">
        {legend}
      </legend>
      <div className="clear-both pt-1">
        {options.map((option) => {
          const disabled = option.count === 0 && !option.checked;
          return (
            <div
              key={option.id}
              className="-ms-[13px] flex h-[30px] items-center gap-3 pe-[13px]"
            >
              <div className="flex items-center">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={option.checked}
                  aria-label={option.label}
                  disabled={disabled}
                  onClick={() => onToggle(option.id)}
                  className="flex size-10 shrink-0 items-center justify-center rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-default"
                >
                  <span
                    className={cn(
                      "relative flex size-[18px] items-center justify-center rounded-[5px] border bg-surface transition-colors",
                      option.checked
                        ? "border-transparent bg-control-on text-control-glyph"
                        : "border-border-strong text-transparent",
                      disabled && "opacity-45",
                    )}
                  >
                    <Check className="size-[18px]" strokeWidth={2.4} aria-hidden />
                  </span>
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  disabled={disabled}
                  onClick={() => onToggle(option.id)}
                  className={cn(
                    "text-start text-[13px] leading-[1.4] font-medium whitespace-nowrap",
                    disabled ? "text-muted" : "text-foreground",
                  )}
                >
                  {option.label}
                </button>
              </div>
              <span className="ms-auto w-4 text-end text-[12px] leading-[1.4] text-muted tabular-nums">
                {option.count}
              </span>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

const SORTS: Array<{ id: SearchSort; label: string }> = [
  { id: "relevance", label: "Best match" },
  { id: "newest", label: "Newest" },
  { id: "title", label: "A to Z" },
];

export function SortControl({
  sort,
  onSort,
}: {
  sort: SearchSort;
  onSort: (sort: SearchSort) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      role="group"
      aria-label="Sort results"
      className="flex h-10 shrink-0 rounded-[14px] border border-border bg-surface-muted"
    >
      <div className="flex gap-[2px] p-[3px]">
        {SORTS.map((option) => {
          const active = sort === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSort(option.id)}
              className={cn(
                "relative h-8 rounded-[10px] px-3 text-[13px] leading-[1.4] font-medium whitespace-nowrap outline-none @max-[679px]:px-2.5 focus-visible:ring-2 focus-visible:ring-focus",
                active ? "text-foreground" : "text-muted hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId="search-sort-pill"
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                  className="absolute inset-0 rounded-[10px] border border-border bg-surface shadow-[0_1px_2px_oklch(0%_0_0/0.05)]"
                />
              )}
              <span className="relative">{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
