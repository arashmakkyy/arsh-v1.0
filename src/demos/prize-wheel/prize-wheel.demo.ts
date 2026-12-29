import type { DemoEntry } from "../registry";
import { PrizeWheelDemo } from "./PrizeWheelDemo";

export const demo: DemoEntry = {
  id: "prize-wheel",
  title: "Prize wheel",
  kind: "component",
  tier: "pro",
  Component: PrizeWheelDemo,
};
