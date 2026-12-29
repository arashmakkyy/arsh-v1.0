import type { LucideIcon } from "lucide-react";

export interface FocusMode {
  id: string;
  label: string;
  icon: LucideIcon;
  description: string;
  defaultMinutes: number;
}

export interface NotificationChannel {
  id: string;
  label: string;
  description?: string;
  defaultOn?: boolean;
}

export interface ControlCenterPerson {
  id: string;
  name: string;
  avatar: string;
}

export interface FocusSession {
  mode: string;
  minutes: number;
  until: string;
}

export interface ControlCenterState {
  focus: FocusSession | null;
  notifications: boolean;
  channels: Record<string, boolean>;
  presenting: boolean;
  volume: number;
  textSize: number;
}

export interface ControlCenterProps {
  focusModes: FocusMode[];
  channels: NotificationChannel[];
  people?: ControlCenterPerson[];
  defaultVolume?: number;
  defaultTextSize?: number;
  formatTime?: (date: Date) => string;
  onStateChange?: (state: ControlCenterState) => void;
  label?: string;
  className?: string;
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function defaultFormatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** Soft resistance past a limit, for rubber-banded drags. */
export function rubberBand(value: number, min: number, max: number, factor = 0.32): number {
  if (value < min) return min + (value - min) * factor;
  if (value > max) return max + (value - max) * factor;
  return value;
}

export function isRtl(el: HTMLElement | null): boolean {
  return !!el && getComputedStyle(el).direction === "rtl";
}
