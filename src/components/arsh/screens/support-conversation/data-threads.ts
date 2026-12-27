import type { SupportThreadItem } from "./types";

/** Seed conversation threads keyed by conversation id. */
export const SEED_THREADS: Record<string, SupportThreadItem[]> = {
  sofia: [
    {
      kind: "message",
      id: "sofia-1",
      author: "customer",
      time: "16:03",
      text: "Hi! Since the clocks changed, each booking appears twice in Google Calendar.",
      attachments: [{ kind: "screenshot", id: "sofia-shot", name: "front-desk-week-46.png", size: "312 KB" }],
    },
    { kind: "message", id: "sofia-2", author: "agent", time: "16:06", text: "Is that the shared calendar or a personal one?" },
    { kind: "message", id: "sofia-3", author: "customer", time: "16:09", text: "The front desk calendar. All four therapists use it." },
    {
      kind: "note",
      id: "sofia-4",
      authorId: "mateo",
      time: "16:14",
      text: "@Jordan A resync fixes future bookings. The history fix ships Monday.",
    },
    {
      kind: "message",
      id: "sofia-5",
      author: "agent",
      time: "16:18",
      text: "Sofia, try a resync with “Replace existing events” selected.",
      delivery: "Seen by Sofia",
      attachments: [
        { kind: "article", id: "sofia-article", title: "Resync a Google Calendar connection", meta: "Calendar sync · 3 min read" },
      ],
    },
    {
      kind: "message",
      id: "sofia-6",
      author: "customer",
      time: "16:38",
      text: "Next week looks right now. Should I remove last week's duplicates?",
    },
  ],
  daniel: [
    { kind: "day", id: "daniel-day", label: "Today" },
    {
      kind: "message",
      id: "daniel-1",
      author: "customer",
      time: "09:12",
      text: "Hello, our accountant changed this month. Could invoices go to accounts@brightline.dental from December on? Please keep me in copy.\n\nThanks, Daniel",
    },
    { kind: "event", id: "daniel-2", text: "Assigned to you by Hannah Walsh", time: "09:40" },
  ],
  chloe: [
    { kind: "day", id: "chloe-day", label: "Today" },
    {
      kind: "message",
      id: "chloe-1",
      author: "customer",
      time: "16:01",
      text: "Reminders to clients with Australian numbers haven't gone out since yesterday. UK numbers work fine.",
    },
    {
      kind: "message",
      id: "chloe-2",
      author: "agent",
      time: "16:08",
      text: "Thanks Chloe, I'm checking with our SMS provider now.",
      delivery: "Seen by Chloe",
    },
    {
      kind: "message",
      id: "chloe-3",
      author: "customer",
      time: "16:16",
      text: "Thank you. We have 23 classes booked tomorrow morning, so it would be great to know before then.",
    },
  ],
  ryan: [
    { kind: "day", id: "ryan-day", label: "Today" },
    {
      kind: "message",
      id: "ryan-1",
      author: "customer",
      time: "15:38",
      text: "Hi, we were charged €149 twice on November 1, invoices KW-20931 and KW-20932. Could you refund one of them?",
      attachments: [{ kind: "file", id: "ryan-file", name: "bank-statement-nov.pdf", size: "84 KB" }],
    },
  ],
  olivia: [
    { kind: "day", id: "olivia-day", label: "Today" },
    {
      kind: "message",
      id: "olivia-1",
      author: "customer",
      time: "16:30",
      text: "Hi, is there a way to export all of October's appointments to a spreadsheet? Our funder report is due Friday.",
    },
  ],
  tyler: [
    { kind: "day", id: "tyler-day", label: "Today" },
    {
      kind: "message",
      id: "tyler-1",
      author: "customer",
      time: "13:05",
      text: "We're opening a second room in Clifton in January. Can we run both locations from one Kitewing account, with separate booking pages?",
    },
    {
      kind: "note",
      id: "tyler-2",
      authorId: "hannah",
      time: "13:22",
      text: "@Jordan does the Clinic plan cover a second location, or is that the Group plan now?",
    },
  ],
  diane: [
    { kind: "day", id: "diane-day", label: "Tuesday, Nov 10" },
    { kind: "message", id: "diane-1", author: "customer", time: "10:14", text: "Our booking page shows London time for some visitors. We're in Lyon." },
    {
      kind: "message",
      id: "diane-2",
      author: "agent",
      time: "10:31",
      text: "The page follows each visitor's device. I've set a fixed clinic time zone for you; could you check it again on Monday?",
      delivery: "Seen by Diane",
    },
    { kind: "event", id: "diane-3", text: "Snoozed until Monday at 9:00", time: "10:32" },
  ],
  andre: [
    { kind: "day", id: "andre-day", label: "Yesterday" },
    { kind: "message", id: "andre-1", author: "customer", time: "08:50", text: "Patients can't upload insurance cards from iPhone on the intake form." },
    {
      kind: "message",
      id: "andre-2",
      author: "agent",
      time: "14:05",
      text: "Fixed in today's release: photos in the HEIC format now convert on upload. Thanks for flagging it!",
      delivery: "Sent by email",
    },
    { kind: "event", id: "andre-3", text: "Closed by you", time: "14:06" },
  ],
};
