import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface LaunchBenefit {
  icon: LucideIcon;
  label: string;
}

export interface LaunchStep {
  id: string;
  title: string;
  description: string;
  benefits: LaunchBenefit[];
  /** Preview in the stage. A function gets the loop time in ms. */
  demo?: ReactNode | ((time: number) => ReactNode);
  /** Loop time shown as a still frame with reduced motion. */
  posterTime?: number;
}

export interface AiFeatureLaunchLabels {
  stepOf: string;
  adminsOnly: string;
  onlyAdmins: string;
  turningOn: string;
  turningOff: string;
  onForAll: string;
  offForAll: string;
  saveError: string;
  saveCancelled: string;
  simulatedSaved: string;
  simulatedOpened: string;
  simulatedDocs: string;
  runsOn: string;
}

export const DEFAULT_LABELS: AiFeatureLaunchLabels = {
  stepOf: "Step {step} of {total}: {title}",
  adminsOnly: "Admins only. Turns on AI for all {count} members.",
  onlyAdmins: "Only admins can change this. AI applies to all {count} members.",
  turningOn: "Turning on for {count} members",
  turningOff: "Turning off for {count} members",
  onForAll: "On for all {count} members",
  offForAll: "Off for all {count} members",
  saveError: "Couldn't save. Try again.",
  saveCancelled: "Save cancelled.",
  simulatedSaved: "Simulated, nothing was saved.",
  simulatedOpened: "Simulated, nothing was opened",
  simulatedDocs: "Simulated, docs were not opened",
  runsOn: "Runs on {model}",
};

export interface AiFeatureLaunchProps {
  steps?: LaunchStep[];
  step?: number;
  defaultStep?: number;
  onStepChange?: (index: number) => void;
  autoPlay?: boolean;
  stepDuration?: number;
  workspaceName?: string;
  memberCount?: number;
  canManage?: boolean;
  enabled?: boolean;
  defaultEnabled?: boolean;
  onEnabledChange?: (enabled: boolean, signal: AbortSignal) => Promise<void> | void;
  onTry?: (signal: AbortSignal) => Promise<void> | void;
  onLearnMore?: () => void;
  modelName?: string;
  modelMark?: ReactNode;
  enableLabel?: string;
  tryLabel?: string;
  learnMoreLabel?: string;
  labels?: Partial<AiFeatureLaunchLabels>;
  className?: string;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}
