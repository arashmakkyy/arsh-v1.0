import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import type { HeroSignupState } from "./use-hero-signup";
import { motionTokens, pickTransition } from "./motion";

/** A number whose digits roll vertically when the value changes. */
export function RollingNumber({ value }: { value: number }) {
  const reduced = useReducedMotion() ?? false;
  const text = value.toLocaleString("en-US");
  return (
    <span
      dir="ltr"
      className="inline-flex overflow-hidden tabular-nums"
      style={{ verticalAlign: "-0.12em" }}
      aria-hidden="true"
    >
      {text.split("").map((char, i) =>
        /\d/.test(char) ? (
          <span
            key={`${text.length}-${i}`}
            className="relative inline-block h-[1em] w-[0.62em] overflow-hidden"
          >
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col"
              initial={false}
              animate={{ y: `${-Number(char)}em` }}
              transition={pickTransition(
                reduced,
                { ...motionTokens.spring.smooth, delay: i * 0.04 },
                motionTokens.reduced.instant,
              )}
            >
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d} className="h-[1em] leading-[1em]">
                  {d}
                </span>
              ))}
            </motion.span>
          </span>
        ) : (
          <span key={`${text.length}-${i}`} className="leading-[1em]">
            {char}
          </span>
        ),
      )}
    </span>
  );
}

const ORB_PALETTES = [
  // [light, mid, deep, secondary pool] — violet, peach mint, cyan blue,
  // lavender blue, deep blue; pinned to the reference orb samples.
  ["oklch(88% 0.07 288)", "oklch(70% 0.16 282)", "oklch(54% 0.21 274)", "oklch(80% 0.08 254)"],
  ["oklch(93% 0.05 75)", "oklch(88% 0.07 162)", "oklch(80% 0.09 168)", "oklch(82% 0.12 42)"],
  ["oklch(86% 0.06 195)", "oklch(68% 0.12 220)", "oklch(50% 0.13 222)", "oklch(78% 0.09 192)"],
  ["oklch(91% 0.05 222)", "oklch(74% 0.11 240)", "oklch(60% 0.15 260)", "oklch(70% 0.12 278)"],
  ["oklch(87% 0.07 240)", "oklch(62% 0.18 260)", "oklch(44% 0.22 268)", "oklch(78% 0.08 248)"],
] as const;

/** Glossy iridescent portrait orb, identical in light and dark. */
export function Orb({
  index,
  name,
  src,
}: {
  index: number;
  name?: string;
  src?: string;
}) {
  const [light, mid, deep, pool] = ORB_PALETTES[index % ORB_PALETTES.length]!;
  return (
    <span
      className="relative block size-7 shrink-0 overflow-hidden rounded-full shadow-[0_0_0_2px_var(--surface-raised)]"
      style={
        src
          ? undefined
          : {
              background: [
                `radial-gradient(28% 52% at 13% 34%, oklch(100% 0 0 / 0.78) 0%, transparent 72%)`,
                `radial-gradient(30% 22% at 40% 12%, oklch(100% 0 0 / 0.55) 0%, transparent 70%)`,
                `radial-gradient(72% 58% at 80% 6%, ${deep} 0%, transparent 62%)`,
                `radial-gradient(92% 86% at 40% 54%, ${pool} 0%, transparent 82%)`,
                `radial-gradient(80% 80% at 88% 88%, ${deep} 0%, transparent 66%)`,
                `linear-gradient(135deg, ${light} 0%, ${mid} 62%, ${deep} 140%)`,
              ].join(", "),
              boxShadow:
                "0 0 0 2px var(--surface-raised), inset 0 0 0 1px oklch(28% 0.06 265 / 0.38), inset -4px -5px 8px oklch(25% 0.06 265 / 0.34), inset 3px 3px 6px oklch(100% 0 0 / 0.3)",
            }
      }
    >
      {src ? (
        <img
          src={src}
          alt={name ?? ""}
          className="size-full object-cover"
          loading="lazy"
        />
      ) : null}
    </span>
  );
}

