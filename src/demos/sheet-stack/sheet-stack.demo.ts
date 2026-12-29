import type { DemoEntry } from "../registry";
import { SheetStackDemo } from "./SheetStackDemo";

export const demo: DemoEntry = {
  id: "sheet-stack",
  title: "Sheet stack",
  kind: "component",
  tier: "pro",
  Component: SheetStackDemo,
};
