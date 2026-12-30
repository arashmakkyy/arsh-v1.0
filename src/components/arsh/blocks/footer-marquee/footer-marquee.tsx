import { useState, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Pause, Play } from "lucide-react";
import { cn } from "./cn";
import {
  footerMarqueeColumns,
  footerMarqueeLegal,
  type FooterMarqueeColumn,
  type FooterMarqueeLink,
} from "./footer-marquee-data";
import { motionTokens, pickTransition } from "./motion";
import { Clock, FooterLink, GHOST_COLOR, GHOST_COLOR_DARK, Star, StaticMark } from "./parts";
import { useMarquee } from "./use-marquee";

export interface FooterMarqueeProps {
  /** The word in the marquee and beside the small brand star. */
  wordmark?: string;
  /** One short line under the brand. */
  tagline?: string;
  /** Link columns: a title and links with label, optional href, and external. */
  columns?: FooterMarqueeColumn[];
  /** Small links beside the copyright. */
  legal?: FooterMarqueeLink[];
  /** Company name in the copyright line. */
  company?: string;
  /** Headquarters with a live local time. Pass null to hide it. */
  location?: { city: string; timeZone: string } | null;
  /** Resting speed in pixels per second. Scroll and drag add to it. */
  speed?: number;
  /** Element whose scroll drives the marquee. Defaults to the window. */
  scrollContainer?: RefObject<HTMLElement | null>;
  /** Called for every link. Links without an href render as buttons. */
  onNavigate?: (link: FooterMarqueeLink) => void;
  /** Replaces the default smooth scroll to the top. */
  onBackToTop?: () => void;
  /** Year in the copyright line. */
  year?: number;
  className?: string;
}

const ITEM_CLASS =
  "flex flex-none items-center gap-[0.16em] pe-[0.16em] font-[family-name:var(--font-display)] text-[26cqw] leading-[0.9] font-medium tracking-[-0.055em] whitespace-nowrap @min-[560px]:text-[17cqw]";

export function FooterMarquee({
  wordmark = "Northwind",
  tagline = "Operations software for teams that move physical things.",
  columns = footerMarqueeColumns,
  legal = footerMarqueeLegal,
  company = "Northwind Labs",
  location = { city: "Zurich", timeZone: "Europe/Zurich" },
  speed = 56,
  scrollContainer,
  onNavigate,
  onBackToTop,
  year = new Date().getFullYear(),
  className,
}: FooterMarqueeProps) {
  const reduced = useReducedMotion() ?? false;
  const [paused, setPaused] = useState(false);
  const marquee = useMarquee({
    speed,
    paused,
    enabled: !reduced,
    scrollContainer,
  });

  const backToTop = () => {
    if (onBackToTop) return onBackToTop();
    const target = scrollContainer?.current;
    if (target) target.scrollTo({ top: 0, behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      className={cn(
        "@container relative w-full overflow-hidden font-sans text-[13px] leading-[18.2px] tracking-[-0.13px] text-foreground antialiased",
        className,
      )}
    >
      <div className="grid gap-9 px-5 pt-8 @min-[560px]:px-8 @min-[560px]:pt-10 @min-[560px]:pb-1 @min-[880px]:grid-cols-[384px_1fr] @min-[880px]:gap-12 @min-[880px]:px-14 @min-[880px]:pt-14 @min-[880px]:pb-2">
        <div className="flex flex-col gap-[14px]">
          <span className="flex items-center gap-2 text-[17px] leading-[23.8px] font-medium tracking-[-0.17px]">
            <Star size={16} />
            <bdi>{wordmark}</bdi>
          </span>
          {tagline ? (
            <p className="max-w-56 text-secondary">
              <bdi>{tagline}</bdi>
            </p>
          ) : null}
        </div>
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-6 gap-y-7 @min-[560px]:grid-cols-4 @min-[560px]:gap-6"
        >
          {columns.map((column) => (
            <div key={column.title} className="min-w-0">
              <h3 className="mb-[14px] font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-normal tracking-[-0.39px] text-muted">
                <bdi>{column.title}</bdi>
              </h3>
              <ul className="flex list-none flex-col gap-[10px]">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <FooterLink
                      link={link}
                      onNavigate={onNavigate}
                      className="text-foreground hover:text-secondary"
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {reduced ? (
        <StaticMark wordmark={wordmark} />
      ) : (
        <div
          ref={marquee.viewportRef}
          dir="ltr"
          aria-hidden="true"
          {...marquee.handlers}
          className="relative cursor-grab touch-pan-y overflow-hidden pt-5 pb-[14px] select-none active:cursor-grabbing @min-[560px]:pt-7 @min-[560px]:pb-5"
        >
          <div
            ref={marquee.trackRef}
            className="flex w-max will-change-transform"
          >
            {[0, 1].map((copy) => (
              <div key={copy} className="flex flex-none">
                {[0, 1, 2].map((i) => (
                  <span key={i} className={ITEM_CLASS}>
                    <span
                      className={
                        i === 1
                          ? "text-[color:var(--ghost)] dark:text-[color:var(--ghost-dark)]"
                          : "text-foreground"
                      }
                      style={
                        i === 1
                          ? ({
                              "--ghost": GHOST_COLOR,
                              "--ghost-dark": GHOST_COLOR_DARK,
                            } as React.CSSProperties)
                          : undefined
                      }
                    >
                      {wordmark}
                    </span>
                    <Star marquee className="h-[0.42em] w-[0.42em]" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mx-5 flex flex-wrap items-center gap-x-6 gap-y-[10px] pt-[18px] pb-[22px] text-[12px] leading-[16.8px] text-muted @min-[560px]:mx-8 @min-[880px]:mx-14">
        <p>
          <bdi>
            © {year} {company}
          </bdi>
        </p>
        <ul className="flex list-none flex-wrap gap-x-[18px] gap-y-[6px]">
          {legal.map((link) => (
            <li key={link.label}>
              <FooterLink
                link={link}
                onNavigate={onNavigate}
                className="text-secondary hover:text-foreground"
              />
            </li>
          ))}
        </ul>
        {location ? <Clock city={location.city} timeZone={location.timeZone} /> : null}
        <div className="flex items-center gap-[6px] @max-[559px]:w-full @max-[559px]:justify-between @min-[560px]:ms-auto">
          {!reduced ? (
            <button
              type="button"
              aria-pressed={paused}
              aria-label={paused ? "Play wordmark motion" : "Pause wordmark motion"}
              onClick={() => setPaused((v) => !v)}
              className="grid size-8 cursor-pointer place-items-center rounded-[12px] text-secondary transition-colors duration-150 hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={paused ? "play" : "pause"}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={pickTransition(false, motionTokens.spring.snappy)}
                  className="grid place-items-center"
                >
                  {paused ? (
                    <Play size={14} strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Pause size={14} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          ) : null}
          <button
            type="button"
            onClick={backToTop}
            className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[12px] border border-border bg-surface px-3 text-[13px] leading-[18.2px] font-medium tracking-[-0.13px] text-foreground transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <ArrowUp size={14} strokeWidth={1.5} aria-hidden="true" />
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}

export default FooterMarquee;
