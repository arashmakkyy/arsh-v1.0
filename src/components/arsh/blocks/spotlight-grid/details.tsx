import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, LoaderCircle, Rocket } from "lucide-react";
import { RANGES, type Deploy, type RangeDef } from "./data";
import { Num, Orb, Swap, smoothPath } from "./parts";
import { PrimaryButton, Segmented } from "./controls";
import { motionTokens, pickTransition } from "./motion";

export function LatencyDetail() {
  const reduced = useReducedMotion();
  const [rangeId, setRangeId] = useState("24h");
  const range: RangeDef = RANGES.find((r) => r.id === rangeId) ?? (RANGES[0] as RangeDef);
  const line = smoothPath(range.series, 640);
  const p95Y = 190 - range.p95 * 0.6582;
  const stats: Array<[string, React.ReactNode]> = [
    ["p95", <><Num value={range.p95} /><span><bdi>ms</bdi></span></>],
    ["p50", <><Num value={range.p50} /><span><bdi>ms</bdi></span></>],
    ["Errors", <Swap>{range.errors}</Swap>],
  ];
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <dl className="flex gap-x-7 gap-y-2">
          {stats.map(([label, value]) => (
            <div key={label} className="grid gap-0.5">
              <dt className="text-xs leading-[16.8px] text-muted">
                <bdi>{label}</bdi>
              </dt>
              <dd className="flex items-baseline gap-[3px] text-xl leading-7 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="ms-auto @max-[520px]:ms-0 @min-[521px]:pt-[5.4px]">
          <Segmented
            label="Time range"
            groupId="range"
            options={RANGES.map((r) => ({ id: r.id, label: r.label }))}
            value={rangeId}
            onChange={setRangeId}
          />
        </div>
      </div>
      <div className="grid gap-2">
        <svg
          viewBox="0 0 640 200"
          preserveAspectRatio="none"
          role="img"
          aria-label={`Latency over ${range.label}, p95 ${range.p95} milliseconds`}
          className="block h-[190px] w-full @max-[520px]:h-[150px]"
          style={{ direction: "ltr" }}
        >
          {[50, 100, 150].map((y) => (
            <line key={y} x1={0} y1={y} x2={640} y2={y} stroke="var(--border-subtle)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          ))}
          <motion.path
            d={`${line} L640 200 L0 200 Z`}
            fill="color-mix(in oklab, var(--foreground) 4%, transparent)"
            initial={false}
            animate={{ d: `${line} L640 200 L0 200 Z` }}
            transition={pickTransition(reduced, { duration: 0.5, ease: motionTokens.ease.standard })}
          />
          <motion.line
            x1={0}
            x2={640}
            stroke="var(--accent)"
            strokeWidth={1}
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
            initial={false}
            animate={{ y1: p95Y, y2: p95Y }}
            transition={pickTransition(reduced, { duration: 0.5, ease: motionTokens.ease.standard })}
          />
          <motion.path
            d={line}
            fill="none"
            stroke="var(--foreground)"
            strokeWidth={1.75}
            vectorEffect="non-scaling-stroke"
            initial={false}
            animate={{ d: line }}
            transition={pickTransition(reduced, { duration: 0.5, ease: motionTokens.ease.standard })}
          />
        </svg>
        <div className="flex justify-between text-xs leading-[16.8px] text-muted" dir="ltr">
          {range.axis.map((label) => (
            <Swap key={label}>{label}</Swap>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DeploysDetail({
  count,
  deploys,
  onShip,
}: {
  count: number;
  deploys: Deploy[];
  onShip: () => void;
}) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "deploying" | "done">("idle");
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function ship() {
    if (phase !== "idle") return;
    setPhase("deploying");
    timers.current.push(
      setTimeout(() => {
        onShip();
        setPhase("done");
        timers.current.push(setTimeout(() => setPhase("idle"), 1800));
      }, reduced ? 300 : 1600),
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <div className="grid gap-0.5">
          <span className="block font-[family-name:var(--font-display)] text-[28px] leading-7 font-medium tracking-[-0.84px]">
            <Num value={count} leading={1} />
          </span>
          <span className="text-xs leading-[16.8px] text-secondary">
            <bdi>deploys this week, all checks passing</bdi>
          </span>
        </div>
        <PrimaryButton onClick={ship} busy={phase === "deploying"} className="ms-auto min-w-[128px] @min-[521px]:mt-[7.4px]">
          <Swap swapKey={phase}>
            {phase === "deploying" ? (
              <span className="flex items-center gap-1.5">
                <LoaderCircle size={16} strokeWidth={1.5} className="animate-spin" aria-hidden="true" />
                <bdi>Deploying</bdi>
              </span>
            ) : phase === "done" ? (
              <span className="flex items-center gap-1.5">
                <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                <bdi>Deployed</bdi>
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Rocket size={16} strokeWidth={1.5} aria-hidden="true" />
                <bdi>Ship a deploy</bdi>
              </span>
            )}
          </Swap>
        </PrimaryButton>
      </div>
      <ol aria-label="Recent deploys" className="grid">
        {deploys.map((deploy) => (
          <motion.li
            key={deploy.sha}
            layout={!reduced}
            initial={{ opacity: 0, y: reduced ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="flex items-center gap-3 border-t border-border-subtle bg-surface py-2.5"
          >
            <Orb name={deploy.orb} size={24} />
            <span className="grid min-w-0 flex-1">
              <span className="truncate text-[13px] leading-[18.2px] font-medium">
                <bdi>{deploy.message}</bdi>
              </span>
              <span className="text-xs leading-[16.8px] text-secondary">
                <bdi>
                  {deploy.author} · <code className="font-[family-name:var(--font-mono)]" dir="ltr">{deploy.sha}</code>
                </bdi>
              </span>
            </span>
            <span className="shrink-0 text-xs leading-[16.8px] text-muted">
              <bdi>{deploy.when}</bdi>
            </span>
          </motion.li>
        ))}
      </ol>
      <p className="sr-only" role="status">
        {phase === "done" ? "Deploy shipped. Cache product images at the edge is live." : ""}
      </p>
    </div>
  );
}
