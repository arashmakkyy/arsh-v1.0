import { Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { RealtimeStreamLabels, StreamPoint } from "./types";

export function StatusButton(props: {
  paused: boolean;
  held: boolean;
  newCount: number;
  labels: RealtimeStreamLabels;
  onToggle: () => void;
}) {
  const { labels } = props;
  const text = props.paused
    ? props.newCount > 0
      ? `${labels.paused}, ${props.newCount} ${labels.newSuffix}`
      : labels.paused
    : props.held
      ? props.newCount > 0
        ? `${labels.paused}, ${props.newCount} ${labels.newSuffix}`
        : labels.paused
      : labels.live;
  const Icon = props.paused ? Play : Pause;
  return (
    <button
      type="button"
      aria-pressed={props.paused}
      aria-label={props.paused ? labels.resumeStream : labels.pauseStream}
      onClick={props.onToggle}
      className={`flex h-8 flex-none cursor-pointer items-center gap-2 rounded-[13px] border border-border px-3 text-[13px] font-medium leading-[1.45] text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        props.paused ? "bg-surface-muted" : "bg-surface hover:bg-surface-muted"
      }`}
    >
      <Icon size={16} aria-hidden="true" />
      <bdi>{text}</bdi>
    </button>
  );
}

export function ValueReadout(props: {
  text: string;
  unit: string;
  ariaLabel: string;
}) {
  const reduced = useReducedMotion();
  return (
    <p
      aria-label={props.ariaLabel}
      dir="ltr"
      className="flex items-baseline gap-1.5 text-foreground"
    >
      <span
        aria-hidden="true"
        className="relative inline-flex h-[26px] overflow-hidden text-xl font-medium leading-[26px] tabular-nums"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={props.text}
            initial={reduced ? { opacity: 0 } : { y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: -10, opacity: 0 }}
            transition={pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.standard })}
          >
            {props.text}
          </motion.span>
        </AnimatePresence>
      </span>
      {props.unit ? (
        <span aria-hidden="true" className="text-sm leading-[1.45] text-muted">
          {props.unit}
        </span>
      ) : null}
    </p>
  );
}

export function ProbeTooltip(props: {
  x: number;
  y: number;
  width: number;
  valueText: string;
  timeText: string;
  note?: string;
}) {
  const reduced = useReducedMotion();
  const flip = props.x > props.width - 150;
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, scale: reduced ? 1 : 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={pickTransition(reduced, motionTokens.spring.snappy)}
      className="pointer-events-none absolute z-10 rounded-xl border border-border bg-surface px-3 py-2 shadow-[0_8px_24px_oklch(0%_0_0/0.10)]"
      style={{
        insetInlineStart: flip ? undefined : props.x + 14,
        insetInlineEnd: flip ? props.width - props.x + 14 : undefined,
        top: props.y > 72 ? props.y - 64 : props.y + 14,
      }}
    >
      <p className="whitespace-nowrap text-[13px] font-medium leading-[1.35] text-foreground">
        <bdi dir="ltr">{props.valueText}</bdi>
      </p>
      <p className="whitespace-nowrap text-xs leading-[1.4] text-muted">
        <bdi dir="ltr">{props.timeText}</bdi>
        {props.note ? (
          <>
            {" · "}
            <bdi>{props.note}</bdi>
          </>
        ) : null}
      </p>
    </motion.div>
  );
}

export function SrTable(props: {
  label: string;
  points: StreamPoint[];
  labels: RealtimeStreamLabels;
  formatValue: (v: number) => string;
  formatTime: (t: number) => string;
  unit: string;
}) {
  const rows = props.points.slice(-20);
  return (
    <div className="sr-only">
      <table>
        <caption>{`${props.label}, latest 20 readings`}</caption>
        <thead>
          <tr>
            <th scope="col">{props.labels.time}</th>
            <th scope="col">{props.labels.value}</th>
            <th scope="col">{props.labels.note}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.t}>
              <th scope="row">{props.formatTime(p.t)}</th>
              <td>
                {props.formatValue(p.value)}
                {props.unit ? ` ${props.unit}` : ""}
              </td>
              <td>{typeof p.anomaly === "string" ? p.anomaly : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Hidden token probes; canvas colors are resolved from these. */
export function Probes(props: {
  refs: Record<string, (el: HTMLSpanElement | null) => void>;
}) {
  const base = "pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0";
  return (
    <span aria-hidden="true" className={base}>
      <span ref={props.refs.accent} className="text-accent" />
      <span ref={props.refs.anomaly} className="text-[var(--tone-orchid)]" />
      <span ref={props.refs.border} className="text-border" />
      <span ref={props.refs.muted} className="text-muted" />
      <span ref={props.refs.foreground} className="text-foreground" />
      <span ref={props.refs.surface} className="text-surface" />
    </span>
  );
}
