import { createContext, useContext } from "react";
import type { MotionValue } from "motion/react";
import type { ReactNode, Ref } from "react";

export interface SheetStackLabels {
  close: string;
  closeAll: string;
}

export const DEFAULT_LABELS: SheetStackLabels = {
  close: "Close",
  closeAll: "Close all",
};

export interface SheetDef {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  backLabel?: string;
  dismissible: boolean;
  className?: string;
  panelRef?: Ref<HTMLDivElement>;
}

export type SheetMode = "sheet" | "dialog";

export interface SheetStackContextValue {
  stack: string[];
  push: (id: string) => void;
  pop: () => void;
  popTo: (id: string) => void;
  close: () => void;
  register: (def: SheetDef) => void;
  unregister: (id: string) => void;
  mode: SheetMode;
  layerHeight: number;
  dragY: MotionValue<number>;
  labels: SheetStackLabels;
}

export const SheetStackContext = createContext<SheetStackContextValue | null>(null);

export interface UseSheetStack {
  stack: string[];
  push: (id: string) => void;
  pop: () => void;
  popTo: (id: string) => void;
  close: () => void;
}

export function useSheetStack(): UseSheetStack {
  const ctx = useContext(SheetStackContext);
  if (!ctx) throw new Error("useSheetStack must be used inside <SheetStack>");
  const { stack, push, pop, popTo, close } = ctx;
  return { stack, push, pop, popTo, close };
}

export function useSheetStackContext(): SheetStackContextValue {
  const ctx = useContext(SheetStackContext);
  if (!ctx) throw new Error("Sheet components must be used inside <SheetStack>");
  return ctx;
}
