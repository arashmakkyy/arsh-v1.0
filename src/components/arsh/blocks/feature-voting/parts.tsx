import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Calendar, Check, Clock, Loader } from "lucide-react";
import {
  FigmaLogo,
  GitHubLogo,
  LinearLogo,
  NotionLogo,
  OktaLogo,
  SlackLogo,
} from "./brand-icons";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { FeatureMark, FeatureRequest, FeatureStatus, FeatureVoter } from "./types";

export const ACCENT_BG =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.05, 0.63)) c h))";
export const ACCENT_TEXT =
  "light-dark(var(--accent), oklch(from var(--accent) calc(l + 0.17) calc(c - 0.01) h))";

export const primaryBtn =
  "inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-[13px] px-3 text-[13px] font-medium text-white transition-[filter,opacity] hover:brightness-[1.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:pointer-events-none disabled:opacity-50";
export const secondaryBtn =
  "inline-flex h-8 shrink-0 items-center justify-center rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:pointer-events-none disabled:opacity-50";

/** Count whose changed digits roll up on a vote and down on an unvote. */
export function RollNumber({ value, className }: { value: number; className?: string }) {
  const reduced = useReducedMotion();
  const prev = useRef(value);
  const dir = value >= prev.current ? 1 : -1;
  useEffect(() => {
    prev.current = value;
  }, [value]);
  const text = value.toLocaleString("en-US");
  const chars = [...text];
  return (
    <span
      dir="ltr"
      aria-hidden="true"
      className={cn("inline-flex h-5 items-start overflow-hidden leading-5 tabular-nums", className)}
    >
      {chars.map((ch, i) => (
        <span key={chars.length - i} className="relative inline-block h-5">
          <motion.span
            key={ch}
            className="block h-5"
            initial={reduced ? false : { y: dir > 0 ? "100%" : "-100%", opacity: 0.4 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={pickTransition(reduced, { duration: 0.32, ease: motionTokens.ease.standard })}
          >
            {ch}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

const STATUS: Record<
  FeatureStatus,
  { label: string; Icon: typeof Check; tone: string }
> = {
  review: {
    label: "Under review",
    Icon: Clock,
    tone: "light-dark(oklch(from var(--text-secondary) calc(l - 0.02) c h), var(--text-secondary))",
  },
  planned: {
    label: "Planned",
    Icon: Calendar,
    tone: "light-dark(oklch(from var(--tone-amber) calc(l + 0.02) calc(c + 0.03) h), oklch(from var(--tone-amber) calc(l + 0.02) calc(c + 0.03) 78))",
  },
  progress: {
    label: "In progress",
    Icon: Loader,
    tone: ACCENT_TEXT,
  },
  shipped: {
    label: "Shipped",
    Icon: Check,
    tone: "light-dark(oklch(from var(--tone-green) calc(l + 0.02) calc(c + 0.045) 150), oklch(from var(--tone-green) calc(l - 0.01) calc(c + 0.035) 150))",
  },
};

export function statusLabel(status: FeatureStatus): string {
  return STATUS[status].label;
}

export function StatusBadge({ status }: { status: FeatureStatus }) {
  const { label, Icon, tone } = STATUS[status];
  return (
    <span
      className="inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-full border px-2 text-xs font-medium leading-5"
      style={{
        color: tone,
        backgroundColor: `light-dark(color-mix(in oklab, ${tone} 7%, var(--surface)), color-mix(in oklab, ${tone} 15%, var(--surface)))`,
        borderColor: `light-dark(color-mix(in oklab, ${tone} 20%, var(--surface)), color-mix(in oklab, ${tone} 32%, var(--surface)))`,
      }}
    >
      <Icon size={14} strokeWidth={1.5} aria-hidden="true" />
      <bdi dir="ltr">{label}</bdi>
    </span>
  );
}

export function StatusGlyph({ status }: { status: FeatureStatus }) {
  const { Icon, tone } = STATUS[status];
  return (
    <span className="inline-flex size-3.5 shrink-0 items-center justify-center" style={{ color: tone }}>
      <Icon size={14} strokeWidth={1.5} aria-hidden="true" />
    </span>
  );
}

const MARKS: Record<FeatureMark, typeof LinearLogo> = {
  linear: LinearLogo,
  okta: OktaLogo,
  slack: SlackLogo,
  notion: NotionLogo,
  github: GitHubLogo,
  figma: FigmaLogo,
};

export function TagMark({ mark }: { mark: FeatureMark }) {
  const Logo = MARKS[mark];
  return (
    <span className="inline-flex size-3.5 shrink-0 items-center justify-center text-foreground [&_svg]:size-3.5">
      <Logo size={14} />
    </span>
  );
}

/**
 * Glossy voter orb (the reference ships pale iridescent avatar images,
 * pixel-identical in both themes): mint, blue with a peach bottom crescent,
 * cyan over violet, lavender over cyan. Absolute lightness/chroma pinned to
 * the reference samples; hue rides the tone tokens.
 */
const orb = (tone: string, l: number, c: number, dh = 0) =>
  `oklch(from var(${tone}) ${l} ${c} calc(h + ${dh}))`;
const ORB_GLOSS =
  "radial-gradient(circle at 30% 16%, color-mix(in oklab, var(--control-thumb) 95%, transparent) 0%, color-mix(in oklab, var(--control-thumb) 38%, transparent) 22%, transparent 46%)";
const ORB_LAYERS: string[][] = [
  [ORB_GLOSS,
    `radial-gradient(ellipse 105% 56% at 50% 112%, ${orb("--tone-teal", 0.72, 0.11, 14)} 0 44%, transparent 84%)`, `radial-gradient(circle at 42% 44%, ${orb("--tone-teal", 0.87, 0.13, -24)} 0%, ${orb("--tone-teal", 0.8, 0.14, -14)} 56%, transparent 84%)`,
    `linear-gradient(160deg, ${orb("--tone-teal", 0.86, 0.09, -12)}, ${orb("--tone-teal", 0.6, 0.11, 16)})`,],
  [ORB_GLOSS,
    `radial-gradient(ellipse 105% 54% at 50% 112%, ${orb("--tone-amber", 0.88, 0.06, 4)} 0 42%, transparent 82%)`, `radial-gradient(circle at 46% 46%, ${orb("--tone-sky", 0.68, 0.15, 20)} 0%, ${orb("--tone-sky", 0.6, 0.17, 22)} 58%, transparent 84%)`,
    `linear-gradient(160deg, ${orb("--tone-sky", 0.82, 0.09, 16)}, ${orb("--tone-sky", 0.56, 0.15, 24)})`,],
  [ORB_GLOSS,
    `radial-gradient(ellipse 105% 58% at 50% 114%, ${orb("--tone-sky", 0.56, 0.13, 34)} 0 44%, transparent 84%)`, `radial-gradient(circle at 44% 42%, ${orb("--tone-sky", 0.82, 0.1, -16)} 0%, ${orb("--tone-sky", 0.74, 0.12, -10)} 56%, transparent 84%)`,
    `linear-gradient(160deg, ${orb("--tone-sky", 0.84, 0.08, -8)}, ${orb("--tone-sky", 0.58, 0.13, 22)})`,],
  [ORB_GLOSS,
    `radial-gradient(ellipse 105% 56% at 50% 112%, ${orb("--tone-violet", 0.78, 0.09, -52)} 0 44%, transparent 84%)`, `radial-gradient(circle at 46% 44%, ${orb("--tone-violet", 0.72, 0.14, 6)} 0%, ${orb("--tone-violet", 0.64, 0.16, 8)} 58%, transparent 84%)`,
    `linear-gradient(160deg, ${orb("--tone-violet", 0.86, 0.07, -6)}, ${orb("--tone-violet", 0.6, 0.14, 4)})`,],
  [ORB_GLOSS,
    `radial-gradient(ellipse 105% 56% at 50% 112%, ${orb("--tone-orchid", 0.8, 0.09, -4)} 0 44%, transparent 84%)`, `radial-gradient(circle at 44% 44%, ${orb("--tone-rose", 0.84, 0.1, 2)} 0%, ${orb("--tone-rose", 0.76, 0.13, 4)} 56%, transparent 84%)`,
    `linear-gradient(160deg, ${orb("--tone-rose", 0.88, 0.06, 0)}, ${orb("--tone-rose", 0.64, 0.13, 8)})`,],
];
const ORB_RIMS = [orb("--tone-teal", 0.5, 0.08, 18), orb("--tone-sky", 0.48, 0.12, 24), orb("--tone-sky", 0.52, 0.11, 4), orb("--tone-violet", 0.52, 0.12, -2), orb("--tone-rose", 0.56, 0.11, 4)];

function Face({ voter, index }: { voter: FeatureVoter; index: number }) {
  const kind = index % ORB_LAYERS.length;
  return (
    <span
      className="relative inline-flex size-7 shrink-0 overflow-hidden rounded-full border border-border bg-surface-muted"
      style={{ boxShadow: "0 0 0 2px var(--surface)", marginInlineStart: index === 0 ? 0 : -8 }}
    >
      {voter.src ? (
        <img src={voter.src} alt="" className="size-full object-cover" />
      ) : (
        <span
          aria-hidden="true"
          className="size-full rounded-full"
          style={{
            background: (ORB_LAYERS[kind] ?? []).join(","),
            boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${ORB_RIMS[kind]} 82%, transparent), inset -3px -4px 6px color-mix(in oklab, var(--foreground) 12%, transparent)`,
          }}
        />
      )}
    </span>
  );
}

/** Hover/focus card with the latest voters' faces and names. */
export function VotersPeek({
  request,
  currentUser,
}: {
  request: FeatureRequest;
  currentUser: { name: string; src?: string };
}) {
  const voters = request.voters ?? [];
  const faces: FeatureVoter[] = request.voted
    ? [{ name: currentUser.name, src: currentUser.src }, ...voters]
    : voters;
  const shownNames = request.voted
    ? ["You", ...voters.map((v) => v.name)].slice(0, 2)
    : voters.map((v) => v.name).slice(0, 2);
  const others = Math.max(0, request.votes - shownNames.length);
  if (faces.length === 0) return null;
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 2 }}
      transition={{ duration: 0.18, ease: motionTokens.ease.standard }}
      className="pointer-events-none absolute -start-1 bottom-[calc(100%+6px)] z-20 flex w-[300px] max-w-[calc(100vw-48px)] items-center gap-2.5 rounded-[10px] border border-border bg-surface py-2 pe-3 ps-2"
      style={{
        boxShadow:
          "0 8px 24px -8px color-mix(in oklab, var(--foreground) 16%, transparent), 0 1px 3px color-mix(in oklab, var(--foreground) 6%, transparent)",
      }}
    >
      <span className="flex shrink-0">
        {faces.slice(0, 4).map((v, i) => (
          <Face key={`${v.name}-${i}`} voter={v} index={i} />
        ))}
      </span>
      <span dir="ltr" className="min-w-0 text-xs leading-[18px] text-muted">
        {shownNames.map((name, i) => (
          <span key={name}>
            {i > 0 && ", "}
            <span className="font-medium text-foreground">{name}</span>
          </span>
        ))}
        {others > 0 && <> and {others.toLocaleString("en-US")} others</>}
      </span>
    </motion.div>
  );
}
