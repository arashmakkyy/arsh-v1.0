import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { pickTransition } from "../../lib/motion-tokens";
import {
  CROP_DIAMETER,
  MAX_ZOOM,
  clampOffset,
  displaySize,
  rubberBand,
  type CropState,
} from "./image-utils";
import { GhostButton, PrimaryButton } from "./controls";
import type { AvatarUploadLabels } from "./types";

interface Props {
  crop: CropState;
  labels: AvatarUploadLabels;
  onChange: (crop: CropState) => void;
  onSave: () => void;
  onCancel: () => void;
}

export function CropStage({ crop, labels, onChange, onSave, onCancel }: Props) {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ dist: number; zoom: number } | null>(null);
  const [interacting, setInteracting] = useState(false);
  const cropRef = useRef(crop);
  cropRef.current = crop;

  const zoomTo = (next: CropState, zoom: number, fx = 0, fy = 0) => {
    const z = Math.min(MAX_ZOOM, Math.max(1, zoom));
    const ratio = z / next.zoom;
    const moved = { ...next, zoom: z, x: fx - (fx - next.x) * ratio, y: fy - (fy - next.y) * ratio };
    onChange({ ...moved, ...clampOffset(moved, moved.x, moved.y) });
  };

  // Wheel / trackpad pinch zooms toward the pointer; captured only over the stage.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const fx = e.clientX - (rect.left + rect.width / 2);
      const fy = e.clientY - (rect.top + rect.height / 2);
      const c = cropRef.current;
      zoomTo(c, c.zoom * Math.exp(-e.deltaY * 0.002), fx, fy);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setInteracting(true);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = { dist: Math.hypot(a!.x - b!.x, a!.y - b!.y), zoom: crop.zoom };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && gesture.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      const rect = stageRef.current?.getBoundingClientRect();
      const fx = rect ? (a!.x + b!.x) / 2 - (rect.left + rect.width / 2) : 0;
      const fy = rect ? (a!.y + b!.y) / 2 - (rect.top + rect.height / 2) : 0;
      zoomTo(crop, gesture.current.zoom * (dist / gesture.current.dist), fx, fy);
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    const next = { ...crop, x: crop.x + dx, y: crop.y + dy };
    onChange({ ...next, ...rubberBand(next, next.x, next.y) });
  };

  const endPointer = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) gesture.current = null;
    if (pointers.current.size === 0) {
      setInteracting(false);
      onChange({ ...crop, ...clampOffset(crop, crop.x, crop.y) }); // spring back inside bounds
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = (e.shiftKey ? 0.1 : 0.02) * CROP_DIAMETER;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
    const move = (dx: number, dy: number) => {
      const next = { ...crop, x: crop.x + dx, y: crop.y + dy };
      onChange({ ...next, ...clampOffset(next, next.x, next.y) });
    };
    switch (e.key) {
      case "ArrowLeft": e.preventDefault(); move(-step * rtl, 0); break;
      case "ArrowRight": e.preventDefault(); move(step * rtl, 0); break;
      case "ArrowUp": e.preventDefault(); move(0, -step); break;
      case "ArrowDown": e.preventDefault(); move(0, step); break;
      case "+": case "=": e.preventDefault(); zoomTo(crop, crop.zoom * 1.15); break;
      case "-": case "_": e.preventDefault(); zoomTo(crop, crop.zoom / 1.15); break;
      case "0": e.preventDefault(); onChange({ ...crop, zoom: 1, x: 0, y: 0 }); break;
      case "Enter": e.preventDefault(); onSave(); break;
      case "Escape": e.preventDefault(); onCancel(); break;
    }
  };

  const { w, h } = displaySize(crop);
  const imgStyle = {
    width: w,
    height: h,
    transform: `translate(${crop.x}px, ${crop.y}px)`,
  } as const;
  const zoomPercent = Math.round(crop.zoom * 100);

  return (
    <div className="flex min-w-0 flex-1 gap-5 [@container(max-width:480px)]:flex-col [@container(max-width:480px)]:gap-4">
      <motion.div
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={pickTransition(reduced, { duration: 0.22 })}
        className="relative h-[248px] w-[248px] shrink-0 overflow-hidden rounded-[26px] bg-surface-muted [@container(max-width:480px)]:w-full"
      >
        {/* Dimmed overflow copy */}
        <img
          src={crop.url}
          alt=""
          draggable={false}
          className="pointer-events-none absolute inset-0 m-auto max-w-none select-none transition-opacity duration-200"
          style={{ ...imgStyle, opacity: interacting ? 0.42 : 0.24 }}
        />
        <div
          ref={stageRef}
          data-arsh-crop-area=""
          role="group"
          tabIndex={0}
          aria-label={labels.cropArea(zoomPercent)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onKeyDown={onKeyDown}
          className="absolute inset-0 m-auto size-[184px] cursor-grab touch-none overflow-hidden rounded-full bg-surface-muted shadow-[0_0_0_1px_var(--border)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] active:cursor-grabbing"
        >
          <img
            src={crop.url}
            alt=""
            draggable={false}
            className="pointer-events-none absolute inset-0 m-auto max-w-none select-none"
            style={imgStyle}
          />
        </div>
      </motion.div>

      <div className="min-w-0 flex-1 pt-[49px] [@container(max-width:480px)]:pt-0">
        <p className="text-[13px] font-medium leading-[18.85px] text-foreground">{labels.adjustPhoto}</p>
        <p className="mt-1 text-xs leading-[17.4px] text-secondary">{labels.adjustHint}</p>
        <div className="mt-4 flex h-8 items-center gap-2">
          <button
            type="button"
            aria-label={labels.zoomOut}
            disabled={crop.zoom <= 1}
            onClick={() => zoomTo(crop, crop.zoom / 1.25)}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Minus className="size-4" strokeWidth={1.5} />
          </button>
          <input
            type="range"
            aria-label={labels.zoom}
            aria-valuetext={`${zoomPercent}%`}
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={crop.zoom}
            onChange={(e) => zoomTo(crop, Number(e.target.value))}
            onPointerDown={() => setInteracting(true)}
            onPointerUp={() => setInteracting(false)}
            className="h-[22px] min-w-0 flex-1 cursor-pointer appearance-none bg-transparent accent-accent [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-border [&::-moz-range-thumb]:bg-control-thumb [&::-moz-range-thumb]:shadow-resting [&::-moz-range-track]:h-[3px] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-control-track [&::-webkit-slider-runnable-track]:h-[3px] [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-control-track [&::-webkit-slider-thumb]:mt-[-6.5px] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-border [&::-webkit-slider-thumb]:bg-control-thumb [&::-webkit-slider-thumb]:shadow-resting"
          />
          <button
            type="button"
            aria-label={labels.zoomIn}
            disabled={crop.zoom >= MAX_ZOOM}
            onClick={() => zoomTo(crop, crop.zoom * 1.25)}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Plus className="size-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <PrimaryButton onClick={onSave}>{labels.savePhoto}</PrimaryButton>
          <GhostButton onClick={onCancel}>{labels.cancel}</GhostButton>
        </div>
      </div>
    </div>
  );
}

