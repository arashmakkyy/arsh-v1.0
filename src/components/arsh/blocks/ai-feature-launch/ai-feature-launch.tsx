import { motion, useReducedMotion } from "motion/react";
import { useId, useRef } from "react";
import { ClaudeLogo } from "./brand-icons";
import { cn } from "./cn";
import { ACCENT_TEXT, Dots, EnableRow, Footer } from "./parts";
import { DEFAULT_STEPS } from "./sample-data";
import { DEFAULT_LABELS, fill, type AiFeatureLaunchProps } from "./types";
import { useLaunch } from "./use-launch";

export function AiFeatureLaunch(props: AiFeatureLaunchProps) {
  const {
    steps = DEFAULT_STEPS,
    autoPlay = true,
    stepDuration = 6400,
    workspaceName = "Halcyon",
    memberCount = 48,
    canManage = true,
    modelName = "Claude Sonnet 5.5",
    enableLabel = "Enable for my workspace",
    tryLabel = "Try it now",
    learnMoreLabel = "Learn more",
    className,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion() ?? false;
  const id = useId();
  const launch = useLaunch({
    stepCount: steps.length,
    step: props.step,
    defaultStep: props.defaultStep ?? 0,
    onStepChange: props.onStepChange,
    autoPlay,
    stepDuration,
    reduced,
    enabled: props.enabled,
    defaultEnabled: props.defaultEnabled ?? false,
    onEnabledChange: props.onEnabledChange,
    onTry: props.onTry,
    workspaceName,
    memberCount,
    labels,
  });
  const { step, time } = launch;
  const active = steps[step] ?? steps[0];
  const dotsRef = useRef<HTMLDivElement>(null);

  const selectStep = (index: number, focus = false) => {
    launch.interact();
    launch.goTo(index);
    if (focus) {
      requestAnimationFrame(() => {
        dotsRef.current
          ?.querySelector<HTMLElement>(`[data-dot="${index}"]`)
          ?.focus();
      });
    }
  };

  return (
    <div className="@container w-full">
      <section
        ref={launch.rootRef}
        aria-label={active?.title}
        onPointerEnter={() => launch.setHovered(true)}
        onPointerLeave={() => launch.setHovered(false)}
        className={cn(
          "relative mx-auto w-full max-w-[540px] rounded-[24px] border border-border bg-surface p-2 text-[13px] leading-5 tracking-[-0.005em] text-foreground shadow-[0_1px_2px_oklch(0_0_0/0.04)]",
          "@max-[440px]:border-transparent @max-[440px]:bg-transparent @max-[440px]:shadow-none",
          className,
        )}
      >
        <div className="relative h-[236px] overflow-hidden rounded-2xl bg-surface-muted">
          {steps.map((s, i) => {
            const isActive = i === step;
            const demoTime = reduced ? (s.posterTime ?? stepDuration * 0.6) : time;
            return (
              <motion.div
                key={s.id}
                aria-hidden
                className="absolute inset-0 flex items-start justify-center px-5 pt-5"
                initial={false}
                animate={{ opacity: isActive ? 1 : 0 }}
                transition={{ duration: reduced ? 0 : isActive ? 0.16 : 0.1 }}
                style={{ pointerEvents: "none", visibility: isActive ? "visible" : undefined }}
              >
                {typeof s.demo === "function" ? s.demo(demoTime) : s.demo}
              </motion.div>
            );
          })}
          <div ref={dotsRef}>
            <Dots
              steps={steps}
              active={step}
              progress={launch.autoplayRunning ? time / stepDuration : 1}
              labels={labels}
              onSelect={selectStep}
            />
          </div>
        </div>

        <div className="px-4 pt-5 pb-2">
          <div className="grid">
            {steps.map((s, i) => {
              const isActive = i === step;
              return (
                <motion.div
                  key={s.id}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className="col-start-1 row-start-1"
                  initial={false}
                  animate={{ opacity: isActive ? 1 : 0, y: reduced || isActive ? 0 : 2 }}
                  transition={{ duration: reduced ? 0 : isActive ? 0.16 : 0.1 }}
                  style={{ visibility: isActive ? "visible" : "hidden" }}
                >
                  <h2 className="font-display text-[15px] leading-[16.5px] font-medium tracking-[-0.01em]">
                    {s.title}
                  </h2>
                  <p className="mt-1.5 text-secondary"><bdi dir="ltr">{s.description}</bdi></p>
                  <ul className="mt-4 space-y-2">
                    {s.benefits.slice(0, 3).map((benefit) => (
                      <li key={benefit.label} className="flex h-5 items-center gap-3">
                        <benefit.icon className={cn("size-4 shrink-0", ACCENT_TEXT)} aria-hidden />
                        <span className="truncate">{benefit.label}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-4 border-t border-border pt-3">
            <EnableRow
              id={`${id}-enable`}
              label={enableLabel}
              note={launch.note}
              memberCount={memberCount}
              canManage={canManage}
              checked={launch.shownEnabled}
              labels={labels}
              onToggle={launch.toggle}
            />
          </div>

          <Footer
            modelLine={
              launch.footerNote ? (
                <span>{launch.footerNote}</span>
              ) : (
                <>
                  {props.modelMark ?? <ClaudeLogo size={14} className="shrink-0" />}
                  <span className="truncate">{fill(labels.runsOn, { model: modelName })}</span>
                </>
              )
            }
            tryLabel={tryLabel}
            learnMoreLabel={learnMoreLabel}
            trying={launch.trying}
            onTry={launch.tryNow}
            onLearnMore={() => launch.learnMore(props.onLearnMore)}
          />
        </div>

        <span aria-live="polite" className="sr-only">
          {launch.announcement}
        </span>
      </section>
    </div>
  );
}

export default AiFeatureLaunch;
