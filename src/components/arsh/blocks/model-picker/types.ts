import type { ReactNode } from "react";

export type Effort = "low" | "medium" | "high" | "xhigh" | "max";

export interface PickerModel {
  id: string;
  name: string;
  provider: string;
  blurb: string;
  description: string;
  context: string;
  maxOutput?: string;
  price: { input: number; output: number };
  released?: string;
  tag?: string;
  effort?: { levels: Effort[]; default: Effort };
  mark?: ReactNode;
}

export interface PickerProvider {
  id: string;
  name: string;
  mark?: ReactNode;
}

export interface ModelPickerProps {
  models?: PickerModel[];
  providers?: PickerProvider[];
  featured?: string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string, model: PickerModel) => void;
  effort?: Effort;
  defaultEffort?: Effort;
  onEffortChange?: (effort: Effort) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  showSummary?: boolean;
  className?: string;
}
