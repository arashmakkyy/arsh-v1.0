export interface JourneyFlowProps {
  className?: string;
}
export type JourneyNodeId =
  | "visited" | "signed-up" | "bounced" | "onboarded" | "dropped"
  | "activated" | "stalled" | "paid" | "free";
export type JourneySegmentId = "all" | "organic" | "paid-ads" | "referral";
export interface JourneyNode {
  id: JourneyNodeId;
  name: string;
  stage: number;
  tone: "accent" | "muted" | "success";
  description: string;
  shareOf: JourneyNodeId;
}
export interface JourneyLink {
  from: JourneyNodeId;
  to: JourneyNodeId;
  tone: "accent" | "success";
}
export interface JourneySegment {
  id: JourneySegmentId;
  label: string;
  counts: Record<JourneyNodeId, number>;
  /** Link counts keyed `${from}>${to}` for the split links into Paid/Free. */
  splits: Record<string, number>;
}
