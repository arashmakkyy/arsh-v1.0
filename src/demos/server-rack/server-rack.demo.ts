import type { DemoEntry } from "../registry";
import { ServerRackDemo } from "./ServerRackDemo";

export const demo: DemoEntry = {
  id: "server-rack",
  title: "Server Rack",
  kind: "component",
  tier: "pro",
  Component: ServerRackDemo,
};
