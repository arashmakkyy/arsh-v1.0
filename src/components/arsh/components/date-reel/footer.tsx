import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Loader, RotateCcw } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { addDays } from "./dates";
import type { DateReelLabels, DateReelPreset } from "./types";

export type ConfirmState = "idle" | "pending" | "success" | "error";

export function defaultPresets(): DateReelPreset[] {
  const at = (d: Date, h: number) => {
    const next = new Date(d);
    next.setHours(h, 0, 0, 0);
    return next;
  };
  return [
    { label: "This evening", value: (today) => at(today, 18) },
    { label: "Tomorrow", value: (today) => at(addDays(today, 1), 9) },
    {
      label: "Monday",
      value: (today) => at(addDays(today, ((8 - today.getDay()) % 7) || 7), 9),
    },
  ];
}

interface FooterProps {
  presets: DateReelPreset[] | false;
  presetValues: Date[];
  activePreset: number;
  onPreset: (index: number) => void;
  labels: DateReelLabels;
  confirmState: ConfirmState;
  onConfirm?: () => void;
}

export function ReelFooter({
  presets,
  presetValues,
  activePreset,
  onPreset,
  labels,
  confirmState,
  onConfirm,
}: FooterProps) {
  const reduced = useReducedMotion();
  if (presets === false && !onConfirm) return null;
  const confirmText =
    confirmState === "pending"
      ? labels.confirming
      : confirmState === "success"
        ? labels.confirmed
        : confirmState === "error"
          ? labels.confirmFailed
          : labels.confirm;
  const ConfirmIcon =
    confirmState === "pending" ? Loader : confirmState === "error" ? RotateCcw : Check;

  return (
    <div className="flex flex-col gap-3 border-t border-border-subtle pt-4 @min-[480px]:flex-row @min-[480px]:items-center @min-[480px]:justify-between">
      {presets !== false && (
        <div role="group" aria-label={labels.quickPicks} className="flex gap-2">
          {presets.map((preset, i) => {
            const active = i === activePreset && presetValues[i] !== undefined;
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={active}
                onClick={() => onPreset(i)}
                className={`h-8 shrink-0 grow basis-auto rounded-full border px-3 text-[13px] whitespace-nowrap transition-colors @min-[480px]:grow-0 ${
                  active
                    ? "border-[color-mix(in_oklab,var(--reel-accent)_38%,transparent)] bg-[color-mix(in_oklab,var(--reel-accent)_10%,transparent)] text-(--reel-accent)"
                    : "border-border text-secondary hover:border-border-strong hover:text-foreground"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}
      {onConfirm && (
        <button
          type="button"
          onClick={onConfirm}
          disabled={confirmState === "pending"}
          aria-busy={confirmState === "pending"}
          className={`relative flex h-[38px] items-center justify-center gap-2 self-stretch rounded-[14px] border border-transparent bg-(--reel-accent) px-4 text-[13px] font-medium text-(--control-thumb) transition-opacity hover:opacity-92 disabled:cursor-default @min-[480px]:min-w-33 @min-[480px]:self-auto ${
            presets === false ? "@min-[480px]:ms-auto" : ""
          }`}
        >
          <span aria-hidden="true" className="invisible flex items-center gap-2">
            <Check size={16} />
            {[labels.confirm, labels.confirming, labels.confirmed, labels.confirmFailed].reduce(
              (a, b) => (b.length > a.length ? b : a),
            )}
          </span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={confirmState}
              className="absolute flex items-center gap-2"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
            >
              {confirmState !== "idle" && (
                <ConfirmIcon size={16} className={confirmState === "pending" ? "animate-spin" : ""} />
              )}
              {confirmText}
            </motion.span>
          </AnimatePresence>
        </button>
      )}
    </div>
  );
}
