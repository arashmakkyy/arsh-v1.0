import { Check, LoaderCircle } from "lucide-react";
import { ClaudeLogo, GitHubLogo, GmailLogo, LinearLogo, SlackLogo } from "./brand-icons";
import { cn } from "./cn";
import { PERSON_TONES } from "./sample-data";
import type { CatchUpRange, CatchUpSource } from "./types";
import { SOURCE_NAMES } from "./types";

export function SourceMark({
  source,
  size = 16,
}: {
  source: CatchUpSource;
  size?: number;
}) {
  if (source === "slack") return <SlackLogo size={size} />;
  if (source === "linear")
    return (
      <span className="text-[oklch(0.55_0.17_275)]">
        <LinearLogo size={size} />
      </span>
    );
  if (source === "github")
    return (
      <span className="text-foreground">
        <GitHubLogo size={size} />
      </span>
    );
  return <GmailLogo size={size} />;
}

export function ModelMark() {
  return <ClaudeLogo size={14} />;
}

/** Pale pastel portrait orb standing in for a person's photo. */
export function Orb({ name, avatar }: { name: string; avatar?: string }) {
  if (avatar) {
    return (
      <img
        src={avatar}
        alt=""
        className="size-5 shrink-0 rounded-full object-cover ring-1 ring-border-subtle @max-[440px]:size-6"
      />
    );
  }
  const tone = PERSON_TONES[name] ?? "var(--tone-sky)";
  return (
    <span
      aria-hidden="true"
      className="relative size-5 shrink-0 overflow-hidden rounded-full @max-[440px]:size-6"
      style={{
        background: `radial-gradient(circle at 34% 28%, oklch(from ${tone} 0.95 0.04 h) 0%, oklch(from ${tone} 0.88 0.07 h) 48%, oklch(from ${tone} 0.8 0.1 h) 100%)`,
        boxShadow: `inset 0 0 0 1px oklch(from ${tone} 0.68 0.12 h / 0.7), inset 0 -3px 5px oklch(from ${tone} 0.66 0.13 h / 0.5)`,
      }}
    >
      <span className="absolute inset-x-1 top-0.5 h-1.5 rounded-full bg-white/70 blur-[2px]" />
      <span
        className="absolute -bottom-1 start-0 size-3 rounded-full blur-[3px]"
        style={{ background: `oklch(from ${tone} 0.64 0.14 h / 0.55)` }}
      />
    </span>
  );
}

export function Segmented({
  ranges,
  value,
  onChange,
}: {
  ranges: CatchUpRange[];
  value: string;
  onChange: (value: string) => void;
}) {
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const forward = (e.key === "ArrowRight") !== rtl;
    const idx = ranges.findIndex((r) => r.value === value);
    const next = ranges[(idx + (forward ? 1 : -1) + ranges.length) % ranges.length];
    if (next) {
      onChange(next.value);
      const buttons =
        e.currentTarget.querySelectorAll<HTMLButtonElement>("button");
      buttons[ranges.indexOf(next)]?.focus();
    }
  };
  return (
    <div
      role="radiogroup"
      aria-label="Time range"
      onKeyDown={onKeyDown}
      className="flex shrink-0 rounded-[14px] border border-border-subtle bg-surface-muted p-[3px]"
    >
      {ranges.map((r) => {
        const selected = r.value === value;
        return (
          <button
            key={r.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(r.value)}
            className={cn(
              "h-[30px] rounded-[11px] px-3 text-[13px] font-medium leading-5 transition-colors",
              selected
                ? "bg-surface text-accent shadow-[0_1px_2px_oklch(0_0_0/0.06)]"
                : "text-muted hover:text-foreground",
            )}
          >
            <bdi>{r.label}</bdi>
          </button>
        );
      })}
    </div>
  );
}

export function SourceGrid({
  counts,
  readSources,
  reading,
  units,
}: {
  counts: Partial<Record<CatchUpSource, number>>;
  readSources: CatchUpSource[];
  reading: boolean;
  units: Partial<Record<CatchUpSource, { name: string; unit: string }>>;
}) {
  const sources = (Object.keys(SOURCE_NAMES) as CatchUpSource[]).filter(
    (s) => (counts[s] ?? 0) > 0,
  );
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-5 @max-[440px]:grid-cols-1">
      {sources.map((source) => {
        const done = readSources.includes(source);
        const label = units[source] ?? {
          name: SOURCE_NAMES[source],
          unit: { slack: "messages", linear: "issues", github: "PRs", gmail: "threads" }[source],
        };
        return (
          <li key={source} className="flex items-center gap-2.5">
            <SourceMark source={source} size={18} />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium leading-[18px] text-foreground">
                <bdi>{label.name}</bdi>
              </span>
              <span className="block text-xs leading-4 text-muted">
                <bdi>
                  {counts[source]} {label.unit}
                </bdi>
              </span>
            </span>
            {reading &&
              (done ? (
                <Check aria-hidden="true" className="size-3.5 text-[oklch(0.62_0.16_150)]" />
              ) : (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-3.5 animate-spin text-muted motion-reduce:animate-none"
                />
              ))}
          </li>
        );
      })}
    </ul>
  );
}

