import { useCallback, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { RotateCcw, Square, Zap } from "lucide-react";
import { PACK, fmtCost, packX } from "./math";
import { Scene, type SceneRefs } from "./scene";
import { Curve, type CurveRefs } from "./curve";
import { useChargeSession, type TextRefs } from "./use-charge-session";
import { DEFAULT_LABELS, type ChargeSessionProps, type ChargeState } from "./types";
import { StatsGrid, StatusPill, useReducedMotion } from "./parts";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function ChargeSession(props: ChargeSessionProps) {
  const {
    title = "Fast charger 4",
    location = "Harbor Street hub, 150 kW",
    capacity = 77,
    maxPower = 150,
    startCharge = 34,
    defaultLimit = 80,
    minLimit = 50,
    taperAt = 50,
    rate = 0.42,
    currency = "USD",
    locale = "en-US",
    speed = 1,
    paused = false,
    accent,
    onStateChange,
    onLimitChange,
    label,
    className,
    style,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const [mode, setMode] = useState<ChargeState>("charging");
  const [limit, setLimit] = useState(() => clamp(defaultLimit, minLimit, 100));
  const [dragging, setDragging] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const reducedMotion = useReducedMotion();
  const hintId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneWrapRef = useRef<HTMLDivElement>(null);

  const scene: SceneRefs = {
    fill: useRef(null), beyond: useRef(null), front: useRef(null), limitLine: useRef(null),
    led: useRef(null), core: useRef(null), packets: useRef([]),
  };
  const curve: CurveRefs = {
    clip: useRef(null), beyond: useRef(null), limitLine: useRef(null), point: useRef(null), readout: useRef(null),
  };
  const text: TextRefs = {
    percent: useRef(null), power: useRef(null), energy: useRef(null),
    time: useRef(null), cost: useRef(null), slider: useRef(null),
  };

  const engine = useChargeSession({
    capacity, maxPower, startCharge, taperAt, rate, currency, locale, speed, paused,
    reducedMotion, mode, limit, labels, rootRef, scene, curve, text,
    onComplete: (detail) => {
      setMode("complete");
      setAnnouncement(
        `Charged to ${detail.limit}%. ${detail.energy.toFixed(1)} kWh added for ${fmtCost(detail.cost, currency, locale)}.`,
      );
      onStateChange?.("complete", detail);
    },
  });

  const settleLimit = useCallback(
    (raw: number) => {
      const next = Math.round(clamp(raw, minLimit, 100));
      setLimit(next);
      onLimitChange?.(next);
      setAnnouncement(`${labels.chargeLimit} set to ${next}%.`);
      if (mode === "charging" && next <= engine.soc()) {
        setMode("complete");
        const detail = { ...engine.detail(), limit: next };
        setAnnouncement(
          `Charged to ${next}%. ${detail.energy.toFixed(1)} kWh added for ${fmtCost(detail.cost, currency, locale)}.`,
        );
        onStateChange?.("complete", detail);
      } else if (mode === "complete" && next > engine.soc()) {
        setMode("charging");
        onStateChange?.("charging", { ...engine.detail(), limit: next });
      }
    },
    [currency, engine, labels.chargeLimit, locale, minLimit, mode, onLimitChange, onStateChange],
  );

  const limitFromPointer = (clientX: number): number | null => {
    const el = sceneWrapRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    let fraction = (clientX - rect.left) / rect.width;
    if (getComputedStyle(el).direction === "rtl") fraction = 1 - fraction;
    return clamp(((fraction * 1000 - PACK.x) / PACK.width) * 100, minLimit, 100);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const next = limitFromPointer(e.clientX);
    if (next === null) return;
    const rect = sceneWrapRef.current?.getBoundingClientRect();
    if (rect && (e.clientX - rect.left) / rect.width < 0.16 && getComputedStyle(sceneWrapRef.current!).direction !== "rtl") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setLimit(next);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const next = limitFromPointer(e.clientX);
    if (next !== null) setLimit(next);
  };
  const onPointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    settleLimit(limit);
  };

  const onSliderKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const step = e.shiftKey ? 10 : 1;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = limit + (rtl ? -step : step);
    else if (e.key === "ArrowLeft") next = limit + (rtl ? step : -step);
    else if (e.key === "ArrowUp") next = limit + step;
    else if (e.key === "ArrowDown") next = limit - step;
    else if (e.key === "PageUp") next = limit + 10;
    else if (e.key === "PageDown") next = limit - 10;
    else if (e.key === "Home") next = minLimit;
    else if (e.key === "End") next = 100;
    if (next !== null) {
      e.preventDefault();
      settleLimit(next);
    }
  };

  const onAction = () => {
    if (mode === "charging") {
      const detail = engine.detail();
      setMode("stopped");
      setAnnouncement(
        `Charging stopped at ${detail.charge}%. ${detail.energy.toFixed(1)} kWh added for ${fmtCost(detail.cost, currency, locale)}.`,
      );
      onStateChange?.("stopped", detail);
    } else if (mode === "stopped") {
      setMode("charging");
      setAnnouncement(`Charging resumed at ${engine.detail().charge}%.`);
      onStateChange?.("charging", engine.detail());
    } else {
      engine.reset();
      setMode("charging");
      setAnnouncement(`New session started at ${Math.round(startCharge)}%.`);
      onStateChange?.("charging", engine.detail());
    }
  };

  const action = {
    charging: { text: labels.stop, Icon: Square },
    stopped: { text: labels.resume, Icon: Zap },
    complete: { text: labels.startNew, Icon: RotateCcw },
  }[mode];

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label ?? title}
      className={`@container [--charge-energy:var(--charge-accent,var(--accent))] dark:[--charge-energy:oklch(from_var(--charge-accent,var(--accent))_calc(max(l,min(l+0.08,0.63)))_c_h)] ${className ?? ""}`}
      style={{ ...(accent ? ({ "--charge-accent": accent } as CSSProperties) : null), ...style }}
    >
      <div className="grid gap-5 rounded-3xl border border-border bg-surface p-6 text-foreground @max-[420px]:p-4">
        <header className="flex items-start justify-between gap-4">
          <div className="grid gap-0.5">
            <h3 className="text-[15px] font-medium leading-[1.1] tracking-[-0.03em]">{title}</h3>
            {location ? <p className="text-xs leading-[1.45] text-[var(--text-secondary)]">{location}</p> : null}
          </div>
          <div className="grid justify-items-end gap-0.5">
            <span ref={text.percent} className="text-xl leading-none tracking-[-0.03em] tabular-nums" />
            <StatusPill mode={mode} labels={labels} />
          </div>
        </header>

        <div
          ref={sceneWrapRef}
          className="relative touch-pan-y select-none pt-9"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div
            ref={text.slider}
            role="slider"
            tabIndex={0}
            aria-label={labels.chargeLimit}
            aria-describedby={hintId}
            aria-valuemin={minLimit}
            aria-valuemax={100}
            aria-valuenow={Math.round(limit)}
            onKeyDown={onSliderKey}
            className="absolute top-0 z-10 grid h-11 w-16 -translate-x-1/2 cursor-grab place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] active:cursor-grabbing rtl:translate-x-1/2"
            style={{ insetInlineStart: `${packX(limit) / 10}%` }}
          >
            <span
              className={`grid h-[26px] min-w-12 place-items-center rounded-full border border-[var(--border-strong)] bg-surface px-2 text-xs font-medium tabular-nums transition-transform ${
                dragging ? "-translate-y-0.5 shadow-md" : ""
              }`}
            >
              {Math.round(limit)}%
            </span>
          </div>
          <Scene refs={scene} startCharge={startCharge} limit={limit} />
        </div>

        <div className="grid gap-5 @[640px]:grid-cols-[minmax(0,1fr)_318px]">
          <Curve refs={curve} taperAt={taperAt} startCharge={startCharge} limit={limit} maxPower={maxPower} title={labels.chargeCurve} />
          <StatsGrid labels={labels} limit={limit} text={text} />
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-[var(--border-subtle)] pt-4">
          <p id={hintId} dir="auto" className="text-xs leading-[1.45] text-[var(--text-muted)]">
            {labels.dragHint}
          </p>
          <button
            type="button"
            onClick={onAction}
            className="inline-flex h-[38px] min-w-44 items-center justify-center gap-2 rounded-[14px] px-4 text-[13px] font-medium text-control-thumb transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] @max-[420px]:w-full"
            style={{ background: "var(--charge-energy, var(--accent))" }}
          >
            <action.Icon size={14} strokeWidth={1.5} fill={mode === "charging" ? "currentColor" : "none"} aria-hidden="true" />
            {action.text}
          </button>
        </footer>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
