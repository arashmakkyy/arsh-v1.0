import type { CSSProperties } from "react";

export type ChargeState = "charging" | "stopped" | "complete";

export interface ChargeSessionDetail {
  /** State of charge in percent at that moment. */
  charge: number;
  /** Energy added this session in kWh. */
  energy: number;
  /** Session cost in the session currency. */
  cost: number;
  /** Charge limit in percent. */
  limit: number;
}

export interface ChargeSessionLabels {
  charging: string;
  stopped: string;
  chargedToLimit: string;
  chargeCurve: string;
  power: string;
  energyAdded: string;
  /** Receives the limit percent, e.g. "Time to 80%". */
  timeTo: (limit: number) => string;
  cost: string;
  dragHint: string;
  stop: string;
  resume: string;
  startNew: string;
  chargeLimit: string;
  paused: string;
  done: string;
}

export const DEFAULT_LABELS: ChargeSessionLabels = {
  charging: "Charging",
  stopped: "Stopped",
  chargedToLimit: "Charged to limit",
  chargeCurve: "Charge curve",
  power: "Power",
  energyAdded: "Energy added",
  timeTo: (limit) => `Time to ${limit}%`,
  cost: "Cost",
  dragHint: "Drag to set the limit.",
  stop: "Stop charging",
  resume: "Resume charging",
  startNew: "Start new session",
  chargeLimit: "Charge limit",
  paused: "Paused",
  done: "Done",
};

export interface ChargeSessionProps {
  /** Name of the charger or device, shown as the card heading. */
  title?: string;
  /** Secondary line under the title. Pass an empty string to hide it. */
  location?: string;
  /** Usable battery capacity in kWh. */
  capacity?: number;
  /** Peak charging power in kW, reached on the flat part of the curve. */
  maxPower?: number;
  /** State of charge in percent when the session starts. */
  startCharge?: number;
  /** Charge limit in percent to start with. The component owns it after mount. */
  defaultLimit?: number;
  /** Lowest limit the marker can be set to, in percent. */
  minLimit?: number;
  /** State of charge in percent where power starts to taper toward full. */
  taperAt?: number;
  /** Price per kWh in the session currency. */
  rate?: number;
  /** ISO 4217 currency code for the cost. */
  currency?: string;
  /** Locale used to format the cost. */
  locale?: string;
  /** Multiplies simulated time. At 1, one second on screen is forty seconds of charging. */
  speed?: number;
  /** Holds the session and the flow on their current frame. */
  paused?: boolean;
  /** Any CSS color for the energy, the fill and the traveled curve. Defaults to the accent. */
  accent?: string;
  onStateChange?: (state: ChargeState, detail: ChargeSessionDetail) => void;
  onLimitChange?: (limit: number) => void;
  /** Accessible name of the card. Defaults to the title. */
  label?: string;
  labels?: Partial<ChargeSessionLabels>;
  className?: string;
  style?: CSSProperties;
}
