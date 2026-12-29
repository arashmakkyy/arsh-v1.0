import { Check, Copy, Download, Plus, Shuffle } from "lucide-react";
import { motion } from "motion/react";
import { useRef } from "react";
import { ACCENT_FILL } from "./inspector";
import { clamp } from "./types";

function Digit({ value }: { value: number }) {
  return (
    <span className="relative inline-block h-[18.8px] w-[7.9px] overflow-hidden align-top">
      <motion.span
        className="absolute start-0 top-0 flex flex-col"
        animate={{ y: -value * 18.8 }}
        transition={{ type: "spring", stiffness: 500, damping: 40 }}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="h-[18.8px] leading-[18.8px]">
            {i}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

interface Props {
  grain: number;
  animate: boolean;
  animateDisabled: boolean;
  canAdd: boolean;
  copyState: "idle" | "done" | "failed";
  saveState: "idle" | "done" | "failed";
  saveDisabled: boolean;
  onGrain: (v: number, commit: boolean) => void;
  onAnimate: (v: boolean) => void;
  onRandomize: () => void;
  onAdd: () => void;
  onCopy: () => void;
  onSave: () => void;
}

const secondary =
  "flex h-8 items-center justify-center gap-2 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] disabled:opacity-50 max-[640px]:flex-1";

export function MeshFooter(p: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pct = Math.round(p.grain * 100);
  const setFromPointer = (clientX: number, commit: boolean) => {
    const r = trackRef.current!.getBoundingClientRect();
    const rtl = getComputedStyle(trackRef.current!).direction === "rtl";
    const frac = clamp((clientX - r.left) / r.width, 0, 1);
    p.onGrain(rtl ? 1 - frac : frac, commit);
  };
  return (
    <div className="flex flex-col gap-3 px-4 pb-2 pt-2 min-[641px]:px-4">
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        <div className="w-[220px] max-[640px]:w-full">
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] font-medium text-foreground">
              <bdi>Grain</bdi>
            </span>
            <bdi
              aria-hidden
              dir="ltr"
              className="text-[13px] tabular-nums text-text-secondary"
            >
              <Digit value={Math.floor(pct / 10)} />
              <Digit value={pct % 10} />%
            </bdi>
          </div>
          <div
            ref={trackRef}
            role="slider"
            aria-label="Grain"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-valuetext={`${pct}%`}
            tabIndex={0}
            className="relative flex h-[38px] cursor-pointer touch-none items-center outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
            onPointerDown={(e) => {
              (e.target as HTMLElement).setPointerCapture(e.pointerId);
              setFromPointer(e.clientX, false);
            }}
            onPointerMove={(e) => {
              if (e.buttons) setFromPointer(e.clientX, false);
            }}
            onPointerUp={(e) => setFromPointer(e.clientX, true)}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 0.1 : 0.01;
              if (e.key === "ArrowRight" || e.key === "ArrowUp")
                p.onGrain(clamp(p.grain + step, 0, 1), true);
              else if (e.key === "ArrowLeft" || e.key === "ArrowDown")
                p.onGrain(clamp(p.grain - step, 0, 1), true);
              else if (e.key === "Home") p.onGrain(0, true);
              else if (e.key === "End") p.onGrain(1, true);
              else return;
              e.preventDefault();
            }}
          >
            <span className="relative mx-[11px] h-1.5 flex-1 rounded-full bg-control-track">
              <span
                className="absolute inset-y-0 start-0 rounded-full"
                style={{ width: `${pct}%`, background: ACCENT_FILL }}
              />
              <span
                className="absolute top-1/2 size-[22px] -translate-y-1/2 rounded-full bg-control-thumb shadow-[0_0_0_0.5px_oklch(0_0_0/0.07),0_1px_2px_oklch(0_0_0/0.14),0_2px_6px_oklch(0_0_0/0.06)] rtl:translate-x-1/2 ltr:-translate-x-1/2"
                style={{ insetInlineStart: `${pct}%` }}
              />
            </span>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={p.animate}
          aria-label="Animate"
          disabled={p.animateDisabled}
          onClick={() => p.onAnimate(!p.animate)}
          className="mb-1.5 flex h-[38px] items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] disabled:opacity-50"
        >
          <span
            className="relative h-6 w-[42px] rounded-full transition-colors"
            style={{ background: p.animate ? ACCENT_FILL : "var(--control-track)" }}
          >
            <span
              className="absolute top-[3px] size-[18px] rounded-full bg-control-thumb shadow-[0_0_0_0.5px_oklch(0_0_0/0.07),0_1px_2px_oklch(0_0_0/0.14)] transition-all"
              style={{ insetInlineStart: p.animate ? 21 : 3 }}
            />
          </span>
          <span className="text-[13px] text-foreground">
            <bdi>Animate</bdi>
          </span>
        </button>
      </div>
      <div className="flex flex-wrap gap-2 max-[640px]:grid max-[640px]:grid-cols-2">
        <button type="button" className={secondary} onClick={p.onRandomize}>
          <Shuffle size={16} aria-hidden />
          <bdi>Randomize</bdi>
        </button>
        <button
          type="button"
          className={secondary}
          disabled={!p.canAdd}
          onClick={p.onAdd}
        >
          <Plus size={16} aria-hidden />
          <bdi>Add point</bdi>
        </button>
        <button type="button" className={secondary} onClick={p.onCopy}>
          {p.copyState === "done" ? (
            <Check size={16} aria-hidden />
          ) : (
            <Copy size={16} aria-hidden />
          )}
          <bdi>
            {p.copyState === "done"
              ? "Copied"
              : p.copyState === "failed"
                ? "Copy failed"
                : "Copy CSS"}
          </bdi>
        </button>
        <button
          type="button"
          disabled={p.saveDisabled}
          onClick={p.onSave}
          className="flex h-8 items-center justify-center gap-2 rounded-[13px] px-3 text-[13px] font-medium text-white outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] disabled:opacity-50 max-[640px]:flex-1"
          style={{ background: ACCENT_FILL }}
        >
          {p.saveState === "done" ? (
            <Check size={16} aria-hidden />
          ) : (
            <Download size={16} aria-hidden />
          )}
          <bdi>
            {p.saveState === "done"
              ? "Saved"
              : p.saveState === "failed"
                ? "Save failed"
                : "Save PNG"}
          </bdi>
        </button>
      </div>
    </div>
  );
}
