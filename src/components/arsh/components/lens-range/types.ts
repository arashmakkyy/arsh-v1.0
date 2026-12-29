import type { CSSProperties } from "react";

export interface LensRangePreset {
  value: number;
  label: string;
}

export interface LensRangeProps {
  /** Visible label above the scale. Names the group and, by default, the thumbs. */
  label?: string;
  /** Controlled range. Pair with onValueChange. */
  value?: [number, number];
  /** Starting range when uncontrolled. Defaults to the middle half. */
  defaultValue?: [number, number];
  /** Runs on every change while dragging, pressing keys or choosing a preset. */
  onValueChange?: (value: [number, number]) => void;
  /** Runs once a drag is released, a key changes the value or a preset is pressed. */
  onValueCommit?: (value: [number, number]) => void;
  /** Lowest value. */
  min?: number;
  /** Highest value. */
  max?: number;
  /** Values snap to this step, counted from min. A preset may sit between steps. */
  step?: number;
  /** Page Up / Page Down / Shift+arrow distance, rounded to a step. Defaults to a tenth of the span. */
  largeStep?: number;
  /** The closest the two values may sit, in steps. */
  minStepsBetweenThumbs?: number;
  /** Values with a soft detent, shown as stops on the track and labels under it. */
  presets?: readonly LensRangePreset[];
  /** How far a preset reaches, in px. 0 turns the detents off. */
  magnet?: number;
  /** Formats the bubbles, the preset names and the spoken values. */
  format?: (value: number) => string;
  /** Accessible names of the two thumbs. */
  thumbLabels?: [string, string];
  /** Any CSS color for the ticks inside the range and the held preset dot. */
  accent?: string;
  /** Submits the range with a form as two hidden inputs of this name, minimum first. */
  name?: string;
  /** Dims the control and ignores pointer, keys and presets. */
  disabled?: boolean;
  /** Class on the root element. */
  className?: string;
  /** Inline styles on the root element. */
  style?: CSSProperties;
}
