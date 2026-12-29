import type { MeetingSummaryData } from "./types";

const DAY = 86_400_000;
const BASE = Date.UTC(2026, 9, 27, 10, 0);
const isoDay = (offsetDays: number) =>
  new Date(BASE + offsetDays * DAY).toISOString().slice(0, 10);

/** Sample meeting played when no `meeting` prop is passed. */
export const meetingSummarySample: MeetingSummaryData = {
  title: "Annual plan review",
  platform: "google-meet",
  startsAt: `${isoDay(0)}T10:00`,
  durationMinutes: 42,
  transcriptWords: 6214,
  attendees: [
    { id: "chloe", name: "Chloe Nguyen", tone: "sky" },
    { id: "jasmine", name: "Jasmine Brooks", tone: "orchid" },
    { id: "sofia", name: "Sofia Ramirez", tone: "violet" },
    { id: "marcus", name: "Marcus Johnson", tone: "green" },
    { id: "daniel", name: "Daniel Kim", tone: "teal" },
    { id: "emma", name: "Emma Wilson", tone: "amber" },
    { id: "liam", name: "Liam Carter", tone: "rose" },
  ],
  summary: [
    {
      id: "s1",
      text: "Annual plans converted at 31%, monthly at 22%.",
      quote: {
        speakerId: "chloe",
        at: 252,
        text: "Across 11,400 visitors the annual arm converts at 31 percent. Trial starts are flat, so we're not scaring anyone off.",
      },
    },
  ],
  decisions: [
    {
      id: "d1",
      text: "Start with half of new visitors.",
      quote: {
        speakerId: "marcus",
        at: 2042,
        text: "Let's start with half of new visitors and watch support volume for a week before we go wider.",
      },
    },
  ],
  actionItems: [
    {
      id: "a1",
      text: "Update the savings label",
      ownerId: "jasmine",
      due: isoDay(2),
      quote: {
        speakerId: "jasmine",
        at: 1931,
        text: "I'll update the savings label so it says exactly what people keep over the year.",
      },
    },
    {
      id: "a2",
      text: "Ship the billing toggle",
      ownerId: "marcus",
      due: isoDay(8),
      quote: {
        speakerId: "marcus",
        at: 1694,
        text: "The billing toggle is behind a flag already, so shipping it is just flipping the default.",
      },
    },
  ],
};
