import type { CSSProperties, ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Building2, Check } from "lucide-react";
import { FigmaLogo, LinearLogo, NotionLogo, StripeLogo, VercelLogo } from "../../lib/brand-icons";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { SmartFormFillField, SmartFormFillLabels } from "./types";
import type { FieldMeta } from "./use-fill";

/** Primary fill: accent in light, lifted to L0.63 in dark for a white label. */
export const accentFill: CSSProperties = {
  background: "light-dark(var(--accent), oklch(from var(--accent) max(l, 0.63) c h))",
};

export const barButton =
  "inline-flex h-8 items-center gap-1.5 rounded-[13px] px-3 text-[12px] leading-[17.4px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none";
export const ghostButton = `${barButton} text-secondary hover:bg-surface-muted hover:text-foreground`;
export const softButton = `${barButton} bg-[color-mix(in_oklab,var(--surface-muted)_80%,var(--surface))] text-foreground hover:bg-[color-mix(in_oklab,var(--surface-muted)_82%,var(--surface))]`;
export const primaryButton = `${barButton} text-white disabled:opacity-52`;

/** Crossfade with a 2px rise, shared by labels, badges and status. */
export function Swap({ id, reduced, children, className = "" }: {
  id: string; reduced: boolean; children: ReactNode; className?: string;
}) {
  return (
    <span className={`relative inline-grid ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={id}
          initial={{ opacity: 0, y: reduced ? 0 : 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : -2 }}
          transition={pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.enter })}
          className="col-start-1 row-start-1 inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export type FieldState = "filled" | "review" | "checked" | "edited";

export function Badge({ state, confidence, labels, reduced }: {
  state: FieldState; confidence: number;
  labels: { review: string; checked: string; edited: string }; reduced: boolean;
}) {
  const pct = `${Math.round(confidence * 100)}%`;
  const text = state === "review" ? `${pct} · ${labels.review}`
    : state === "checked" ? labels.checked
    : state === "edited" ? labels.edited : pct;
  const tone = state === "review" ? "var(--tone-amber)"
    : state === "edited" ? "var(--text-muted)" : "var(--tone-green)";
  return (
    <Swap id={text} reduced={reduced}>
      <span
        style={{ "--badge": tone } as CSSProperties}
        className="inline-flex h-5 items-center rounded-full bg-[color-mix(in_oklab,var(--badge)_13%,transparent)] px-2 text-[12px] leading-[18px] font-medium text-[color-mix(in_oklab,var(--badge)_82%,var(--foreground))] tabular-nums"
      >
        <bdi dir="ltr">{text}</bdi>
      </span>
    </Swap>
  );
}

export interface SourceSpan { fieldId: string; start: number; end: number; review: boolean }

/** Pasted text with each extracted source tinted; the active field reads stronger. */
export function SourceView({ text, spans, activeId, onHover }: {
  text: string; spans: SourceSpan[]; activeId: string | null;
  onHover: (id: string | null) => void;
}) {
  const sorted = [...spans].sort((a, b) => a.start - b.start);
  const parts: ReactNode[] = [];
  let cursor = 0;
  sorted.forEach((span, i) => {
    if (span.start < cursor) return;
    parts.push(<span key={`t${i}`}>{text.slice(cursor, span.start)}</span>);
    const active = span.fieldId === activeId;
    const tone = span.review ? "var(--tone-amber)" : "var(--accent)";
    parts.push(
      <mark
        key={`m${i}`}
        style={{ "--mark": tone } as CSSProperties}
        onMouseEnter={() => onHover(span.fieldId)}
        onMouseLeave={() => onHover(null)}
        className={`rounded-[4px] px-[2px] py-px text-foreground transition-colors duration-160 ${
          active
            ? "bg-[color-mix(in_oklab,var(--mark)_30%,transparent)]"
            : span.review
              ? "bg-[color-mix(in_oklab,var(--mark)_16%,transparent)]"
              : "bg-[color-mix(in_oklab,var(--mark)_10%,transparent)]"
        }`}
      >
        {text.slice(span.start, span.end)}
      </mark>,
    );
    cursor = span.end;
  });
  parts.push(<span key="end">{text.slice(cursor)}</span>);
  return <>{parts}</>;
}

const BUILT_IN: Record<string, (size: number) => ReactNode> = {
  stripe: (s) => <StripeLogo size={s} />,
  linear: (s) => <LinearLogo size={s} />,
  vercel: (s) => <VercelLogo size={s} />,
  figma: (s) => <FigmaLogo size={s} />,
  notion: (s) => <NotionLogo size={s} />,
};

export function CompanyMark({ company, resolveLogo }: {
  company: string;
  resolveLogo?: (company: string) => ReactNode | undefined;
}) {
  const custom = company ? resolveLogo?.(company) : undefined;
  const builtIn = company ? BUILT_IN[company.trim().toLowerCase()] : undefined;
  return (
    <span aria-hidden className="pointer-events-none absolute start-3 top-1/2 flex size-4 -translate-y-1/2 items-center justify-center text-muted">
      {custom ?? (builtIn ? builtIn(16) : <Building2 size={16} />)}
    </span>
  );
}


/** One labelled input with its confidence badge, flash tint and review check. */
export function FormField({ field, value, entry, labels, reduced, resolveLogo, inputRef, onEdit, onCheck, onActive }: {
  field: SmartFormFillField;
  value: string;
  entry?: FieldMeta;
  labels: SmartFormFillLabels;
  reduced: boolean;
  resolveLogo?: (company: string) => ReactNode | undefined;
  inputRef: (el: HTMLInputElement | null) => void;
  onEdit: (value: string) => void;
  onCheck: () => void;
  onActive: (id: string | null) => void;
}) {
  const review = entry?.state === "review";
  const descId = `sff-${field.id}-desc`;
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${field.span === 2 ? "col-span-2 @max-[440px]:col-span-1" : ""}`}>
      <div className="flex h-[18px] items-center justify-between gap-2">
        <label htmlFor={`sff-${field.id}`} className="truncate text-[12px] leading-[18px] text-secondary">
          <bdi>{field.label}</bdi>
        </label>
        {entry && <Badge state={entry.state} confidence={entry.confidence} labels={labels} reduced={reduced} />}
      </div>
      <div className="relative">
        {field.kind === "company" && <CompanyMark company={value} resolveLogo={resolveLogo} />}
        <input
          id={`sff-${field.id}`}
          ref={inputRef}
          type={field.kind === "email" ? "email" : field.kind === "tel" ? "tel" : "text"}
          autoComplete={field.autoComplete}
          dir="auto"
          value={value}
          placeholder={field.placeholder}
          aria-invalid={review || undefined}
          aria-describedby={entry ? descId : undefined}
          onChange={(e) => onEdit(e.target.value)}
          onMouseEnter={() => onActive(field.id)}
          onMouseLeave={() => onActive(null)}
          onFocus={() => onActive(field.id)}
          onBlur={() => onActive(null)}
          className={`h-10 w-full rounded-[12px] border bg-surface text-[13px] leading-5 text-foreground outline-none transition-colors placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent ${
            field.kind === "company" ? "ps-[38px] pe-3" : "px-3"
          } ${review ? "border-[color-mix(in_oklab,var(--tone-amber)_62%,var(--border))] pe-10" : "border-border"}`}
        />
        {entry && !reduced && (
          <motion.span
            key={entry.flash}
            aria-hidden
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 rounded-[12px] bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]"
          />
        )}
        {review && (
          <button
            type="button"
            aria-label={labels.markCorrect.replace("{field}", field.label.toLowerCase())}
            onClick={onCheck}
            className="absolute end-1 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Check size={14} aria-hidden />
          </button>
        )}
        {entry && (
          <span id={descId} className="sr-only">
            {entry.state === "edited"
              ? labels.editedAfter
              : `${labels.filledByAi.replace("{n}", String(Math.round(entry.confidence * 100)))}${review && entry.note ? `, ${labels.needsReview.replace("{note}", entry.note)}` : ""}`}
          </span>
        )}
      </div>
    </div>
  );
}
