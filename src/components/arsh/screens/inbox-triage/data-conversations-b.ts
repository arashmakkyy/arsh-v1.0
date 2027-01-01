import type { TriageConversation } from "./types";

export const CONVERSATIONS_B: TriageConversation[] = [
  { id: "c4807", number: 4807, customerId: "andre", subject: "W-9 and updated invoice address", channel: "email", status: "open", priority: "low", tagIds: ["billing"], assigneeId: "sofia", ago: "4h", messages: [
    { id: "m1", author: "Andre Williams", role: "Ledgerline", at: "7:22 AM", kind: "customer", body: "Our accounts payable team needs a current W-9, and invoices should go to 1200 Peachtree St NE, Suite 400 from December." },
    { id: "m2", author: "Sofia Ramirez", role: "Billing operations", at: "8:05 AM", kind: "agent", body: "Hi Andre, the W-9 is attached and the billing address is updated for the December 7 invoice." },
  ] },
  { id: "c4806", number: 4806, customerId: "nathan", subject: "Search misses text inside PDFs", channel: "chat", status: "open", priority: "normal", tagIds: ["bug"], assigneeId: "jordan", unread: true, dueInMinutes: 60, ago: "5h", messages: [
    { id: "m1", author: "Nathan Cole", role: "Brightpath University", at: "6:12 AM", kind: "customer", body: "Searching for a phrase I can see in an uploaded PDF returns nothing. Scanned and exported PDFs both seem affected." },
  ] },
  { id: "c4803", number: 4803, customerId: "diane", subject: "Moving 40 people over from Notion", channel: "email", status: "open", priority: "normal", tagIds: ["onboarding"], assigneeId: "hannah", ago: "Yesterday", messages: [
    { id: "m1", author: "Diane Foster", role: "Orbital Freight", at: "Yesterday, 2:40 PM", kind: "customer", body: "We're consolidating on Fieldnote. What's the best way to import about 1,800 pages from Notion and keep the links between them?" },
    { id: "m2", author: "Hannah Walsh", role: "You", at: "Yesterday, 3:12 PM", kind: "agent", body: "Great to have you, Diane. The Notion importer keeps page links and databases. Start with one teamspace so you can check the result before moving everything." },
  ] },
  { id: "c4801", number: 4801, customerId: "jasmine", subject: "Love the new highlights view", channel: "x", status: "open", priority: "low", tagIds: ["feature"], ago: "Yesterday", messages: [
    { id: "m1", author: "Jasmine Brooks", role: "Pinecrest Audio", at: "Yesterday, 10:42 AM", kind: "customer", body: "@fieldnote the new highlights view is so good. Any chance of a keyboard shortcut to jump between speakers?" },
  ] },
  { id: "c4795", number: 4795, customerId: "ryan", subject: "Quote for the annual plan", channel: "email", status: "snoozed", priority: "normal", tagIds: ["billing"], assigneeId: "sofia", ago: "Nov 10", snoozedUntil: "Mon, Nov 16", messages: [
    { id: "m1", author: "Ryan Sullivan", role: "Northpeak", at: "Nov 10, 3:12 PM", kind: "customer", body: "Could you send a quote for moving to annual billing with 30 seats? We'll review it with finance next week." },
    { id: "m2", author: "Sofia Ramirez", role: "Billing operations", at: "Nov 10, 4:01 PM", kind: "agent", body: "Here's the quote for 30 seats on annual billing, valid until November 30. I'll check back on Monday." },
  ] },
  { id: "c4790", number: 4790, customerId: "olivia", subject: "SCIM provisioning beta", channel: "email", status: "snoozed", priority: "normal", tagIds: ["account"], assigneeId: "mateo", ago: "Nov 9", snoozedUntil: "Wed, Nov 18", messages: [
    { id: "m1", author: "Olivia Bennett", role: "Arclight", at: "Nov 9, 1:20 PM", kind: "customer", body: "We'd like to join the SCIM beta so Okta can deprovision leavers automatically." },
    { id: "m2", author: "Mateo Alvarez", role: "Support engineer", at: "Nov 9, 2:02 PM", kind: "agent", body: "You're on the list for the next beta cohort starting November 18. I'll follow up then." },
  ] },
  { id: "c4785", number: 4785, customerId: "ava", subject: "Reset two-factor for a teammate", channel: "chat", status: "resolved", priority: "normal", tagIds: ["account"], assigneeId: "jordan", ago: "Yesterday", resolvedAt: "Yesterday", messages: [
    { id: "m1", author: "Ava Mitchell", role: "Marlow & Co", at: "Yesterday, 9:02 AM", kind: "customer", body: "One of our researchers lost her phone. Can you reset two-factor on her account?" },
    { id: "m2", author: "Jordan Reyes", role: "Support specialist", at: "Yesterday, 9:10 AM", kind: "agent", body: "Done. She'll be asked to set up two-factor again on her next sign in." },
  ] },
  { id: "c4780", number: 4780, customerId: "daniel", subject: "API rate limits for bulk import", channel: "github", status: "resolved", priority: "low", tagIds: ["feature"], assigneeId: "mateo", ago: "Nov 10", resolvedAt: "Nov 10", messages: [
    { id: "m1", author: "Daniel Kim", role: "Quanta Labs", at: "Nov 10, 8:40 AM", kind: "customer", body: "We hit 429s importing 20k notes through the API. Is there a bulk endpoint?" },
    { id: "m2", author: "Mateo Alvarez", role: "Support engineer", at: "Nov 10, 9:22 AM", kind: "agent", body: "Use POST /v2/notes/batch with up to 500 notes per request. It has its own limit of 60 requests a minute." },
  ] },
];
