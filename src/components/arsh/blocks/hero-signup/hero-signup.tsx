"use client";

import { useId, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { MeshBackground, useMeshPalette } from "./mesh";
import { FootnoteLine, RollingNumber, SocialProof, Spinner } from "./parts";
import { useHeroSignup, type HeroSignupState } from "./use-hero-signup";

export type { HeroSignupState };

export interface HeroSignupProps {
  title?: ReactNode;
  description?: ReactNode;
  placeholder?: string;
  buttonLabel?: string;
  shortButtonLabel?: string;
  footnote?: ReactNode;
  count?: number;
  people?: { name: string; src: string }[];
  proof?: (count: ReactNode) => ReactNode;
  hue?: number;
  onSubscribe?: (email: string) => void | number | Promise<void | number>;
  onStateChange?: (state: HeroSignupState) => void;
  className?: string;
}

const rise = {
  hidden: { opacity: 0, y: 14 },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { ...motionTokens.spring.gentle, delay },
  }),
};

export function HeroSignup({
  title = "Close the month in an afternoon",
  description,
  placeholder = "you@company.com",
  buttonLabel = "Join waitlist",
  shortButtonLabel = "Join",
  footnote = "One email when your invite is ready. Nothing else.",
  count = 1283,
  people,
  proof,
  hue,
  onSubscribe,
  onStateChange,
  className,
}: HeroSignupProps) {
  const reduced = useReducedMotion() ?? false;
  const fieldId = useId();
  const hero = useHeroSignup({ count, onSubscribe, onStateChange });
  const palette = useMeshPalette(hero.sectionRef, hue);
  const { state } = hero;
  const clipFrom = hero.rtl
    ? `inset(6px calc(100% - ${hero.buttonWidth}px) 6px 6px round 22px)`
    : `inset(6px 6px 6px calc(100% - ${hero.buttonWidth}px) round 22px)`;
  const words = typeof title === "string" ? title.split(" ") : null;

  return (
    <section
      ref={hero.sectionRef}
      className={cn(
        "@container relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-background font-sans text-foreground antialiased",
        className,
      )}
    >
      <MeshBackground dark={palette.dark} hue={palette.hue} />
      <div className="relative z-10 flex w-full max-w-[492px] flex-col items-center px-4 py-16 text-center">
        <motion.h1
          dir="auto"
          className="max-w-[400px] font-[family-name:var(--font-display)] text-[clamp(34px,9.92cqw,40px)] leading-[1.1] font-medium tracking-[-0.03em] [text-wrap:balance]"
          initial={reduced ? false : "hidden"}
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.055 } } }}
        >
          {words
            ? words.map((word, i) => (
                <motion.span key={i} className="inline-block" variants={rise} custom={0}>
                  {word}
                  {i < words.length - 1 ? "\u00A0" : ""}
                </motion.span>
              ))
            : title}
        </motion.h1>
        {description ? (
          <motion.p
            dir="auto"
            className="mt-[18px] text-[17px] leading-[1.4] tracking-[-0.15px] text-secondary @max-[640px]:max-w-[315px] @max-[640px]:text-[15px] @max-[640px]:leading-[21px]"
            variants={rise}
            custom={0.32}
            initial={reduced ? false : "hidden"}
            animate="show"
          >
            {description}
          </motion.p>
        ) : null}
        <motion.div
          className="mt-8 w-full max-w-[460px]"
          variants={rise}
          custom={0.42}
          initial={reduced ? false : "hidden"}
          animate="show"
        >
          <motion.form
            noValidate
            onSubmit={hero.submit}
            key={hero.shake}
            animate={hero.shake && !reduced ? { x: [0, -7, 6, -4, 3, 0] } : { x: 0 }}
            transition={{ duration: 0.36 }}
            className={cn(
              "relative flex h-14 items-center rounded-[28px] bg-surface-raised ps-[22px] pe-1.5 shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_7%,transparent),0_6px_18px_oklch(0%_0_0/0.065),0_1px_3px_oklch(0%_0_0/0.035)] transition-shadow focus-within:shadow-[0_0_0_1px_color-mix(in_oklab,var(--accent)_85%,transparent),0_6px_18px_oklch(0%_0_0/0.065),0_1px_3px_oklch(0%_0_0/0.035)] @max-[640px]:ps-[18px]",
              hero.showValidation &&
                "shadow-[0_0_0_1px_color-mix(in_oklab,var(--accent)_85%,transparent),0_6px_18px_oklch(0%_0_0/0.065),0_1px_3px_oklch(0%_0_0/0.035)]",
            )}
          >
            <label htmlFor={fieldId} className="sr-only">
              Email address
            </label>
            <input
              ref={hero.inputRef}
              id={fieldId}
              type="email"
              value={hero.email}
              onChange={(event) => hero.editEmail(event.target.value)}
              onBlur={hero.markTouched}
              placeholder={placeholder}
              autoComplete="email"
              inputMode="email"
              enterKeyHint="send"
              aria-invalid={hero.showValidation || undefined}
              aria-describedby={`${fieldId}-note`}
              className="h-11 min-w-0 flex-1 bg-transparent text-[14px] leading-[19.6px] tracking-[-0.14px] outline-none placeholder:text-muted @max-[640px]:text-[16px] @max-[640px]:leading-[22.4px]"
            />
            <button
              ref={hero.buttonRef}
              type="submit"
              aria-busy={state === "submitting" || undefined}
              className="relative h-11 shrink-0 rounded-full bg-foreground px-[18px] text-[13px] leading-[18.2px] font-medium tracking-[-0.15px] text-background transition-opacity hover:opacity-[0.88] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className={cn("transition-opacity", state === "submitting" && "opacity-0")}>
                <span className="@max-[560px]:hidden">{buttonLabel}</span>
                <span className="hidden @max-[560px]:inline">{shortButtonLabel}</span>
              </span>
              {state === "submitting" ? (
                <span className="absolute inset-0 flex items-center justify-center">
                  <Spinner />
                </span>
              ) : null}
            </button>
            <AnimatePresence>
              {state === "success" ? (
                <motion.div
                  ref={hero.confirmRef}
                  tabIndex={-1}
                  initial={{ clipPath: reduced ? "inset(0 round 28px)" : clipFrom }}
                  animate={{ clipPath: "inset(0 round 28px)" }}
                  exit={{ opacity: 0 }}
                  transition={pickTransition(
                    reduced,
                    { type: "spring", stiffness: 210, damping: 30, mass: 1 },
                    motionTokens.reduced.instant,
                  )}
                  className="absolute inset-0 flex items-center justify-center gap-2.5 rounded-[28px] bg-foreground px-5 text-[15px] font-medium text-background outline-none"
                >
                  <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[var(--tone-green)] text-white">
                    <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <bdi dir="ltr" className="flex items-baseline">
                    <span>
                      You&rsquo;re #<RollingNumber value={hero.position} />
                    </span>
                    <span className="ms-[0.3em]">on the list</span>
                  </bdi>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.form>
          <FootnoteLine
            id={`${fieldId}-note`}
            state={state}
            footnote={footnote}
            simulated={!onSubscribe}
            failure={hero.failure}
            validation={hero.validation}
            showValidation={hero.showValidation}
            suggestion={hero.suggestion}
            reduced={reduced}
            onChangeEmail={hero.changeEmail}
            onRetry={() => hero.submit()}
            onApplySuggestion={hero.applySuggestion}
          />
        </motion.div>
        <motion.div
          className="mt-14 flex items-center gap-3 @max-[640px]:mt-[34px] @max-[640px]:flex-col @max-[640px]:gap-2.5"
          variants={rise}
          custom={0.54}
          initial={reduced ? false : "hidden"}
          animate="show"
        >
          <SocialProof people={people} displayCount={hero.displayCount} proof={proof} />
        </motion.div>
      </div>
      <p aria-live="polite" className="sr-only">
        {state === "success"
          ? `You're number ${hero.position.toLocaleString("en-US")} on the list.${onSubscribe ? "" : " This preview is simulated, nothing was sent."}`
          : state === "error"
            ? hero.failure
            : hero.showValidation
              ? hero.validation
              : ""}
      </p>
    </section>
  );
}

export default HeroSignup;
