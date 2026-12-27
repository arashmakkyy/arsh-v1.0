import type { SupportAgent } from "./types";

/** Default teammates; the first agent is "you" unless `currentAgent` is set. */
export const SEED_AGENTS: SupportAgent[] = [
  { id: "jordan", name: "Jordan Reyes" },
  { id: "hannah", name: "Hannah Walsh" },
  { id: "mateo", name: "Mateo Alvarez" },
];
