export type CancelReasonId = "expensive" | "unused" | "feature" | "moving";

export interface CancelFlowLabels {
  plan: string;
  planDetail: string;
  renews: string;
  steps: string[];
  reasonTitle: string;
  reasonBody: string;
  noteLabel: string;
  continue: string;
  back: string;
  continueToCancel: string;
  confirmTitle: string;
  confirmBody: string;
  keepPlan: string;
  holdToCancel: string;
  holdHint: string;
  keepHolding: string;
  undo: string;
  startOver: string;
  exportData: string;
  reactivate: string;
  done: string;
}

export const DEFAULT_LABELS: CancelFlowLabels = {
  plan: "Team plan",
  planDetail: "Halcyon Studio · 8 seats · $96 a month",
  renews: "Renews Oct 14",
  steps: ["Reason", "Offer", "Confirm"],
  reasonTitle: "Why are you cancelling?",
  reasonBody: "Demo only. Your subscription stays unchanged.",
  noteLabel: "Add a note (optional)",
  continue: "Continue",
  back: "Back",
  continueToCancel: "Continue to cancel",
  confirmTitle: "Before you cancel",
  confirmBody: "Full access continues through this billing period.",
  keepPlan: "Keep my plan",
  holdToCancel: "Hold to cancel plan",
  holdHint: "Hold for 1.2 seconds",
  keepHolding: "Keep holding",
  undo: "Undo",
  startOver: "Start over",
  exportData: "Export data",
  reactivate: "Reactivate plan",
  done: "done",
};

export interface CancelFlowProps {
  labels?: Partial<CancelFlowLabels>;
  className?: string;
  /** Called when a retention offer is accepted; connect to discount, pause or plan-change APIs. */
  onAcceptOffer?: (reason: CancelReasonId, pauseMonths: number, note: string) => void;
  /** Called after the hold completes; connect to your cancel endpoint. */
  onCancel?: (reason: CancelReasonId | null, note: string) => void;
  onKeepPlan?: () => void;
}
