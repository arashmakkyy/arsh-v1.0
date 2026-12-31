import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import {
  BookOpen, Briefcase, CalendarCheck, CodeXml, Eye, KeyRound, Mail, Star, Users,
} from "lucide-react";
import { FigmaLogo, LinearLogo, NotionLogo, RampLogo, RetoolLogo, VercelLogo } from "./brand-icons";
import type { Lead, LeadSignalKind } from "./types";

const MARKS = {
  vercel: VercelLogo, ramp: RampLogo, linear: LinearLogo,
  notion: NotionLogo, retool: RetoolLogo, figma: FigmaLogo,
} as const;

export function CompanyMark({ lead }: { lead: Lead }) {
  if (lead.mark && typeof lead.mark !== "string") return <>{lead.mark}</>;
  const markId = typeof lead.mark === "string" ? lead.mark : null;
  const Logo = markId && markId in MARKS ? MARKS[markId as keyof typeof MARKS] : null;
  if (Logo && markId === "retool") {
    // Retool ships as a wordmark; frame its glyph like the reference mark.
    return (
      <span dir="ltr" aria-hidden="true" className="block size-5 overflow-hidden">
        <Logo size={20} className="h-5 w-[93px] max-w-none shrink-0 dark:[&_path]:fill-[color:var(--foreground)]" />
      </span>
    );
  }
  if (Logo) return <Logo size={20} className="text-foreground" />;
  return (
    <span aria-hidden="true" className="grid size-5 place-items-center rounded-md bg-surface-muted text-[11px] font-medium text-secondary">
      {lead.company.slice(0, 1)}
    </span>
  );
}

const SIGNAL_ICONS = {
  pricing: Eye, team: Users, hiring: Briefcase, email: Mail, demo: CalendarCheck,
  stack: CodeXml, docs: BookOpen, repo: Star, security: KeyRound,
} as const;

export function SignalIcon({ kind }: { kind: LeadSignalKind }) {
  const Icon = SIGNAL_ICONS[kind];
  return <Icon size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />;
}

/** Score ring: arc and number share one motion value and count up together. */
export function ScoreRing({ score, scoring }: { score: number; scoring: boolean }) {
  const reduced = useReducedMotion();
  const value = useMotionValue(0);
  const arc = useTransform(value, (v) => Math.max(0, Math.min(1, v / 100)));
  const labelRef = useRef<HTMLSpanElement>(null);
  const target = scoring ? 0 : score;

  useEffect(() => {
    if (reduced) {
      value.set(target);
      if (labelRef.current) labelRef.current.textContent = String(target);
      return;
    }
    const controls = animate(value, target, {
      duration: 0.64, ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => { if (labelRef.current) labelRef.current.textContent = String(Math.round(v)); },
    });
    return () => controls.stop();
  }, [target, reduced, value]);

  const band = score >= 80 ? "var(--ls-good)" : score >= 60 ? "var(--ls-mid)" : "var(--ls-weak)";
  return (
    <span aria-hidden="true" className="relative grid size-9 shrink-0 place-items-center">
      <svg viewBox="0 0 36 36" className="size-9 -rotate-90">
        <circle cx="18" cy="18" r="15" fill="none" strokeWidth="2.5"
          stroke="color-mix(in oklab, var(--foreground) 9%, transparent)" />
        {!scoring && (
          <motion.circle cx="18" cy="18" r="15" fill="none" strokeWidth="2.5" strokeLinecap="round"
            pathLength={1} style={{ pathLength: arc, stroke: band }} />
        )}
        {scoring && (
          <motion.circle cx="18" cy="18" r="15" fill="none" strokeWidth="2.5" strokeLinecap="round"
            strokeDasharray="0.18 0.82" pathLength={1} className="origin-center"
            style={{ stroke: "var(--ls-weak)" }}
            animate={reduced ? undefined : { rotate: 360 }}
            transition={{ duration: 1.1, ease: "linear", repeat: Infinity }} />
        )}
      </svg>
      <span ref={labelRef} className="absolute text-xs leading-3 tabular-nums text-foreground">0</span>
    </span>
  );
}

/** Shimmering placeholder line while a lead is being scored. */
export function ShimmerText({ children }: { children: string }) {
  const reduced = useReducedMotion();
  return (
    <span className="relative inline-block max-w-full truncate">
      <span className="text-muted">{children}</span>
      {!reduced && (
        <motion.span aria-hidden="true"
          className="absolute inset-0 truncate bg-[linear-gradient(100deg,transparent_20%,color-mix(in_oklab,var(--foreground)_55%,transparent)_50%,transparent_80%)] bg-clip-text text-transparent"
          style={{ backgroundSize: "200% 100%" }}
          animate={{ backgroundPosition: ["120% 0", "-80% 0"] }}
          transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}>
          {children}
        </motion.span>
      )}
    </span>
  );
}
