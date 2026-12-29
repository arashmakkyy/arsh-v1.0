import type { DemoEntry } from "../registry";
import { TicketRouterDemo } from "./TicketRouterDemo";

export const demo: DemoEntry = {
  id: "ticket-router",
  title: "Ticket Router",
  kind: "component",
  tier: "pro",
  Component: TicketRouterDemo,
};
