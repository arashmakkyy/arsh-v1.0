import type { CSSProperties } from "react";

export interface PadlockToggleProps {
  /** Controlled locked state. Leave it out for uncontrolled use. */
  checked?: boolean;
  /** Initial locked state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called when a click, key press, push or pull asks to lock or unlock. */
  onCheckedChange?: (locked: boolean) => void;
  /** Called at the physical moment the shackle lands or hits its collar. */
  onSnap?: (locked: boolean) => void;
  /** State word shown while locked. */
  onLabel?: string;
  /** State word shown while unlocked. */
  offLabel?: string;
  /** Line under the state word while locked. Empty string hides it. */
  onDescription?: string;
  /** Line under the state word while unlocked. Empty string hides it. */
  offDescription?: string;
  /** Accessible name of the switch. Defaults to the locked state word. */
  label?: string;
  /** Width of the padlock in pixels. Shrinks to fit narrow containers. */
  size?: number;
  /** Submits "on" with a form under this name while locked. */
  name?: string;
  /** Short vibration on the snap and the pop, where supported. */
  haptics?: boolean;
  disabled?: boolean;
  /** Any CSS color for the keyhole light. Defaults to the accent. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}
