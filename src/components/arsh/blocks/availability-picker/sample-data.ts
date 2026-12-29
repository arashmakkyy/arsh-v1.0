import type { AvailabilityAttendee, AvailabilityDay } from "./types";

/** Sample attendees, in availability-mark order. */
export const SAMPLE_ATTENDEES: AvailabilityAttendee[] = [
  { name: "Emma Collins" },
  { name: "Marcus" },
  { name: "Ava" },
];

const free = (time: string) => ({ time, busyIndex: null });
const busy = (time: string, busyIndex: number) => ({ time, busyIndex });

/** Sample week. Replace with availability from your calendar service. */
export const SAMPLE_DAYS: AvailabilityDay[] = [
  {
    weekday: "Mon",
    dayOfMonth: "21",
    dateLabel: "Monday, 21 September",
    defaultSlotIndex: 1,
    slots: [free("09:30"), free("10:30"), busy("14:00", 1), free("16:00")],
  },
  {
    weekday: "Tue",
    dayOfMonth: "22",
    dateLabel: "Tuesday, 22 September",
    defaultSlotIndex: 1,
    slots: [busy("09:00", 2), free("11:00"), free("13:30"), busy("15:00", 0)],
  },
  {
    weekday: "Wed",
    dayOfMonth: "23",
    dateLabel: "Wednesday, 23 September",
    defaultSlotIndex: 0,
    slots: [free("09:30"), busy("10:30", 1), free("14:30"), free("16:30")],
  },
  {
    weekday: "Thu",
    dayOfMonth: "24",
    dateLabel: "Thursday, 24 September",
    defaultSlotIndex: 1,
    slots: [busy("08:30", 0), free("10:00"), free("13:00"), busy("15:30", 2)],
  },
  {
    weekday: "Fri",
    dayOfMonth: "25",
    dateLabel: "Friday, 25 September",
    defaultSlotIndex: 0,
    slots: [free("09:30"), free("11:30"), busy("14:00", 1), free("15:30")],
  },
];
