import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SPARK_SEED, STACK, TICKS } from "./data";
import { Num, Orb, Swap, smoothPath, useInterval } from "./parts";
import { Switch } from "./controls";
import { motionTokens, pickTransition } from "./motion";

export function LatencyMini({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [shift, setShift] = useState(0);
  useInterval(active && !reduced, 1100, () => setShift((s) => s + 1));
  const ys = Array.from({ length: 24 }, (_, i) => SPARK_SEED[(shift + i) % SPARK_SEED.length] ?? 42);
  const last = ys[ys.length - 1] ?? 42;
  return (
    <div className="grid w-full gap-2.5">
      <div className="flex h-7 items-center gap-2">
        <span className="text-xs leading-[16.8px] text-muted">
          <bdi>p95</bdi>
        </span>
        <span className="flex items-baseline gap-[3px] text-xl leading-7 font-medium">
          <Num value={160} />
          <span>
            <bdi>ms</bdi>
          </span>
        </span>
        <span className="ms-auto text-[13px] leading-[18.2px]">
          <bdi>Live</bdi>
        </span>
      </div>
      <div className="relative h-21" dir="ltr">
        <svg viewBox="0 0 320 84" preserveAspectRatio="none" className="block h-full w-[calc(100%-12px)]" aria-hidden="true">
          <motion.path
            d={smoothPath(ys, 320)}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={1.75}
            vectorEffect="non-scaling-stroke"
            initial={false}
            animate={{ d: smoothPath(ys, 320) }}
            transition={pickTransition(reduced, { duration: 0.9, ease: motionTokens.ease.standard })}
          />
        </svg>
        <motion.span
          aria-hidden="true"
          className="absolute end-1 size-2 rounded-full bg-accent shadow-[0_0_0_3px_var(--surface)]"
          initial={false}
          animate={{ top: `calc(${(last / 84) * 100}% - 4px)` }}
          transition={pickTransition(reduced, { duration: 0.9, ease: motionTokens.ease.standard })}
        />
      </div>
    </div>
  );
}

export function DeploysMini({ count }: { count: number }) {
  const reduced = useReducedMotion();
  const offset = ((count - 1284) % TICKS.length + TICKS.length) % TICKS.length;
  const heights = TICKS.map((_, i) => TICKS[(i + offset) % TICKS.length] ?? 18);
  return (
    <div className="grid w-full gap-3.5">
      <div className="grid gap-0.5">
        <span className="block font-[family-name:var(--font-display)] text-[28px] leading-7 font-medium tracking-[-0.84px]">
          <Num value={count} leading={1} />
        </span>
        <span className="text-xs leading-[16.8px] text-secondary">
          <bdi>deploys this week</bdi>
        </span>
      </div>
      <div className="flex h-[34px] items-end gap-1" aria-hidden="true">
        {heights.map((h, i) => (
          <motion.span
            key={i}
            className="block w-[5px] shrink-0 rounded-[3px]"
            style={{ background: i === heights.length - 1 ? "var(--accent)" : "color-mix(in oklab, var(--foreground) 16%, transparent)" }}
            initial={false}
            animate={{ height: h }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
          />
        ))}
      </div>
    </div>
  );
}

export function FlagsMini({ active, flagOn, rollout }: { active: boolean; flagOn: boolean; rollout: number }) {
  const reduced = useReducedMotion();
  const shownOn = active || flagOn;
  return (
    <div className="grid w-full gap-3">
      <div className="flex h-5 items-center gap-3">
        <code className="font-[family-name:var(--font-mono)] text-xs leading-[16.8px] text-secondary" dir="ltr">
          new-checkout
        </code>
        <span className="ms-auto">
          <Switch checked={shownOn} label="New checkout" />
        </span>
      </div>
      <div className="relative h-1.5 overflow-hidden rounded-full bg-surface-muted" aria-hidden="true">
        <motion.span
          className="absolute inset-0 rounded-full bg-accent [transform-origin:left] rtl:[transform-origin:right]"
          initial={false}
          animate={{ scaleX: shownOn ? rollout / 100 : 0 }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
        />
      </div>
      <span className="text-xs leading-[16.8px] text-secondary">
        <Swap>{shownOn ? `${rollout}% of traffic` : "Off for everyone"}</Swap>
      </span>
    </div>
  );
}

export function ReviewMini({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  return (
    <div className="relative flex w-full items-end gap-4">
      <div className="relative grid min-w-0 flex-1 gap-[7px] rounded-2xl border border-border-subtle bg-surface p-3">
        <span aria-hidden="true" className="block h-1.5 w-[36%] rounded-[3px] bg-surface-muted" />
        <span aria-hidden="true" className="block h-[34px] rounded-lg bg-surface-muted" />
        <span aria-hidden="true" className="block h-[5px] w-[78%] rounded-[3px] bg-surface-muted" />
        <span aria-hidden="true" className="block h-[5px] w-[52%] rounded-[3px] bg-surface-muted" />
        <AnimatePresence>
          {active ? (
            <motion.span
              key="pin"
              className="absolute top-[31px] start-[22%] z-10 flex h-[30px] items-center gap-2 rounded-full border border-border bg-surface-raised ps-1 pe-3 text-xs leading-[16.8px] whitespace-nowrap shadow-[var(--shadow-raised)]"
              initial={{ opacity: 0, scale: reduced ? 1 : 0.85, y: reduced ? 0 : 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduced ? 1 : 0.9, y: reduced ? 0 : 4 }}
              transition={pickTransition(reduced, motionTokens.spring.responsive)}
            >
              <Orb name="jasmine" size={20} />
              <bdi>Tighten the hero spacing?</bdi>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
      <div className="flex shrink-0 pb-0.5" aria-hidden="true">
        {STACK.map((name, i) => (
          <span key={name} className={i === 0 ? "" : "-ms-2"} style={{ zIndex: i + 1 }}>
            <Orb name={name} size={26} ring />
          </span>
        ))}
      </div>
    </div>
  );
}
