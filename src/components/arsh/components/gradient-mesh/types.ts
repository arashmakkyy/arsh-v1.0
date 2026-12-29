import type { CSSProperties } from "react";

export interface MeshPoint {
  id?: string;
  name?: string;
  color: string;
  x: number;
  y: number;
  spread?: number;
}

export interface MeshSwatch {
  name: string;
  color: string;
}

export interface GradientMeshValue {
  base: string;
  grain: number;
  animate: boolean;
  points: Required<MeshPoint>[];
}

export interface GradientMeshProps {
  points?: MeshPoint[];
  base?: string;
  palette?: MeshSwatch[];
  grain?: number;
  animate?: boolean;
  speed?: number;
  paused?: boolean;
  maxPoints?: number;
  accent?: string;
  hint?: string;
  label?: string;
  onChange?: (value: GradientMeshValue) => void;
  onExport?: (format: "css" | "png", result: string | Blob) => void;
  mode?: "editor" | "background";
  className?: string;
  style?: CSSProperties;
}

export const DEFAULT_PALETTE: MeshSwatch[] = [
  { name: "Vermillion", color: "#ff5f3a" },
  { name: "Apricot", color: "#ffb259" },
  { name: "Rose", color: "#f4719b" },
  { name: "Iris", color: "#7669ff" },
  { name: "Cobalt", color: "#1545ff" },
  { name: "Marine", color: "#062078" },
  { name: "Cyan", color: "#29ccff" },
  { name: "Ink", color: "#10142c" },
  { name: "Cream", color: "#f8efe4" },
];

export const DEFAULT_POINTS: MeshPoint[] = [
  { name: "Ink", color: "#10142c", x: 0.1, y: 0.92, spread: 0.78 },
  { name: "Iris", color: "#7669ff", x: 0.86, y: 0.16, spread: 0.72 },
  { name: "Vermillion", color: "#ff5f3a", x: 0.2, y: 0.2, spread: 0.62 },
  { name: "Apricot", color: "#ffb259", x: 0.6, y: 0.64, spread: 0.5 },
  { name: "Rose", color: "#f4719b", x: 0.42, y: 0.42, spread: 0.46 },
];

export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [0.5, 0.5, 0.5];
  const n = parseInt(m[1]!, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const nameFor = (color: string, palette: MeshSwatch[]) =>
  palette.find((s) => s.color.toLowerCase() === color.toLowerCase())?.name ??
  "Custom";
