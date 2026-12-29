import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { summarize } from "./dates";
import { useReelEngine } from "./engine";
import { ReelFooter, defaultPresets, type ConfirmState } from "./footer";
import { ReelView, emptyNodes } from "./reel";
import type { DateReelProps } from "./types";

export function DateReel(props: DateReelProps) {
  const { title, onConfirm, paused = false, accent, label = "Date and time", className, style } = props;
  const reducedMotion = useReducedMotion();
  const instant = paused || !!reducedMotion;
  const [confirmState, setConfirmState] = useState<ConfirmState>("idle");
  const engine = useReelEngine(props, instant, () =>
    setConfirmState((s) => (s === "success" || s === "error" ? "idle" : s)),
  );
  const { cfg, defs, labels, today, display, focusedId, announcement } = engine;
  const presets = props.presets === undefined ? defaultPresets() : props.presets;
  const presetValues = useMemo(
    () => (presets === false ? [] : presets.map((p) => (typeof p.value === "function" ? p.value(today) : p.value))),
    [presets, today],
  );
  const summary = summarize(display, cfg);
  const indices = engine.currentIndices();
  const activePreset = presetValues.findIndex((p) => Math.abs(p.getTime() - display.getTime()) < 60_000);

  const handleConfirm = async () => {
    if (!onConfirm || confirmState === "pending") return;
    setConfirmState("pending");
    try {
      await onConfirm(engine.committedRef.current);
      setConfirmState("success");
      engine.setAnnouncement(`${labels.confirmed}. ${summarize(engine.committedRef.current, cfg).sentence}`);
    } catch {
      setConfirmState("error");
      engine.setAnnouncement(labels.confirmFailed);
    }
  };

  return (
    <div
      ref={engine.rootRef}
      className={`@container w-full ${className ?? ""}`}
      style={{ "--reel-accent": accent ?? "var(--accent)", ...style } as CSSProperties}
    >
      <div
        role="group"
        aria-label={label}
        className="rounded-none bg-transparent tracking-[-0.005em] @min-[480px]:rounded-3xl @min-[480px]:border @min-[480px]:border-border @min-[480px]:bg-surface"
      >
        <div className="flex flex-col gap-4 p-4 @min-[480px]:p-5">
          <div className="flex flex-col gap-1 px-1" aria-hidden="true">
            {title && (
              <h3 className="font-display text-[13px] leading-[1.1] font-normal tracking-[-0.03em] text-secondary">
                {title}
              </h3>
            )}
            <p className="flex flex-col gap-0.5">
              <span className="block h-[18.75px] overflow-hidden text-[15px] leading-[1.25] font-medium whitespace-nowrap text-foreground">
                {summary.main}
              </span>
              <span className="text-[13px] leading-[1.45] text-secondary">{summary.sub}</span>
            </p>
          </div>
          <div className="relative [--row:46px] @max-[359px]:[--row:42px] @min-[480px]:[--row:54px]">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-1/2 h-(--row) -translate-y-1/2 rounded-[14px] bg-[color-mix(in_oklab,var(--reel-accent)_8%,var(--surface))]"
            />
            <div className="relative flex justify-center">
              {defs.map((def) => (
                <ReelView
                  key={def.id}
                  def={def}
                  nodes={engine.nodesRef.current[def.id] ?? emptyNodes()}
                  valueIndex={indices[def.id] ?? 0}
                  focused={focusedId === def.id}
                  handlers={engine.handlersFor(def)}
                />
              ))}
            </div>
          </div>
          <ReelFooter
            presets={presets}
            presetValues={presetValues}
            activePreset={activePreset}
            onPreset={(i) => { const v = presetValues[i]; if (v) engine.spinTo(v); }}
            labels={labels}
            confirmState={confirmState}
            onConfirm={onConfirm ? handleConfirm : undefined}
          />
        </div>
      </div>
      <span role="status" aria-live="polite" className="sr-only">{announcement}</span>
    </div>
  );
}
