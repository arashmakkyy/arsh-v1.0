import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { CARDS, INITIAL_DEPLOYS, SHIPPED_DEPLOY, type CardId, type Deploy } from "./data";
import { DeploysMini, FlagsMini, LatencyMini, ReviewMini } from "./minis";
import { DeploysDetail, LatencyDetail } from "./details";
import { FlagsDetail, ReviewDetail } from "./details-review";
import { Card } from "./card";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { useInterval } from "./parts";

export interface SpotlightGridProps {
  className?: string;
}

export function SpotlightGrid({ className }: SpotlightGridProps) {
  const reduced = useReducedMotion();
  const headingId = useId();
  const [openId, setOpenId] = useState<CardId | null>(null);
  const [activeId, setActiveId] = useState<CardId | null>(null);
  const [detailTop, setDetailTop] = useState(0);
  const [arenaMin, setArenaMin] = useState(0);
  const [count, setCount] = useState(1284);
  const [deploys, setDeploys] = useState<Deploy[]>(INITIAL_DEPLOYS);
  const [flagOn, setFlagOn] = useState(false);
  const [rollout, setRollout] = useState(25);
  const [approved, setApproved] = useState(false);
  const buttonRefs = useRef<Partial<Record<CardId, HTMLButtonElement | null>>>({});
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const lastOpen = useRef<CardId | null>(null);

  const openDef = CARDS.find((c) => c.id === openId) ?? null;

  const open = useCallback((id: CardId) => {
    const arena = arenaRef.current;
    const button = buttonRefs.current[id];
    if (arena && button) {
      const arenaRect = arena.getBoundingClientRect();
      const cardRect = button.getBoundingClientRect();
      setDetailTop(arenaRect.width < 520 ? cardRect.top - arenaRect.top : 0);
      setArenaMin(arenaRect.height);
    }
    lastOpen.current = id;
    setOpenId(id);
  }, []);

  const close = useCallback(() => {
    setOpenId(null);
    const id = lastOpen.current;
    requestAnimationFrame(() => {
      if (id) buttonRefs.current[id]?.focus();
    });
  }, []);

  useEffect(() => {
    if (!openId) return;
    closeRef.current?.focus();
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openId, close]);

  useInterval(activeId === "deploys" && !openId && !reduced, 900, () => setCount((c) => c + 1));

  function ship() {
    setCount((c) => c + 1);
    setDeploys((list) => (list.some((d) => d.sha === SHIPPED_DEPLOY.sha) ? list : [SHIPPED_DEPLOY, ...list]));
  }

  const minis: Record<CardId, ReactNode> = {
    latency: <LatencyMini active={activeId === "latency" && !openId} />,
    deploys: <DeploysMini count={count} />,
    flags: <FlagsMini active={activeId === "flags" && !openId} flagOn={flagOn} rollout={rollout} />,
    review: <ReviewMini active={activeId === "review" && !openId} />,
  };

  const details: Record<CardId, ReactNode> = {
    latency: <LatencyDetail />,
    deploys: <DeploysDetail count={count} deploys={deploys} onShip={ship} />,
    flags: <FlagsDetail flagOn={flagOn} rollout={rollout} onFlag={setFlagOn} onRollout={setRollout} />,
    review: <ReviewDetail approved={approved} onApprove={() => setApproved((a) => !a)} />,
  };

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "w-full font-[family-name:var(--font-body)] text-[13px] leading-[18.2px] tracking-[-0.13px] text-foreground [container:spotlight/inline-size]",
        className,
      )}
    >
      <header className="grid max-w-[544px] gap-3">
        <h2
          id={headingId}
          className="font-[family-name:var(--font-display)] text-[28px] leading-[30.8px] font-medium tracking-[-0.84px] @max-[520px]:text-[22px] @max-[520px]:leading-[24.2px] @max-[520px]:tracking-[-0.66px]"
        >
          <bdi>From merge to production</bdi>
        </h2>
        <p className="text-[15px] leading-[21px] text-secondary">
          <bdi>Open a tool to explore your release.</bdi>
        </p>
      </header>

      <div ref={arenaRef} className="relative mt-6" style={{ minHeight: arenaMin || undefined }}>
        <div
          inert={openId !== null}
          className="relative grid gap-3 @min-[520px]:grid-cols-2 @min-[820px]:grid-cols-3"
        >
          {CARDS.map((def) => (
            <Card
              key={def.id}
              def={def}
              active={activeId === def.id}
              open={openId === def.id}
              onActive={setActiveId}
              onOpen={open}
              buttonRef={(el) => {
                buttonRefs.current[def.id] = el;
              }}
            >
              {minis[def.id]}
            </Card>
          ))}
        </div>

        <AnimatePresence>
          {openDef ? (
            <motion.div
              key={openDef.id}
              id={`spotlight-detail-${openDef.id}`}
              role="region"
              aria-label={openDef.title}
              className="absolute inset-x-0 z-20 flex"
              style={{ top: detailTop, minHeight: arenaMin - detailTop || undefined }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={pickTransition(reduced, { duration: 0.18, ease: motionTokens.ease.standard })}
            >
              <motion.div
                aria-hidden="true"
                layoutId={reduced ? undefined : `spotlight-surface-${openDef.id}`}
                className="absolute inset-0 rounded-3xl border border-border bg-surface shadow-[var(--shadow-raised)]"
                transition={pickTransition(reduced, motionTokens.spring.gentle)}
              />
              <div className="relative flex w-full flex-col gap-1.5 p-6 @max-[520px]:px-[18px] @max-[520px]:py-5">
                <div className="flex gap-4">
                  <h3 className="pt-[5px] font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">
                    <motion.span
                      layoutId={reduced ? undefined : `spotlight-title-${openDef.id}`}
                      className="inline-block"
                      transition={pickTransition(reduced, motionTokens.spring.gentle)}
                    >
                      <bdi>{openDef.title}</bdi>
                    </motion.span>
                  </h3>
                  <button
                    ref={closeRef}
                    type="button"
                    aria-label="Close"
                    onClick={close}
                    className="ms-auto -mt-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-surface-muted outline-none transition-colors duration-150 hover:bg-border-subtle focus-visible:ring-2 focus-visible:ring-foreground/65"
                  >
                    <X size={18} strokeWidth={1.6} aria-hidden="true" />
                  </button>
                </div>
                <p className="max-w-[544px] text-[13px] leading-[18.2px] text-secondary">
                  <bdi>{openDef.blurb}</bdi>
                </p>
                <motion.div
                  className="mt-[18px]"
                  initial={{ opacity: 0, y: reduced ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={pickTransition(reduced, { duration: 0.32, delay: 0.08, ease: motionTokens.ease.standard })}
                >
                  {details[openDef.id]}
                </motion.div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default SpotlightGrid;
