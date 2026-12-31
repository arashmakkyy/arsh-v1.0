import { motion } from "motion/react";
import { ArrowRight, X } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { LogoFieldBrand, LogoFieldLabels } from "./types";

/** Brand mark inside its 30px (tile) or 36px (panel) box. */
export function BrandMark({ brand, panel = false }: { brand: LogoFieldBrand; panel?: boolean }) {
  const box = panel ? "h-9 w-9" : "h-[30px] w-[30px]";
  return (
    <span aria-hidden="true" className={cn("flex shrink-0 items-center justify-center text-foreground", box, panel && "[&_svg]:h-9 [&_svg]:w-9")}>
      {brand.logo ?? (brand.src ? (
        <img src={brand.src} alt="" className="h-full w-full object-contain" draggable={false} />
      ) : brand.mask ? (
        <span
          className="h-full w-full bg-foreground"
          style={{
            maskImage: `url(${brand.mask})`, WebkitMaskImage: `url(${brand.mask})`,
            maskSize: "contain", WebkitMaskSize: "contain",
            maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat",
            maskPosition: "center", WebkitMaskPosition: "center",
          }}
        />
      ) : (
        <span className="font-[family-name:var(--font-display)] text-[20px] font-medium text-secondary">{brand.name[0]}</span>
      ))}
    </span>
  );
}

/** Gradient-orb avatar fallback, pinned per person, identical light/dark. */
export function OrbAvatar({ name, photo, hue = 260 }: { name: string; photo?: string; hue?: number }) {
  if (photo) return <img src={photo} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />;
  return (
    <span
      aria-hidden="true"
      title={name}
      className="block h-8 w-8 shrink-0 rounded-full"
      style={{
        background: [
          `radial-gradient(circle at 30% 26%, oklch(95% 0.04 ${hue - 80}) 0%, transparent 52%)`,
          `radial-gradient(circle at 26% 80%, oklch(74% 0.13 ${hue + 65}) 0%, transparent 46%)`,
          `radial-gradient(ellipse 62% 96% at 84% 46%, oklch(70% 0.16 ${hue + 55}) 0%, transparent 72%)`,
          `radial-gradient(circle at 34% 42%, oklch(86% 0.09 ${hue - 78}) 0%, oklch(64% 0.13 ${hue - 28}) 100%)`,
        ].join(", "),
        boxShadow: "inset 0 0 0 1px oklch(38% 0.1 275 / 0.45), inset -3px 0 6px oklch(40% 0.12 285 / 0.35)",
      }}
    />
  );
}

export function CaseStudyPanel({
  brand, labels, reduced, onClose, closeRef,
}: {
  brand: LogoFieldBrand;
  labels: LogoFieldLabels;
  reduced: boolean;
  onClose: () => void;
  closeRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const cs = brand.caseStudy!;
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${brand.name}: ${labels.story}`}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 6 }}
      transition={pickTransition(reduced, motionTokens.spring.gentle)}
      className="absolute inset-0 z-10 m-auto flex h-fit w-[min(460px,calc(100%-2rem))] flex-col gap-5 rounded-3xl border border-border bg-surface p-6 pt-[22px] text-start shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_6px_-2px_oklch(0%_0_0/0.05)]"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex h-9 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BrandMark brand={brand} panel />
          <span className="text-[15px] font-medium leading-[21.75px] text-foreground">
            <bdi dir="ltr">{brand.name}</bdi>
          </span>
        </div>
        <button
          ref={closeRef}
          type="button"
          aria-label={labels.close}
          onClick={onClose}
          className="-me-2 flex h-8 w-[42px] items-center justify-center rounded-[13px] border border-transparent text-secondary outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
        >
          <X size={16} strokeWidth={1.5} aria-hidden />
        </button>
      </div>
      <div className="flex flex-col">
        <p className="flex flex-col">
          <span className="font-[family-name:var(--font-display)] text-[32px] font-medium leading-8 tracking-[-0.96px] text-accent">
            <bdi dir="ltr">{cs.stat}</bdi>
          </span>
          <span className="mt-0.5 text-[14px] leading-[20.3px] text-secondary">{cs.statLabel}</span>
        </p>
        <blockquote className="mt-[18px] text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground">
          {cs.quote}
        </blockquote>
        <div className="mt-[18px] flex items-center gap-2.5">
          <OrbAvatar name={cs.person.name} photo={cs.person.photo} hue={cs.person.hue} />
          <span className="flex flex-col">
            <span className="text-[13px] font-medium leading-[18.85px] text-foreground">
              <bdi dir="ltr">{cs.person.name}</bdi>
            </span>
            <span className="text-[12px] leading-[17.4px] text-muted">{cs.person.role}</span>
          </span>
        </div>
        {cs.href && (
          <a
            href={cs.href}
            className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-accent outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
          >
            {labels.fullStory}
            <ArrowRight size={14} strokeWidth={1.5} aria-hidden className="rtl:-scale-x-100" />
          </a>
        )}
      </div>
    </motion.div>
  );
}
