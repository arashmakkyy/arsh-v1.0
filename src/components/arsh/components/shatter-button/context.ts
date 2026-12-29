import { createContext } from "react";
import type { Point } from "./voronoi";

export interface ShatterContextValue {
  requestShatter: (point: Point) => void;
  /** True while the surrounding content is breaking or gone (shard clones). */
  broken?: boolean;
}

export const ShatterContext = createContext<ShatterContextValue | null>(null);
