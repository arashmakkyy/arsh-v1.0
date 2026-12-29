import type { TicketLane } from "./types";

function peekAssignee(lanes: TicketLane[], rr: Record<string, number>, laneId: string): string {
  const lane = lanes.find((l) => l.id === laneId);
  if (!lane || lane.assignees.length === 0) return "";
  return lane.assignees[(rr[laneId] ?? 0) % lane.assignees.length] ?? "";
}

export { peekAssignee };
