export interface SavedReply {
  id: string;
  title: string;
  detail: string;
}

export interface HelpArticle {
  id: string;
  title: string;
  meta: string;
}

/** Canned replies inserted into the composer from the Saved replies picker. */
export const SEED_SAVED_REPLIES: SavedReply[] = [
  {
    id: "reply-past-duplicates",
    title: "Past duplicates",
    detail:
      "Past weeks keep their duplicates until Monday's fix ships, and it removes them for you. If the front desk needs a clean view today, it is safe to delete the copies by hand: the originals keep their reminders.",
  },
  {
    id: "reply-resync-steps",
    title: "Resync steps",
    detail:
      "Open Settings, then Calendar sync, choose Resync and turn on Replace existing events. It takes about a minute for a busy calendar.",
  },
  {
    id: "reply-next-clock-change",
    title: "Next clock change",
    detail:
      "Good question. The fix covers every clock change, so March 29 will sync cleanly. I'll keep an eye on your calendar that week too.",
  },
  {
    id: "reply-looking-into-it",
    title: "Looking into it",
    detail: "Thanks Sofia, I'm looking into this now and will get back to you within the hour.",
  },
  {
    id: "reply-thanks-close",
    title: "Thanks and close",
    detail: "Glad that's sorted, Sofia. I'll close this conversation, but reply any time and it reopens with me.",
  },
];

/** Help-center articles that can be attached to a reply as a link chip. */
export const SEED_HELP_ARTICLES: HelpArticle[] = [
  { id: "article-resync-calendar", title: "Resync a Google Calendar connection", meta: "Calendar sync · 3 min read" },
  { id: "article-clock-changes", title: "Clock changes and recurring appointments", meta: "Calendar sync · 4 min read" },
  { id: "article-invoice-recipients", title: "Change who receives invoices", meta: "Billing · 2 min read" },
  { id: "article-export-csv", title: "Export appointments to CSV", meta: "Reports · 2 min read" },
  { id: "article-sms-delivery", title: "SMS reminder delivery by country", meta: "Messaging · 5 min read" },
];
