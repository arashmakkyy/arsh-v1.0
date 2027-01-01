import { Check, Smartphone } from "lucide-react";
import { cn } from "./cn";
import type { Health, Priority, ProjectIcon, Stage } from "./types";

/** Stage ring: planned hollow, in-progress amber half, review blue dot, done check. */
export function StageRing({ stage, size = 16, className }: { stage: Stage; size?: number; className?: string }) {
  if (stage === "Done") {
    return <Check size={size} strokeWidth={1.8} className={cn("shrink-0 text-muted", className)} aria-hidden="true" />;
  }
  const color = stage === "In progress" ? "var(--tone-amber)" : stage === "Review" ? "var(--tone-sky)" : "var(--text-muted)";
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={cn("shrink-0", className)}>
      <circle cx="8" cy="8" r="6.2" fill="none" stroke={color} strokeWidth="1.6" opacity={stage === "Planned" ? 0.75 : 1} />
      {stage === "In progress" ? <path d="M8 3.4a4.6 4.6 0 0 1 0 9.2Z" fill={color} /> : null}
      {stage === "Review" ? <circle cx="8" cy="8" r="2.6" fill={color} /> : null}
    </svg>
  );
}

const BARS: Record<Priority, number> = { Low: 1, Medium: 2, High: 3, Urgent: 3 };

/** Rounded speech bubble with three dots, as in the reference comment count. */
export function CommentGlyph({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor"
      strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      className={cn("shrink-0", className)}>
      <path d="M8 2.6c3.1 0 5.6 2.2 5.6 5s-2.5 5-5.6 5c-.7 0-1.4-.1-2-.3L3.3 13.8l.7-2.2C3 10.5 2.4 9.1 2.4 7.6c0-2.8 2.5-5 5.6-5Z" />
      <circle cx="5.4" cy="7.6" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="8" cy="7.6" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="10.6" cy="7.6" r="0.85" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Priority signal bars; urgent renders in the danger tone. */
export function PriorityBars({ priority, className }: { priority: Priority; className?: string }) {
  const filled = BARS[priority];
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className={cn("shrink-0", className)}>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={1 + i * 4.4} y={10 - i * 3.4} width="2.8" height={3 + i * 3.4} rx="0.8"
          fill={i < filled ? (priority === "Urgent" ? "var(--danger)" : "currentColor") : "currentColor"}
          opacity={i < filled ? 1 : 0.25} />
      ))}
    </svg>
  );
}

export function ProjectGlyph({ icon, tone, size = 16, className }: {
  icon: ProjectIcon; tone: string; size?: number; className?: string;
}) {
  const style = { color: tone };
  if (icon === "cart") {
    // Solid filled cart as in the reference: thick basket, two inner bars, square wheels.
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={tone} strokeWidth="3"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("shrink-0", className)}>
        <path d="M2.6 4.4h3.2l1.1 2.2" />
        <path d="M6.9 6.6h14.6l-1.7 8a2.2 2.2 0 0 1-2.1 1.7H10a2.2 2.2 0 0 1-2.1-1.7L6.9 6.6Z" />
        <rect x="10.1" y="9.6" width="2.3" height="4.4" rx="0.6" fill={tone} stroke="none" opacity="0.55" />
        <rect x="14.6" y="9.6" width="2.3" height="4.4" rx="0.6" fill={tone} stroke="none" opacity="0.55" />
        <rect x="8.6" y="19.4" width="3.1" height="3.1" rx="0.7" fill={tone} stroke="none" />
        <rect x="16.4" y="19.4" width="3.1" height="3.1" rx="0.7" fill={tone} stroke="none" />
      </svg>
    );
  }
  if (icon === "phone") return <Smartphone size={size} strokeWidth={1.6} style={style} className={cn("shrink-0", className)} aria-hidden="true" />;
  if (icon === "api") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={tone} strokeWidth="1.6"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("shrink-0", className)}>
        <circle cx="6" cy="6" r="2.6" /><circle cx="18" cy="8" r="2.6" /><circle cx="9" cy="18" r="2.6" />
        <path d="M8.3 7.2 15.5 7.7M7.2 8.4l1 7M16.4 10.2l-5 5.6" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={tone} strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("shrink-0", className)}>
      <circle cx="12" cy="12" r="9" /><path d="M8.5 16.5 12 7.5l3.5 9M9.8 13.4h4.4" />
    </svg>
  );
}

const HEALTH_COLOR: Record<Health, string> = {
  "On track": "var(--success)", "At risk": "var(--warning)",
  "Off track": "var(--danger)", Paused: "var(--text-muted)",
};

/** Sidebar completion ring filled in the health colour. */
export function HealthRing({ health, pct, size = 16 }: { health: Health; pct: number; size?: number }) {
  const r = 6.4;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className="shrink-0 -rotate-90">
      <circle cx="8" cy="8" r={r} fill="none" stroke="var(--border-strong)" strokeWidth="1.8" opacity="0.55" />
      <circle cx="8" cy="8" r={r} fill="none" stroke={HEALTH_COLOR[health]} strokeWidth="1.8"
        strokeLinecap="round" strokeDasharray={`${(pct / 100) * c} ${c}`} />
    </svg>
  );
}

/** Fictional workspace mark: notched square, as in the reference. */
export function WorkspaceMark({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0", className)}>
      <path fill="currentColor" fillRule="evenodd"
        d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19Zm-5.6 12.1a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8Z" />
    </svg>
  );
}
