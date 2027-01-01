import type { TriageConversation } from "./types";

export const CONVERSATIONS: TriageConversation[] = [
  { id: "c4821", number: 4821, customerId: "emma", subject: "CSV export times out on large projects", channel: "email", status: "open", priority: "urgent", tagIds: ["bug"], assigneeId: "hannah", unread: true, dueInMinutes: 14, ago: "4m", linkedIssue: { ref: "fieldnote/app#2318", title: "Export job exceeds 30s on projects over 50k rows" }, messages: [
    { id: "m1", author: "Emma Collins", role: "Brightwave Studio", at: "9:14 AM", kind: "customer", body: "Our CSV export stops at 80% with \u201CSomething went wrong\u201D. The project has 62,000 highlights.\n\nCan we get the file before our 3 PM presentation?" },
    { id: "m2", author: "Assigned to Hannah Walsh", at: "9:16 AM", kind: "event", body: "" },
    { id: "m3", author: "Jordan Reyes", at: "9:31 AM", kind: "note", body: "Confirmed a 30-second timeout. Try exporting one quarter at a time." },
    { id: "m4", author: "Emma Collins", role: "Brightwave Studio", at: "11:38 AM", kind: "customer", body: "Quick follow up: is there a way to split the export by tag in the meantime? Even two smaller files would work." },
  ] },
  { id: "c4819", number: 4819, customerId: "marcus", subject: "Charged twice for November", channel: "email", status: "open", priority: "high", tagIds: ["billing"], unread: true, dueInMinutes: 42, ago: "12m", messages: [
    { id: "m1", author: "Marcus Johnson", role: "Kestrel Health", at: "11:30 AM", kind: "customer", body: "Hello, our card statement shows two charges of $480.00 from Fieldnote on November 1. We only have one workspace. Could you refund the duplicate? Our finance team closes the month on Friday." },
  ] },
  { id: "c4818", number: 4818, customerId: "olivia", subject: "SAML login loops back to the sign in page", channel: "chat", status: "open", priority: "high", tagIds: ["bug", "account"], assigneeId: "jordan", dueInMinutes: -6, ago: "26m", messages: [
    { id: "m1", author: "Olivia Bennett", role: "Arclight", at: "11:16 AM", kind: "customer", body: "Since this morning, people who sign in through Okta land back on the sign in page. Password sign in still works for admins." },
    { id: "m2", author: "Jordan Reyes", role: "Support specialist", at: "11:19 AM", kind: "agent", body: "Thanks Olivia, I'm checking your SSO configuration now. Did anyone rotate the Okta signing certificate recently?" },
    { id: "m3", author: "Olivia Bennett", role: "Arclight", at: "11:21 AM", kind: "customer", body: "Possibly, our IT team did maintenance last night. I'll ask them." },
  ] },
  { id: "c4816", number: 4816, customerId: "ryan", subject: "Adding 12 seats mid-cycle", channel: "email", status: "open", priority: "normal", tagIds: ["billing"], assigneeId: "hannah", ago: "48m", messages: [
    { id: "m1", author: "Ryan Sullivan", role: "Northpeak", at: "10:54 AM", kind: "customer", body: "We're bringing on a new research pod next week. If we add 12 seats now, do we pay for the full month or only the remaining days?" },
    { id: "m2", author: "Hannah Walsh", role: "You", at: "11:02 AM", kind: "agent", body: "Hi Ryan, new seats are prorated to the day, so you'd pay for 21 days on the December 3 invoice. Want me to add them for you?" },
    { id: "m3", author: "Ryan Sullivan", role: "Northpeak", at: "11:20 AM", kind: "customer", body: "Perfect, yes please. Add them from Monday the 16th if that's possible." },
  ] },
  { id: "c4815", number: 4815, customerId: "chloe", subject: "iOS app keeps signing me out", channel: "x", status: "open", priority: "normal", tagIds: ["bug"], unread: true, dueInMinutes: 26, ago: "1h", messages: [
    { id: "m1", author: "Chloe Nguyen", role: "Tessellate", at: "10:38 AM", kind: "customer", body: "@fieldnote the iOS app signs me out every time I switch apps. On 4.12, iPhone 16. Lost a half written note twice today." },
  ] },
  { id: "c4812", number: 4812, customerId: "ava", subject: "Shared tag libraries across projects", channel: "chat", status: "open", priority: "low", tagIds: ["feature"], assigneeId: "mateo", ago: "2h", messages: [
    { id: "m1", author: "Ava Mitchell", role: "Marlow & Co", at: "10:07 AM", kind: "customer", body: "Is there a way to reuse one tag set across all our projects? We recreate the same 40 tags for every new study." },
    { id: "m2", author: "Mateo Alvarez", role: "Support engineer", at: "10:15 AM", kind: "agent", body: "Not yet, but tag libraries are on the roadmap for early next year. I've added Marlow & Co to the request so you hear first." },
  ] },
  { id: "c4810", number: 4810, customerId: "daniel", subject: "Webhook signature mismatch after key rotation", channel: "github", status: "open", priority: "high", tagIds: ["bug"], assigneeId: "hannah", dueInMinutes: 58, ago: "2h", messages: [
    { id: "m1", author: "Daniel Kim", role: "Quanta Labs", at: "9:32 AM", kind: "customer", body: "After rotating our signing secret, every webhook fails verification with the new key. The old key still validates. Opened from fieldnote/sdk discussions." },
    { id: "m2", author: "Hannah Walsh", at: "9:50 AM", kind: "note", body: "Likely the 24 hour overlap window. Asked Mateo to confirm both keys sign during rotation." },
  ] },
  { id: "c4809", number: 4809, customerId: "tyler", subject: "Onboarding call for our research team", channel: "email", status: "open", priority: "normal", tagIds: ["onboarding"], dueInMinutes: 120, ago: "3h", messages: [
    { id: "m1", author: "Tyler Hayes", role: "Halcyon Research", at: "8:32 AM", kind: "customer", body: "We started a Business trial on Monday with 12 researchers. Could someone walk us through tagging and synthesis boards next week? Tuesday or Wednesday afternoon works." },
  ] },
];
