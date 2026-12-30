import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, LoaderCircle } from "lucide-react";
import { Aurora, RimLight } from "./aurora";
import { cn } from "./cn";
import { Headline, Rise } from "./copy";
import { DetailPane } from "./detail";
import { motionTokens, pickTransition } from "./motion";
import {
  heroAuroraIssues,
  heroAuroraReports,
  heroAuroraTeams,
  type HeroAuroraIssue,
  type HeroAuroraReport,
  type HeroAuroraTeam,
} from "./types";
import { useHeroAurora } from "./use-hero-aurora";
import { Sidebar, TriageList } from "./window";

export interface HeroAuroraProps {
  title?: ReactNode;
  description?: ReactNode;
  startLabel?: string;
  startDoneLabel?: string;
  fileLabel?: string;
  footnote?: ReactNode;
  product?: string;
  workspace?: string;
  teams?: readonly HeroAuroraTeam[];
  issues?: readonly HeroAuroraIssue[];
  reports?: readonly HeroAuroraReport[];
  routedToday?: number;
  routeDelay?: number;
  shortcut?: string | null;
  onStart?: () => void | Promise<void>;
  onRoute?: (issue: HeroAuroraIssue) => void;
  className?: string;
}

export function HeroAurora({
  title = "Every issue finds its owner",
  description,
  startLabel = "Start free",
  startDoneLabel = "Workspace ready",
  fileLabel = "File a test issue",
  footnote = "Free for teams up to 10. No card needed.",
  product = "Halyard",
  workspace = "Tidewater",
  teams = heroAuroraTeams,
  issues = heroAuroraIssues,
  reports = heroAuroraReports,
  routedToday = 37,
  routeDelay = 1.8,
  shortcut = "c",
  onStart,
  onRoute,
  className,
}: HeroAuroraProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingId = useId();
  const reduced = useReducedMotion();
  const state = useHeroAurora({
    teams,
    issues,
    reports,
    routedToday,
    routeDelay,
    shortcut,
    onStart,
    onRoute,
    sectionRef,
  });
  const { startState } = state;
  // Rows are only selectable while the detail pane is visible (window >= 860px).
  const [interactive, setInteractive] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 896px)");
    const update = () => setInteractive(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const simulated = !onStart;
  const footnoteText =
    startState === "done"
      ? simulated
        ? "Preview only, no workspace was created."
        : "Workspace ready."
      : startState === "retry"
        ? "Could not create the workspace. Try again."
        : footnote;

  return (
    <section
      ref={sectionRef}
      aria-labelledby={headingId}
      className={cn(
        "@container relative grid h-svh min-h-[640px] grid-rows-[auto_1fr] overflow-hidden bg-[oklch(0.976_0.014_292)] font-sans text-[15px] leading-[21px] tracking-[-0.15px] text-foreground antialiased dark:bg-[oklch(0.115_0.012_268)]",
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(oklch(0.976_0.014_292),oklch(0.964_0.026_330)_42%,oklch(0.935_0.055_58))] dark:bg-[linear-gradient(oklch(0.115_0.012_268),oklch(0.135_0.02_262)_42%,oklch(0.2_0.05_240))]"
      />
      <div className="relative z-10 grid justify-items-center px-6 pt-[13svh] text-center">
        <h1
          dir="auto"
          id={headingId}
          className="w-[min(22rem,100%)] font-[family-name:var(--font-display)] text-[40px] leading-[44px] font-medium tracking-[-1.2px] text-balance"
        >
          <Headline title={title} />
        </h1>
        {description ? (
          <Rise delay={0.42} className="mt-[18px] max-w-[36rem]">
            <p dir="auto" className="text-[15px] leading-[22.5px] text-secondary @min-[760px]:text-[17px] @min-[760px]:leading-[25.5px]">
              {description}
            </p>
          </Rise>
        ) : null}
        <Rise delay={0.54} className="mt-5 @min-[760px]:mt-6">
          <div className="flex flex-wrap items-center justify-center gap-3 @max-[360px]:flex-col @max-[360px]:items-stretch">
            <button
              type="button"
              onClick={() => void state.start()}
              disabled={startState === "busy" || startState === "done"}
              className="relative flex h-11 min-w-[148px] items-center justify-center gap-2 rounded-2xl border border-foreground bg-foreground px-[18px] text-[13px] leading-[18.2px] font-medium whitespace-nowrap text-background shadow-[0_1px_2px_oklch(0_0_0/0.035)] transition-transform active:scale-[0.98] dark:border-[oklch(0.96_0_0)] dark:bg-[oklch(0.96_0_0)] dark:text-[oklch(0.13_0.014_268)]"
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={startState}
                  className="flex items-center gap-2"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(3px)" }}
                  transition={pickTransition(reduced, motionTokens.spring.snappy)}
                >
                  {startState === "busy" ? (
                    <LoaderCircle aria-hidden strokeWidth={1.5} className="size-4 animate-spin" />
                  ) : startState === "done" ? (
                    <Check aria-hidden strokeWidth={1.5} className="size-4" />
                  ) : null}
                  {startState === "done" ? startDoneLabel : startLabel}
                </motion.span>
              </AnimatePresence>
            </button>
            <button
              type="button"
              onClick={state.fileReport}
              aria-keyshortcuts={shortcut ?? undefined}
              className="relative flex h-11 items-center justify-center gap-2 rounded-2xl border border-border bg-[oklch(1_0_0)] px-[18px] text-[13px] leading-[18.2px] font-medium whitespace-nowrap text-foreground shadow-[0_1px_2px_oklch(0_0_0/0.035)] transition-transform active:scale-[0.98] dark:border-[oklch(1_0_0/0.1)] dark:bg-[oklch(0.19_0.014_268)]"
            >
              {fileLabel}
              {shortcut ? (
                <kbd
                  aria-hidden
                  className="grid h-[22px] min-w-[22px] place-items-center rounded-md border border-[oklch(0.15_0_0/0.14)] px-[5px] font-sans text-xs leading-none font-medium text-secondary dark:border-[oklch(0.96_0_0/0.14)]"
                >
                  {shortcut.toUpperCase()}
                </kbd>
              ) : null}
            </button>
          </div>
        </Rise>
        <Rise delay={0.66} className="mt-4">
          <p className="grid text-[13px] leading-[19.5px] text-muted">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                dir="auto"
                key={String(footnoteText)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.25 }}
              >
                {footnoteText}
              </motion.span>
            </AnimatePresence>
          </p>
        </Rise>
      </div>
      <div className="relative mt-[7svh] px-6 @max-[360px]:px-4" style={{ perspective: 1200 }}>
        <Aurora paused={state.paused} />
        <motion.div
          className="relative mx-auto h-[520px] max-w-[1180px] rounded-[18px] bg-[oklch(1_0_0/0.42)] p-1.5 shadow-[0_40px_90px_-30px_oklch(0.45_0.08_40/0.35),0_12px_32px_-12px_oklch(0.4_0.05_300/0.18)] @min-[760px]:h-[640px] @min-[760px]:rounded-3xl @min-[760px]:p-[9px] dark:bg-[oklch(1_0_0/0.045)] dark:shadow-[0_40px_100px_-30px_oklch(0_0_0/0.8),0_0_0_1px_oklch(0_0_0/0.4)]"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 46, rotateX: 7 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={pickTransition(reduced, {
            duration: 1.1,
            ease: motionTokens.ease.enter,
            delay: reduced ? 0 : 0.35,
          })}
          style={{ transformOrigin: "50% 0" }}
        >
          <RimLight paused={state.paused} />
          <div
            role="group"
            aria-label={`${product} triage, live preview`}
            className="@container relative grid h-full grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[13px] bg-[oklch(0.996_0.002_290)] shadow-[0_0_0_1px_oklch(0.93_0.008_290)] @min-[620px]:grid-cols-[212px_minmax(0,1fr)] @min-[860px]:grid-cols-[212px_minmax(0,1fr)_300px] @min-[760px]:rounded-2xl dark:bg-[oklch(0.155_0.012_268)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.07)]"
          >
            <Sidebar
              workspace={workspace}
              teams={teams}
              routingCount={state.rows.some((r) => r.routing) ? 1 : 0}
            />
            <TriageList
              rows={state.rows}
              teams={teams}
              selectedKey={state.selectedKey}
              interactive={interactive}
              onSelect={state.select}
              routed={state.routed}
            />
            <DetailPane
              row={state.selected}
              team={teams.find((t) => t.id === state.selected?.team)}
            />
          </div>
        </motion.div>
      </div>
      <p role="status" className="sr-only">
        {state.announcement}
      </p>
    </section>
  );
}

export default HeroAurora;
