import { useEffect, useRef, useState } from "react";
import { Check, Copy, RotateCcw, X } from "lucide-react";
import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { formatChance, type Arc, type PrizeSegment, type ResolvedLabels } from "./types";

type CopyState = "idle" | "copied" | "failed";

function RewardCard({
  segment,
  labels,
  showAgain,
  onAgain,
  onCopyResult,
  inert,
}: {
  segment: PrizeSegment;
  labels: ResolvedLabels;
  showAgain: boolean;
  onAgain: () => void;
  onCopyResult: (ok: boolean) => void;
  inert: boolean;
}) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    if (!segment.code) return;
    try {
      await navigator.clipboard.writeText(segment.code);
      setCopyState("copied");
      onCopyResult(true);
    } catch {
      setCopyState("failed");
      onCopyResult(false);
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopyState("idle"), 2200);
  };
  const faces = [
    { key: "idle", icon: <Copy size={16} strokeWidth={1.5} aria-hidden="true" />, text: labels.copy },
    { key: "copied", icon: <Check size={16} strokeWidth={1.5} aria-hidden="true" />, text: labels.copied },
    { key: "failed", icon: <X size={16} strokeWidth={1.5} aria-hidden="true" />, text: labels.copyFailed },
  ] as const;
  return (
    <div
      inert={inert ? true : undefined}
      className="rounded-[24px] border border-border-subtle bg-surface p-4 text-start shadow-[0_1px_2px_oklch(from_var(--foreground)_l_c_h/0.04),0_12px_32px_-16px_oklch(from_var(--foreground)_l_c_h/0.14)]"
    >
      <p className="text-[24px] leading-[26px] font-medium text-foreground">
        <bdi dir="ltr">{segment.label}</bdi>
      </p>
      {segment.detail ? (
        <p className="mt-[9px] text-[13px] [unicode-bidi:plaintext] leading-[19px] text-secondary">{segment.detail}</p>
      ) : null}
      {segment.code ? (
        <div className="mt-[19px] flex h-[46px] items-center gap-2 rounded-[14px] border border-dashed border-border-strong ps-4 pe-1.5">
          <span className="min-w-0 flex-1 truncate font-mono text-[13px] tracking-[-0.07px] text-foreground">
            <bdi dir="ltr">{segment.code}</bdi>
          </span>
          <button
            type="button"
            onClick={copy}
            aria-label={`${labels.copy} ${segment.code}`}
            className="relative inline-flex h-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[8px] border border-[var(--pw-accent)] bg-[var(--pw-accent)] px-3 text-[13px] font-medium text-control-thumb transition-colors duration-150 hover:bg-[var(--pw-accent-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="grid">
              {faces.map((face) => (
                <span
                  key={face.key}
                  aria-hidden={copyState !== face.key}
                  className="col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-[opacity,transform] duration-200"
                  style={{
                    opacity: copyState === face.key ? 1 : 0,
                    transform: copyState === face.key ? "translateY(0)" : "translateY(3px)",
                  }}
                >
                  {face.icon}
                  {face.text}
                </span>
              ))}
            </span>
          </button>
        </div>
      ) : null}
      {showAgain ? (
        <button
          type="button"
          onClick={onAgain}
          className="mt-4 inline-flex h-8 cursor-pointer items-center gap-2 rounded-[13px] px-3 text-[13px] font-medium text-secondary transition-colors duration-150 hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <RotateCcw size={15} strokeWidth={1.5} aria-hidden="true" />
          {labels.again}
        </button>
      ) : null}
    </div>
  );
}

export function Panel({
  segments,
  arcs,
  winner,
  spinCount,
  title,
  description,
  hint,
  labels,
  showOdds,
  showAgain,
  reduced,
  onAgain,
  onCopyResult,
}: {
  segments: PrizeSegment[];
  arcs: Arc[];
  winner: number | null;
  spinCount: number;
  title: string;
  description: string;
  hint: string;
  labels: ResolvedLabels;
  showOdds: boolean;
  showAgain: boolean;
  reduced: boolean;
  onAgain: () => void;
  onCopyResult: (ok: boolean) => void;
}) {
  const won = winner !== null ? segments[winner] : undefined;
  const sizer = segments[0];
  return (
    <div className="grid w-full max-w-[320px] gap-5">
      <div className="relative grid">
        {sizer ? (
          <div aria-hidden="true" className="invisible col-start-1 row-start-1 [@container(max-width:735px)]:hidden">
            <RewardCard
              segment={sizer}
              labels={labels}
              showAgain={showAgain}
              onAgain={onAgain}
              onCopyResult={onCopyResult}
              inert
            />
          </div>
        ) : null}
        {!won ? (
          <div className="col-start-1 row-start-1 grid content-center gap-2 text-center [@container(min-width:736px)]:text-start">
            <h3 className="text-[14px] leading-[16px] font-medium text-foreground [unicode-bidi:plaintext]">{title}</h3>
            {description ? (
              <p className="text-[13px] leading-[19px] text-secondary [unicode-bidi:plaintext]">{description}</p>
            ) : null}
            <p className="text-[12px] leading-[17px] text-muted [unicode-bidi:plaintext]">{hint}</p>
          </div>
        ) : (
          <motion.div
            key={`${winner}-${spinCount}`}
            className="col-start-1 row-start-1 self-center"
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: -72, y: -56, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            transition={pickTransition(reduced, motionTokens.spring.gentle)}
          >
            <RewardCard
              segment={won}
              labels={labels}
              showAgain={showAgain}
              onAgain={onAgain}
              onCopyResult={onCopyResult}
              inert={false}
            />
          </motion.div>
        )}
      </div>
      {showOdds ? (
        <div className="text-start">
          <p className="mb-2 text-[12px] font-medium tracking-[0.04em] text-muted uppercase">
            {labels.odds}
          </p>
          <ul className="grid grid-cols-2 gap-x-4 [@container(min-width:736px)]:grid-cols-1">
            {segments.map((segment, i) => (
              <li
                key={segment.id ?? `${segment.label}-${i}`}
                className={`flex items-center gap-2 rounded-[10px] px-2 py-[5px] text-[13px] ${
                  winner === i ? "bg-[color-mix(in_oklab,var(--pw-accent)_12%,transparent)]" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className="size-[7px] shrink-0 rounded-full"
                  style={{
                    background: segment.featured
                      ? "var(--pw-accent)"
                      : "color-mix(in oklab, var(--foreground) 24%, transparent)",
                  }}
                />
                <span className="min-w-0 flex-1 truncate text-foreground">
                  <bdi dir="ltr">{segment.label}</bdi>
                </span>
                <span className="text-muted tabular-nums">
                  <bdi dir="ltr">{formatChance(arcs[i]?.chance ?? 0)}</bdi>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
