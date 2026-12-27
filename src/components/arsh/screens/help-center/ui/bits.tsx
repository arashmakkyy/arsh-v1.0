import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { Clock, Globe, PencilLine } from "lucide-react";
import { fill, type HelpCenterLabels } from "../labels";
import { formatCount } from "../format";
import type { HelpArticleStatus } from "../types";

const avatarGradients = [
  "bg-[radial-gradient(circle_at_32%_28%,color-mix(in_oklab,var(--tone-orchid)_45%,white),var(--tone-violet))]",
  "bg-[radial-gradient(circle_at_32%_28%,color-mix(in_oklab,var(--tone-sky)_45%,white),var(--tone-sky))]",
  "bg-[radial-gradient(circle_at_32%_28%,color-mix(in_oklab,var(--tone-amber)_50%,white),var(--tone-rose))]",
  "bg-[radial-gradient(circle_at_32%_28%,color-mix(in_oklab,var(--tone-green)_45%,white),var(--tone-teal))]",
  "bg-[radial-gradient(circle_at_32%_28%,color-mix(in_oklab,var(--tone-violet)_45%,white),var(--tone-sky))]",
];

export function Avatar({ name, src, size = "size-7" }: { name: string; src?: string; size?: string }) {
  if (src) return <img src={src} alt="" className={`${size} shrink-0 rounded-pill object-cover`} />;
  const hash = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return (
    <span
      aria-hidden
      title={name}
      className={`${size} inline-block shrink-0 rounded-pill ${avatarGradients[hash % avatarGradients.length]} shadow-[inset_0_1px_2px_oklch(100%_0_0/0.55),inset_0_-2px_4px_oklch(0%_0_0/0.18)]`}
    />
  );
}

export function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? value : 0);
  const previous = useRef(0);
  useEffect(() => {
    if (reduced) {
      setShown(value);
      previous.current = value;
      return;
    }
    const controls = animate(previous.current, value, {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setShown(Number.isInteger(value) ? Math.round(latest) : Math.round(latest * 10) / 10),
    });
    previous.current = value;
    return () => controls.stop();
  }, [value, reduced]);
  return (
    <span className="tabular-nums">
      {Number.isInteger(shown) ? formatCount(shown) : shown.toFixed(1)}
      {suffix}
    </span>
  );
}

export function StatusPill({ status, labels }: { status: HelpArticleStatus; labels: HelpCenterLabels }) {
  const map = {
    published: { icon: Globe, text: labels.published, cls: "bg-tone-green/10 text-tone-green" },
    draft: { icon: PencilLine, text: labels.draft, cls: "bg-surface-muted text-secondary" },
    review: { icon: Clock, text: labels.inReview, cls: "bg-accent/10 text-accent-strong dark:text-accent" },
  } as const;
  const entry = map[status];
  const Icon = entry.icon;
  return (
    <span className={`inline-flex shrink-0 items-center h-[18px] gap-1 rounded-pill px-2 text-[11px] leading-none ${entry.cls}`}>
      <Icon className="size-3.5" aria-hidden />
      {entry.text}
    </span>
  );
}

export function MarkTile({ mark, logoUrl, size = "size-8" }: { mark?: string; logoUrl?: string; size?: string }) {
  if (logoUrl) return <img src={logoUrl} alt="" className={`${size} shrink-0 rounded-control object-cover`} />;
  if (!mark) return null;
  return (
    <span aria-hidden className={`${size} inline-flex shrink-0 items-center justify-center rounded-control bg-surface-muted text-xs font-bold text-secondary ring-1 ring-border`}>
      {mark.slice(0, 2)}
    </span>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-6 py-14 text-center">
      <p className="text-base font-medium text-foreground">{title}</p>
      {hint ? <p className="max-w-sm text-sm text-secondary">{hint}</p> : null}
    </div>
  );
}

export { fill };
