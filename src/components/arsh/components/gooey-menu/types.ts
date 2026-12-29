import type { CSSProperties, ReactNode } from "react";

export interface GooeyMenuItem {
  label: string;
  icon: ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
}

export type GooeyDirection = "up" | "down" | "left" | "right";

export interface GooeyMenuProps {
  items: GooeyMenuItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  direction?: GooeyDirection;
  labelSide?: "start" | "end";
  label?: string;
  icon?: ReactNode;
  size?: number;
  gap?: number;
  className?: string;
  style?: CSSProperties;
}

export interface GooeyGeometry {
  itemSize: number;
  horizontal: boolean;
  sign: number;
  axisSign: number;
  reach: number;
  offsetFor: (i: number) => { x: number; y: number };
}

export function gooeyGeometry(
  count: number,
  size: number,
  gap: number,
  direction: GooeyDirection,
  rtl: boolean,
): GooeyGeometry {
  const itemSize = Math.round(size * 0.8);
  const step = itemSize + gap;
  const firstOffset = size / 2 + gap + itemSize / 2;
  const horizontal = direction === "left" || direction === "right";
  // Horizontal travel is logical: "left" heads to the inline start, so it
  // mirrors under dir="rtl" like every other Arsh surface.
  const sign = direction === "up" || direction === "left" ? -1 : 1;
  const axisSign = horizontal && rtl ? -sign : sign;
  const offsetFor = (i: number) => {
    const d = firstOffset + i * step;
    return horizontal ? { x: axisSign * d, y: 0 } : { x: 0, y: sign * d };
  };
  const reach = firstOffset + Math.max(0, count - 1) * step + itemSize / 2 + 72;
  return { itemSize, horizontal, sign, axisSign, reach, offsetFor };
}
