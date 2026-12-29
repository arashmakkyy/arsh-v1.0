import type { CSSProperties, ReactNode } from "react";

export interface GlassSegmentedOption {
  value: string;
  label: string;
  icon?: ReactNode;
  /** Small count shown after the label in the accent color. */
  badge?: number | string;
  disabled?: boolean;
}

export interface GlassSegmentedProps {
  options: GlassSegmentedOption[];
  /** Accessible name of the group. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** "sm" is 36px tall, "md" is 44px tall. */
  size?: "sm" | "md";
  /** Stretches to the container width with equal segments. */
  fullWidth?: boolean;
  className?: string;
  style?: CSSProperties;
}
