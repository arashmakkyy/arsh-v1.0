import type { CSSProperties, ReactNode } from "react";
import type { ChipBox } from "./geometry";
import type { DataFlowNode } from "./types";

export function NodeMark({ node }: { node: DataFlowNode }) {
  const { icon, color } = node;
  if (icon == null) return null;
  if (typeof icon === "string") {
    // A string with path commands is SVG path data; anything else is an image URL.
    if (/^[MmLlHhVvCcSsQqTtAaZz0-9\s.,+-]+$/.test(icon.trim()) && /[Mm]/.test(icon)) {
      return (
        <svg width={16} height={16} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d={icon} fill={color ?? "var(--text-muted)"} />
        </svg>
      );
    }
    return <img src={icon} alt="" width={16} height={16} draggable={false} />;
  }
  return <>{icon}</>;
}

interface ChipProps {
  node: DataFlowNode;
  box: ChipBox;
  stacked: boolean;
  active: boolean;
  linked: boolean;
  accent: string;
  onHover: (hovered: boolean) => void;
  chipRef: (el: HTMLDivElement | null) => void;
}

export function Chip({ node, box, stacked, active, linked, accent, onHover, chipRef }: ChipProps) {
  const style: CSSProperties = {
    insetInlineStart: box.x,
    top: box.y,
    width: box.w,
    height: box.h,
    borderColor: active
      ? accent
      : linked
        ? `color-mix(in oklab, ${accent} 45%, var(--border))`
        : undefined,
    backgroundColor: active
      ? `color-mix(in oklab, ${accent} 8%, var(--surface))`
      : undefined,
  };
  return (
    <div
      ref={chipRef}
      data-node=""
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") onHover(true);
      }}
      onPointerLeave={() => onHover(false)}
      style={style}
      className={`absolute flex rounded-[14px] border border-[var(--border)] bg-[var(--surface)] transition-[border-color,background-color] duration-200 ${
        stacked
          ? "flex-col items-center justify-center gap-[5px] px-2"
          : "items-center gap-3 px-4"
      }`}
    >
      <span className="flex size-4 shrink-0 items-center justify-center text-[var(--text-muted)] [&_img]:size-4 [&_svg]:size-4">
        <NodeMark node={node} />
      </span>
      <span className={`flex min-w-0 flex-col ${stacked ? "items-center" : ""}`}>
        <span className="truncate text-[13px] leading-[18.85px] font-medium text-[var(--foreground)]">
          {node.label}
        </span>
        {!stacked && node.meta ? (
          <span className="truncate text-[12px] leading-[17.4px] text-[var(--text-muted)]">
            {node.meta}
          </span>
        ) : null}
      </span>
    </div>
  );
}

interface TagProps {
  text: string;
  visible: boolean;
  style: CSSProperties;
}

export function Tag({ text, visible, style }: TagProps) {
  return (
    <span
      aria-hidden="true"
      style={style}
      className={`pointer-events-none absolute z-10 rounded-full bg-[var(--foreground)] px-2 py-[3px] text-[12px] leading-[15.6px] font-medium whitespace-nowrap text-[var(--background)] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {text}
    </span>
  );
}

interface CaptionProps {
  label: string;
  countLabel: string;
  x: number;
  y: number;
  align: "center" | "start";
  countRef: (el: HTMLSpanElement | null) => void;
  initialCount: string;
}

export function CoreCaption({ label, countLabel, x, y, align, countRef, initialCount }: CaptionProps) {
  // The core sits at the stage center, so a full-width row centers the
  // caption under it in both directions.
  const style: CSSProperties =
    align === "center"
      ? { insetInlineStart: 0, insetInlineEnd: 0, top: y }
      : { insetInlineStart: x, top: y };
  return (
    <div
      style={style}
      className={`absolute flex flex-col ${align === "center" ? "items-center text-center" : "items-start"}`}
    >
      <span className="text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-[var(--foreground)]">
        {label}
      </span>
      <span dir="ltr" className="text-[12px] leading-[17.4px] whitespace-nowrap text-[var(--text-muted)]">
        <span ref={countRef} className="text-[var(--text-secondary)] tabular-nums">
          {initialCount}
        </span>{" "}
        {countLabel}
      </span>
    </div>
  );
}

export function Caption({ children }: { children: ReactNode }) {
  return (
    <figcaption className="pt-3 text-center text-[13px] leading-[18.85px] text-[var(--text-muted)]">
      {children}
    </figcaption>
  );
}