export function Spinner() {
  return (
    <motion.span
      aria-hidden="true"
      className="block size-4 rounded-full border-2 border-current border-t-transparent"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }}
    />
  );
}

const INLINE_ACTION =
  "inline-flex h-8 items-center rounded-xl px-2.5 font-medium text-secondary transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** The reserved line under the field: footnote, validation, typo, retry. */
export function FootnoteLine(props: {
  id: string;
  state: HeroSignupState;
  footnote: ReactNode;
  simulated: boolean;
  failure: string;
  validation: string | null;
  showValidation: boolean;
  suggestion: string | null;
  reduced: boolean;
  onChangeEmail: () => void;
  onRetry: () => void;
  onApplySuggestion: () => void;
}) {
  const content =
    props.state === "success" ? (
      <>
        <span dir="auto">
          {props.simulated
            ? "Preview only, no email was sent."
            : "We'll email you when your invite is ready."}
        </span>
        <button type="button" className={INLINE_ACTION} onClick={props.onChangeEmail}>
          Change email
        </button>
      </>
    ) : props.state === "error" ? (
      <>
        <span dir="auto" className="text-[var(--tone-rose)]">{props.failure}.</span>
        <button type="button" className={INLINE_ACTION} onClick={props.onRetry}>
          Try again
        </button>
      </>
    ) : props.showValidation ? (
      <span dir="auto" className="text-[var(--tone-rose)]">{props.validation}</span>
    ) : props.suggestion ? (
      <>
        <span>Did you mean</span>
        <button type="button" className={INLINE_ACTION} onClick={props.onApplySuggestion}>
          <bdi dir="ltr">{props.suggestion}</bdi>
        </button>
        <span aria-hidden="true">?</span>
      </>
    ) : (
      <span dir="auto">{props.footnote}</span>
    );
  const key =
    props.state === "success" || props.state === "error"
      ? props.state
      : props.showValidation
        ? `invalid-${props.validation}`
        : props.suggestion
          ? `typo-${props.suggestion}`
          : "footnote";
  return (
    <div
      id={props.id}
      className="mt-3.5 flex min-h-8 items-start justify-center @max-[640px]:min-h-[39px]"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={key}
          initial={{ opacity: 0, y: props.reduced ? 0 : 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: props.reduced ? 0 : -3 }}
          transition={pickTransition(props.reduced, {
            duration: motionTokens.duration.fast,
            ease: motionTokens.ease.standard,
          })}
          dir="auto"
          className="flex flex-wrap items-center justify-center gap-x-2 text-[13px] leading-[19.5px] tracking-[-0.15px] text-muted"
        >
          {content}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

/** Portrait stack plus the rolling social-proof count. */
export function SocialProof(props: {
  people?: { name: string; src: string }[];
  displayCount: number;
  proof?: (count: ReactNode) => ReactNode;
}) {
  const rolling = (
    <span className="font-medium text-foreground">
      <RollingNumber value={props.displayCount} />
    </span>
  );
  return (
    <>
      <span className="flex" aria-hidden="true">
        {(props.people?.slice(0, 5) ?? Array.from({ length: 5 })).map(
          (person, i) => (
            <span key={i} className={cn(i > 0 && "-ms-2")}>
              <Orb
                index={i}
                name={(person as { name?: string })?.name}
                src={(person as { src?: string })?.src}
              />
            </span>
          ),
        )}
      </span>
      <p dir="auto" className="text-[13px] leading-[16.25px] tracking-[-0.15px] text-secondary">
        {props.proof ? (
          props.proof(rolling)
        ) : (
          <>{rolling} people are on the list</>
        )}
      </p>
      <span className="sr-only">
        {props.displayCount.toLocaleString("en-US")} people are on the list
      </span>
    </>
  );
}
