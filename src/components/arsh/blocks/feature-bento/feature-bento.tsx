import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { bentoFeatures, type BentoFeature, type BentoSize } from "./feature-bento-data";
import { motionTokens, pickTransition } from "./motion";
import { ChartVisual, CommandVisual, SyncVisual } from "./visuals-a";
import { FlowVisual, HistoryVisual, PermissionsVisual } from "./visuals-b";

export interface FeatureBentoProps {
  title?: string;
  /** One or two sentences under the heading. Pass an empty string to hide it. */
  description?: string;
  features?: BentoFeature[];
  /** Replaces an illustration by feature id. */
  visuals?: Partial<Record<string, ReactNode>>;
  className?: string;
}

const SIZE_CLASS: Record<BentoSize, string> = {
  regular: "@min-[880px]/bento:col-span-2",
  wide: "@min-[560px]/bento:col-span-2 @min-[880px]/bento:col-span-4",
  tall: "@min-[560px]/bento:row-span-2 @min-[880px]/bento:col-span-2",
  half: "@min-[880px]/bento:col-span-3",
};

/** Entrance stagger column for the default rhythm. */
const COLUMN = [0, 2, 0, 1, 0, 1];

function Illustration({ feature, playing }: { feature: BentoFeature; playing: boolean }) {
  switch (feature.visual) {
    case "sync":
      return <SyncVisual playing={playing} />;
    case "command":
      return <CommandVisual playing={playing} />;
    case "chart":
      return <ChartVisual playing={playing} />;
    case "flow":
      return <FlowVisual playing={playing} />;
    case "permissions":
      return <PermissionsVisual playing={playing} />;
    case "history":
      return <HistoryVisual playing={playing} />;
  }
}

function Cell({
  feature,
  index,
  visual,
}: {
  feature: BentoFeature;
  index: number;
  visual?: ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [played, setPlayed] = useState(false);
  const reduced = useReducedMotion();
  const playing = hovered || focused || played;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (!window.matchMedia("(hover: none)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPlayed(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fineHover = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <motion.li
      ref={ref}
      data-playing={playing || undefined}
      className={cn(
        "relative flex flex-col gap-[18px] rounded-[28px] border border-border p-[18px] transition-[border-color] duration-200 @max-[559px]/bento:p-4",
        "[background:oklch(from_var(--surface)_calc(min(l,0.9879))_c_h)]",
        "[@media(hover:hover)_and_(pointer:fine)]:hover:border-border-strong focus-within:border-border-strong",
        SIZE_CLASS[feature.size ?? "regular"],
      )}
      style={{ transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)" }}
      initial={reduced ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={pickTransition(
        reduced,
        {
          duration: 0.44,
          ease: motionTokens.ease.standard,
          delay: (COLUMN[index] ?? index % 3) * 0.07,
        },
        motionTokens.reduced.instant,
      )}
      onMouseEnter={() => fineHover() && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <div
        aria-hidden
        className="grid min-h-[184px] flex-1 place-items-center py-2 text-[12px] leading-[16.8px] @max-[559px]/bento:min-h-[168px]"
      >
        {visual ?? <Illustration feature={feature} playing={playing} />}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.03em] text-foreground">
          {feature.href ? (
            <a
              href={feature.href}
              className="after:absolute after:inset-0 after:rounded-[28px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
            >
              {feature.title}
            </a>
          ) : (
            feature.title
          )}
        </h3>
        <p className="max-w-[544px] text-[13px] leading-[18.2px] text-secondary">
          <bdi dir="auto">{feature.description}</bdi>
        </p>
      </div>
    </motion.li>
  );
}

export function FeatureBento({
  title = "One workspace for your team",
  description = "Edit together, automate tasks and track progress.",
  features = bentoFeatures,
  visuals,
  className,
}: FeatureBentoProps) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "@container/bento w-full bg-background font-sans text-[15px] leading-[21px] tracking-[-0.15px] text-foreground antialiased",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-[1120px] px-6 py-14 @max-[559px]/bento:px-4 @max-[559px]/bento:py-10">
        <header className="mb-8 flex max-w-[576px] flex-col gap-3">
          <h2
            id={headingId}
            className="font-[family-name:var(--font-display)] text-[34px] leading-[37.4px] font-medium tracking-[-0.03em] text-balance @max-[559px]/bento:text-[28px] @max-[559px]/bento:leading-[30.8px]"
          >
            {title}
          </h2>
          {description ? (
            <p className="text-secondary">
              <bdi dir="auto">{description}</bdi>
            </p>
          ) : null}
        </header>
        <ul className="grid grid-cols-1 gap-3 @min-[560px]/bento:grid-cols-2 @min-[880px]/bento:grid-cols-6">
          {features.map((feature, i) => (
            <Cell key={feature.id} feature={feature} index={i} visual={visuals?.[feature.id]} />
          ))}
        </ul>
      </div>
    </section>
  );
}

export default FeatureBento;
