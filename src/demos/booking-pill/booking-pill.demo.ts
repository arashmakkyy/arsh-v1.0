import type { DemoEntry } from "../registry";
import { BookingPillDemo } from "./BookingPillDemo";

export const demo: DemoEntry = {
  id: "booking-pill",
  title: "Booking pill",
  kind: "component",
  tier: "pro",
  Component: BookingPillDemo,
};
