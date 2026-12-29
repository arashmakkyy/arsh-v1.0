import type { CSSProperties } from "react";

export interface QuantityMorphLabels {
  /** Accessible name templates; `{name}` is replaced with the product name. */
  decrease: string;
  increase: string;
  remove: string;
  quantity: string;
  added: string;
  removed: string;
  quantityNow: string;
  range: string;
  rangeRemovable: string;
}

export const DEFAULT_LABELS: QuantityMorphLabels = {
  decrease: "Decrease {name} quantity",
  increase: "Increase {name} quantity",
  remove: "Remove {name}",
  quantity: "{name} quantity",
  added: "{name} added, quantity {value}",
  removed: "{name} removed",
  quantityNow: "Quantity {value}",
  range: "Between {min} and {max}.",
  rangeRemovable: "Between {min} and {max}. Delete removes it.",
};

export interface QuantityMorphProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  removable?: boolean;
  name?: string;
  addLabel?: string;
  limitMessage?: (reason: "min" | "max", limit: number) => string;
  onRefuse?: (reason: "min" | "max") => void;
  size?: "sm" | "md";
  disabled?: boolean;
  labels?: Partial<QuantityMorphLabels>;
  className?: string;
  style?: CSSProperties;
}

