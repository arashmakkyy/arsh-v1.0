import type { SupportActivityCategory, SupportActivityIcon, SupportActivityItem } from "./types";

function act(
  id: string,
  group: string,
  text: string,
  when: string,
  icon: SupportActivityIcon,
  category: SupportActivityCategory,
): SupportActivityItem {
  return { id, group, text, when, icon, category };
}

const TODAY = "Today";
const EARLIER = "Earlier";

/** Activity timelines keyed by customer id, newest first inside each bucket. */
export const SEED_ACTIVITY: Record<string, SupportActivityItem[]> = {
  sofia: [
    act("sofia-view", TODAY, "Viewed Calendar settings", "16:40", "view", "product"),
    act("sofia-resync", TODAY, "Resynced Google Calendar", "16:29", "google", "product"),
    act("sofia-start", TODAY, "Started a conversation", "16:02", "message", "product"),
    act("sofia-pay-1", EARLIER, "Payment of €189.00 succeeded", "Nov 1", "stripe", "billing"),
    act("sofia-seat", EARLIER, "Added therapist Inês Costa", "Oct 28", "seat", "product"),
    act("sofia-clock", EARLIER, "Clocks went back in Lisbon", "Oct 25", "clock", "product"),
    act("sofia-pay-2", EARLIER, "Payment of €189.00 succeeded", "Oct 1", "stripe", "billing"),
  ],
  daniel: [
    act("daniel-view", TODAY, "Viewed Billing", "09:10", "view", "product"),
    act("daniel-email", TODAY, "Emailed support", "09:12", "message", "product"),
    act("daniel-pay", EARLIER, "Payment of $2,268.00 succeeded", "Jun 3", "stripe", "billing"),
  ],
  chloe: [
    act("chloe-start", TODAY, "Started a conversation", "16:01", "message", "product"),
    act("chloe-view", TODAY, "Viewed Reminders", "15:58", "view", "product"),
  ],
  ryan: [
    act("ryan-email", TODAY, "Emailed support", "15:38", "message", "product"),
    act("ryan-pay-1", EARLIER, "Payment of €149.00 succeeded", "Nov 1", "stripe", "billing"),
    act("ryan-pay-2", EARLIER, "Payment of €149.00 succeeded", "Nov 1", "stripe", "billing"),
  ],
  tyler: [act("tyler-email", TODAY, "Emailed support", "13:05", "message", "product")],
  olivia: [
    act("olivia-view", TODAY, "Viewed Reports", "16:28", "view", "product"),
    act("olivia-start", TODAY, "Started a conversation", "16:30", "message", "product"),
  ],
  diane: [act("diane-start", EARLIER, "Started a conversation", "Nov 10", "message", "product")],
  andre: [act("andre-closed", EARLIER, "Conversation closed", "Nov 11", "message", "product")],
};
