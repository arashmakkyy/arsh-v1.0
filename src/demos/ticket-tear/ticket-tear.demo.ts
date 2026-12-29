import type { DemoEntry } from "../registry";
import { TicketTearDemo } from "./TicketTearDemo";

export const demo: DemoEntry = {
  id: "ticket-tear",
  title: "Ticket tear",
  kind: "component",
  tier: "pro",
  Component: TicketTearDemo,
};
