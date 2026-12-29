import type { Activity } from "./types";

export const sampleActivities: Activity[] = [
  { id: "a1", type: "comment", actor: "Emma Collins", hue: 255, action: "commented on", target: "Pricing page v3", project: "Website", dayOffset: 0, time: "10:42", unread: true, preview: "Can we move the annual toggle above the cards?", detail: { kind: "comment", text: "Can we move the annual toggle above the cards?" } },
  { id: "a2", type: "deploy", actor: "Olivia Bennett", hue: 290, action: "deployed", target: "atlas-web to Production", project: "Atlas", dayOffset: 0, time: "10:05", unread: true, preview: "a41f9c2 Cache plan limits per workspace", detail: { kind: "deploy", status: "Ready", commit: "a41f9c2 Cache plan limits per workspace", buildTime: "1m 48s" } },
  { id: "a3", type: "change", actor: "Marcus Johnson", hue: 150, action: "changed", target: "checkout/summary.tsx", project: "Atlas", dayOffset: 0, time: "09:31", unread: true, preview: "app/checkout/summary.tsx", detail: { kind: "diff", file: "app/checkout/summary.tsx", lines: [
    { sign: " ", text: "const subtotal = sum(items.map(item => item.price * item.qty));" },
    { sign: "-", text: "const tax = subtotal * 0.23;" },
    { sign: "-", text: "const total = subtotal + tax;" },
    { sign: "+", text: "const rate = taxRates[address.country] ?? 0;" },
    { sign: "+", text: "const tax = round(subtotal * rate, 2);" },
    { sign: "+", text: "const total = round(subtotal + tax - discount, 2);" },
  ] } },
  { id: "a4", type: "file", actor: "Jasmine Brooks", hue: 330, action: "added 4 photos to", target: "Autumn catalog", project: "Brand", dayOffset: 0, time: "08:57", unread: true, detail: { kind: "photos", scenes: [0, 1, 2, 3] } },
  { id: "a5", type: "people", actor: "Sofia Ramirez", hue: 230, action: "invited Hannah Walsh to", target: "Support", project: "Workspace", dayOffset: 1, time: "17:20", unread: true },
  { id: "a6", type: "deploy", actor: "Mateo Alvarez", hue: 20, action: "failed to deploy", target: "atlas-ios to Preview", project: "Atlas", dayOffset: 1, time: "16:02", unread: true, preview: "9be07d1 Swap image cache for the new loader", detail: { kind: "deploy", status: "Failed", failed: true, commit: "9be07d1 Swap image cache for the new loader", buildTime: "2m 31s" } },
  { id: "a7", type: "comment", actor: "Chloe Nguyen", hue: 190, action: "commented on", target: "Q3 retention report", project: "Insights", dayOffset: 1, time: "14:48", preview: "Week 6 retention is up 4 points for teams that finished onboarding. The dip in August lines up with the pricing test.", detail: { kind: "comment", text: "Week 6 retention is up 4 points for teams that finished onboarding. The dip in August lines up with the pricing test." } },
  { id: "a8", type: "change", actor: "Daniel Kim", hue: 210, action: "fixed", target: "Webhook retries drop the idempotency key", project: "Platform", dayOffset: 1, time: "11:16", preview: "services/webhooks/retry.ts", detail: { kind: "diff", file: "services/webhooks/retry.ts", lines: [
    { sign: " ", text: "const key = event.idempotencyKey;" },
    { sign: "-", text: "await queue.push({ event });" },
    { sign: "+", text: "await queue.push({ event, key });" },
    { sign: "+", text: "seen.add(key);" },
  ] } },
  { id: "a9", type: "comment", actor: "Ryan Sullivan", hue: 95, action: "commented on", target: "Lisbon Coffee Co. renewal", project: "Sales", dayOffset: 2, time: "15:37", preview: "They signed for two years at 40 seats. Finance has the order form; kickoff is booked for October 6.", detail: { kind: "comment", text: "They signed for two years at 40 seats. Finance has the order form; kickoff is booked for October 6." } },
  { id: "a10", type: "file", actor: "Ava Mitchell", hue: 265, action: "added 3 photos to", target: "Lisbon launch event", project: "Marketing", dayOffset: 2, time: "12:03", detail: { kind: "photos", scenes: [2, 3, 0] } },
  { id: "a11", type: "deploy", actor: "Olivia Bennett", hue: 290, action: "deployed", target: "atlas-api to Production", project: "Atlas", dayOffset: 3, time: "18:44", preview: "e3c1a70 Rate limit exports per workspace", detail: { kind: "deploy", status: "Ready", commit: "e3c1a70 Rate limit exports per workspace", buildTime: "1m 12s" } },
  { id: "a12", type: "people", actor: "Nathan Cole", hue: 175, action: "made Daniel Kim an admin of", target: "Platform", project: "Workspace", dayOffset: 3, time: "09:12" },
  { id: "a13", type: "change", actor: "Emma Collins", hue: 255, action: "changed", target: "tokens/color.css", project: "Design system", dayOffset: 6, time: "16:25", preview: "tokens/color.css", detail: { kind: "diff", file: "tokens/color.css", lines: [
    { sign: " ", text: ":root {" },
    { sign: "-", text: "  --accent: oklch(58% 0.16 255);" },
    { sign: "+", text: "  --accent: oklch(55% 0.18 255);" },
    { sign: " ", text: "}" },
  ] } },
];

export const sampleIncoming: Activity[] = [
  { id: "n1", type: "comment", actor: "Marcus Johnson", hue: 150, action: "replied on", target: "Pricing page v3", project: "Website", dayOffset: 0, time: "Just now", unread: true, preview: "Agreed. I'll move the toggle and keep the cards the same height so nothing jumps.", detail: { kind: "comment", text: "Agreed. I'll move the toggle and keep the cards the same height so nothing jumps." } },
  { id: "n2", type: "deploy", actor: "Olivia Bennett", hue: 290, action: "deployed", target: "atlas-web to Preview", project: "Atlas", dayOffset: 0, time: "Just now", unread: true, preview: "c7d2e19 Move annual toggle above plan cards", detail: { kind: "deploy", status: "Ready", commit: "c7d2e19 Move annual toggle above plan cards", buildTime: "1m 05s" } },
  { id: "n3", type: "file", actor: "Jasmine Brooks", hue: 330, action: "added 2 photos to", target: "Autumn catalog", project: "Brand", dayOffset: 0, time: "Just now", unread: true, detail: { kind: "photos", scenes: [1, 3] } },
];
