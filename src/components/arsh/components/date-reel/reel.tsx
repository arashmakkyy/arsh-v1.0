import { useEffect, useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { ReelDef } from "./dates";

export const SLOTS = 11;
const STEP_RAD = (20 * Math.PI) / 180;

export interface ReelNodes {
  root: HTMLDivElement | null;
  base: (HTMLElement | null)[];
  lens: (HTMLElement | null)[];
}

export function emptyNodes(): ReelNodes {
  return { root: null, base: Array(SLOTS).fill(null), lens: Array(SLOTS).fill(null) };
}

/** Paint one reel: entries projected onto a cylinder, lens copy clipped by CSS. */
export function paintReel(def: ReelDef, nodes: ReelNodes, pos: number, base: Date) {
  const root = nodes.root;
  if (!root) return;
  const row = root.clientHeight / 5.6;
  const radius = row / (2 * Math.sin(STEP_RAD / 2));
  const center = Math.round(pos);
  for (let s = -5; s <= 5; s++) {
    const index = center + s;
    const slot = ((index % SLOTS) + SLOTS) % SLOTS;
    const k = index - pos;
    const angle = k * STEP_RAD;
    const cos = Math.cos(angle);
    const inRange = def.wrap || (index >= 0 && index < def.count);
    const visible = inRange && Math.abs(k) < 4.65 && cos > 0;
    const entryIndex = def.wrap ? ((index % def.count) + def.count) % def.count : index;
    const text = inRange ? def.format(entryIndex) : "";
    const dimmed = inRange && def.invalid?.(entryIndex, base) ? 0.32 : 1;
    const scaleX = 4 / (5 - cos);
    const transform = `translateY(${(radius * Math.sin(angle)).toFixed(2)}px) scale(${scaleX.toFixed(4)}, ${(scaleX * cos).toFixed(4)})`;
    const opacity = visible ? String(Math.pow(Math.max(cos, 0), 1.5) * dimmed) : "0";
    for (const layer of [nodes.base, nodes.lens]) {
      const node = layer[slot];
      if (!node) continue;
      if (node.dataset.index !== String(index)) {
        node.dataset.index = String(index);
        node.textContent = text;
      }
      node.style.transform = transform;
      node.style.opacity = opacity;
    }
  }
}

export interface ReelHandlers {
  onPointerDown: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: PointerEvent<HTMLDivElement>) => void;
  onWheel: (deltaY: number) => void;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
  onFocus: () => void;
  onBlur: () => void;
}

interface ReelViewProps {
  def: ReelDef;
  nodes: ReelNodes;
  valueIndex: number;
  focused: boolean;
  handlers: ReelHandlers;
}

const ALIGN = { start: "text-start", end: "text-end", center: "text-center" } as const;

export function ReelView({ def, nodes, valueIndex, focused, handlers }: ReelViewProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const wheelRef = useRef(handlers.onWheel);
  wheelRef.current = handlers.onWheel;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      wheelRef.current(e.deltaY * (e.deltaMode === 1 ? 33 : 1));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const entryClass =
    "pointer-events-none absolute inset-x-0 top-1/2 h-(--row) px-2 leading-(--row) whitespace-nowrap tabular-nums @min-[480px]:px-3 " +
    ALIGN[def.align];

  const layer = (kind: "base" | "lens") => (
    <div
      aria-hidden="true"
      className={
        kind === "lens"
          ? `absolute inset-0 overflow-hidden font-medium [clip-path:inset(calc(50%-var(--row)/2)_0_calc(50%-var(--row)/2)_0)] ${
              focused ? "text-(--reel-accent)" : "text-foreground"
            }`
          : "absolute inset-0 overflow-hidden font-normal text-secondary"
      }
    >
      {Array.from({ length: SLOTS }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            nodes[kind][i] = el;
          }}
          className={entryClass}
          style={{ marginTop: "calc(var(--row) / -2)" }}
        />
      ))}
    </div>
  );

  return (
    <div
      ref={(el) => {
        rootRef.current = el;
        nodes.root = el;
      }}
      role="spinbutton"
      tabIndex={0}
      aria-label={def.label}
      aria-valuemin={0}
      aria-valuemax={def.count - 1}
      aria-valuenow={valueIndex}
      aria-valuetext={def.format(valueIndex)}
      data-reel={def.id}
      className="relative h-[calc(var(--row)*5.6)] min-w-0 shrink cursor-grab touch-pan-x text-[18px] outline-none select-none active:cursor-grabbing @max-[359px]:text-[16px] @min-[480px]:text-[20px]"
      onPointerDown={handlers.onPointerDown}
      onPointerMove={handlers.onPointerMove}
      onPointerUp={handlers.onPointerUp}
      onPointerCancel={handlers.onPointerUp}
      onKeyDown={handlers.onKeyDown}
      onFocus={handlers.onFocus}
      onBlur={handlers.onBlur}
    >
      <div aria-hidden="true" className="invisible h-0 overflow-hidden px-2 @min-[480px]:px-3">
        {def.sizers.map((text, i) => (
          <span key={i} className="block w-max whitespace-nowrap tabular-nums">
            {text}
          </span>
        ))}
      </div>
      {layer("base")}
      {layer("lens")}
    </div>
  );
}
