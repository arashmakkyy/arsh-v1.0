import type { CSSProperties } from "react";

export interface WhiteboardColor {
  id: string;
  label: string;
  /** Any CSS color. */
  value: string;
}

export type WhiteboardShape =
  | "freehand"
  | "line"
  | "circle"
  | "ellipse"
  | "rectangle"
  | "square"
  | "triangle"
  | "quadrilateral";

export interface WhiteboardPoint {
  x: number;
  y: number;
}

export interface WhiteboardItem {
  id: string;
  shape: WhiteboardShape;
  colorId: string;
  /** Stroke width in board units (the board is 1000 units wide). */
  width: number;
  /** Centerline points in board units. */
  points: WhiteboardPoint[];
}

export type WhiteboardTool = "pen" | "laser";

export interface CursorTrailDrawProps {
  /** Heading and accessible name of the board. */
  label?: string;
  /** Ink colors in the toolbar. The first one is selected first. */
  colors?: WhiteboardColor[];
  /** Tool selected first. People switch in the toolbar or with P and L. */
  defaultTool?: WhiteboardTool;
  /** Whether rough shapes snap clean. People switch it in the toolbar or with S. */
  defaultSnap?: boolean;
  /** Pen size in CSS pixels at half pressure. */
  size?: number;
  /** How much the ink trails the pointer, from 0 (raw) to 1 (very smooth). */
  smoothing?: number;
  /** How long the laser trail takes to fade, in milliseconds. */
  laserFade?: number;
  /** Plays a short sketch once, the first time the board is in view. */
  intro?: boolean;
  /** Multiplies the speed of the snap spring, the laser fade and the intro. */
  speed?: number;
  /** Stops all animation. Shapes land at once and the laser shows only its dot. */
  paused?: boolean;
  /** Any CSS color for the accent ink, the laser and the selected tool. */
  accent?: string;
  /** Line shown on the empty board. Pass an empty string to hide it. */
  hint?: string;
  /** Called after a stroke lands, snaps, is kept as drawn, undone or cleared. */
  onChange?: (items: WhiteboardItem[]) => void;
  className?: string;
  style?: CSSProperties;
}

export const DEFAULT_COLORS: WhiteboardColor[] = [
  { id: "ink", label: "Black", value: "var(--foreground)" },
  { id: "accent", label: "Accent", value: "var(--ctd-accent)" },
  { id: "red", label: "Red", value: "oklch(from var(--danger) l c 25)" },
];

/** Internal board item with its rendered path. */
export interface BoardItem extends WhiteboardItem {
  d: string;
  filled: boolean;
  raw?: WhiteboardPoint[];
  rawD?: string;
}

export interface LiveStroke {
  pts: WhiteboardPoint[];
  widths: number[];
  tip: WhiteboardPoint;
  target: WhiteboardPoint;
  width: number;
  colorId: string;
  color: string;
  kb?: boolean;
}

export interface SpringAnim {
  pts: WhiteboardPoint[];
  vels: WhiteboardPoint[];
  target: WhiteboardPoint[];
  width: number;
  color: string;
  done: () => void;
}

export interface LaserPoint extends WhiteboardPoint {
  t: number;
}

export interface IntroShape {
  pts: WhiteboardPoint[];
  colorId: string;
  dur: number;
}
