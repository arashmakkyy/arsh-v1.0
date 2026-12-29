import type { RefObject } from "react";
import { ACCENT_FILL } from "./inspector";
import { clamp, type MeshPoint } from "./types";

type Pt = Required<MeshPoint>;

interface Props {
  points: Pt[];
  selected: string | "base";
  size: { w: number; h: number };
  helpId: string;
  accent?: string;
  stageRef: RefObject<HTMLDivElement | null>;
  handleRefs: RefObject<Map<string, HTMLButtonElement>>;
  dragRef: RefObject<string | null>;
  onSelect: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onDrop: (index: number) => void;
  onUpdate: (id: string, patch: Partial<Pt>) => void;
  onRemove: (id: string) => void;
  onEscape: () => void;
}

export function MeshHandles(props: Props) {
  const { points, selected, size, helpId, accent } = props;
  return (
    <div dir="ltr" className="pointer-events-none absolute inset-0">
  {points.map((p, i) => (
    <button
      key={p.id}
      ref={(el) => { if (el) props.handleRefs.current.set(p.id, el); else props.handleRefs.current.delete(p.id); }}
      type="button"
      aria-roledescription="draggable point"
      aria-pressed={selected === p.id}
      aria-describedby={helpId}
      aria-label={`Point ${i + 1}, ${p.name}, ${Math.round(p.x * 100)}% across, ${Math.round(p.y * 100)}% down, size ${Math.round(p.spread * 100)}%`}
      className="pointer-events-auto absolute start-0 top-0 grid size-11 touch-none place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white"
      style={{ transform: `translate(${p.x * size.w - 22}px, ${p.y * size.h - 22}px)` }}
      onClick={() => props.onSelect(p.id)}
      onPointerDown={(e) => {
        props.onSelect(p.id);
        props.dragRef.current = p.id;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (props.dragRef.current !== p.id) return;
        const r = props.stageRef.current!.getBoundingClientRect();
        const x = clamp((e.clientX - r.left) / r.width, 0, 1);
        const y = clamp((e.clientY - r.top) / r.height, 0, 1);
        props.onMove(p.id, x, y);
      }}
      onPointerUp={() => {
        if (props.dragRef.current !== p.id) return;
        props.dragRef.current = null;
        props.onDrop(i);
      }}
      onWheel={(e) => {
        props.onUpdate(p.id, { spread: clamp(p.spread - Math.sign(e.deltaY) * 0.04, 0.15, 1.2) });
      }}
      onKeyDown={(e) => {
        const step = e.altKey ? 0.0025 : e.shiftKey ? 0.1 : 0.01;
        const rtl = getComputedStyle(props.stageRef.current!).direction === "rtl";
        const dx = rtl ? -step : step;
        if (e.key === "ArrowRight") props.onUpdate(p.id, { x: clamp(p.x + dx, 0, 1) });
        else if (e.key === "ArrowLeft") props.onUpdate(p.id, { x: clamp(p.x - dx, 0, 1) });
        else if (e.key === "ArrowDown") props.onUpdate(p.id, { y: clamp(p.y + step, 0, 1) });
        else if (e.key === "ArrowUp") props.onUpdate(p.id, { y: clamp(p.y - step, 0, 1) });
        else if (["+", "=", "]"].includes(e.key)) props.onUpdate(p.id, { spread: clamp(p.spread + 0.04, 0.15, 1.2) });
        else if (["-", "_", "["].includes(e.key)) props.onUpdate(p.id, { spread: clamp(p.spread - 0.04, 0.15, 1.2) });
        else if (e.key === "Delete" || e.key === "Backspace") props.onRemove(p.id);
        else if (e.key === "Escape") props.onEscape();
        else return;
        e.preventDefault();
      }}
    >
      <span
        className="rounded-full transition-[width,height]"
        style={{
          width: selected === p.id ? 22.8 : 20,
          height: selected === p.id ? 22.8 : 20,
          background: p.color,
          boxShadow: selected === p.id
            ? `0 0 0 2.5px white, 0 0 0 5px ${accent ?? ACCENT_FILL}, 0 2px 6px oklch(0 0 0/0.22), 0 10px 22px -6px oklch(0 0 0/0.34)`
            : "0 0 0 2.5px white, 0 0 0 3.5px oklch(0 0 0/0.08), 0 2px 6px oklch(0 0 0/0.22), 0 8px 18px -6px oklch(0 0 0/0.3)",
        }}
      />
    </button>
  ))}
    </div>
  );
}
