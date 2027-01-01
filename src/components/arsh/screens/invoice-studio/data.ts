import { iso } from "./format";
import type { InvoiceClient, InvoiceStudioInfo, StudioInvoice } from "./types";

export const studioInfo: InvoiceStudioInfo = {
  name: "Northstar Studio",
  address: "44 Hudson Street, New York, NY 10013",
  email: "emma@northstar.studio",
  bankLine: "Chase, routing 021000021, account ending 4821",
  payHost: "pay.northstar.studio",
};

export const invoiceClients: InvoiceClient[] = [
  { id: "parallax", name: "Parallax Robotics", contact: "Nathan Cole", email: "nathan@parallaxrobotics.ai", address: ["75 Binney Street", "Cambridge, MA 02142"], mark: "cube" },
  { id: "sable", name: "Sable Audio", contact: "Mateo Alvarez", email: "mateo@sableaudio.com", address: ["2110 Main Street", "Santa Monica, CA 90405"], mark: "half" },
  { id: "kestrel", name: "Kestrel Analytics", contact: "Daniel Kim", email: "daniel@kestrel.io", address: ["600 Congress Avenue", "Austin, TX 78701"], mark: "pie" },
  { id: "harbor", name: "Harbor & Pine", contact: "Sofia Ramirez", email: "sofia@harborandpine.co", address: ["1 Ferry Building", "San Francisco, CA 94111"], mark: "arch" },
  { id: "arbor", name: "Arbor Pediatrics", contact: "Hannah Walsh", email: "hannah@arborpeds.com", address: ["400 Park Avenue South", "New York, NY 10016"], mark: "leaf" },
  { id: "cinder", name: "Cinder Labs", contact: "Chloe Nguyen", email: "chloe@cinderlabs.dev", address: ["1201 2nd Avenue", "Seattle, WA 98101"], mark: "blob" },
  { id: "lumen", name: "Lumen Optics", contact: "Olivia Bennett", email: "olivia@lumenoptics.com", address: ["220 Kent Avenue", "Brooklyn, NY 11249"], mark: "ring" },
];

const THANKS = "Thank you for working with us. Payment is due by the date above.";

export const studioInvoices: StudioInvoice[] = [
  {
    id: "ns-1049", number: "NS-1049", clientId: "lumen", status: "draft",
    issued: iso(2026, 11, 12), termsDays: 30, taxRate: 0.08875,
    lines: [
      { description: "Brand strategy workshop", quantity: 1, rate: 3200 },
      { description: "Identity system", quantity: 1, rate: 6800 },
      { description: "Packaging templates", quantity: 4, rate: 450 },
      { description: "Production support, hours", quantity: 12, rate: 165 },
    ],
    notes: "Brand identity work for October.",
    methods: ["card", "bank"], reminders: true,
    activity: [{ id: "a1", text: "Emma Collins created this draft", when: "Today, 9:40 AM" }],
  },
  {
    id: "ns-1048", number: "NS-1048", clientId: "cinder", status: "draft",
    issued: iso(2026, 11, 11), termsDays: 15, taxRate: 0,
    lines: [
      { description: "Onboarding flow redesign", quantity: 1, rate: 5400 },
      { description: "Usability sessions", quantity: 6, rate: 280 },
    ],
    notes: THANKS,
    methods: ["card", "applePay", "googlePay", "bank"], reminders: true,
    activity: [{ id: "a1", text: "Emma Collins created this draft", when: "Yesterday, 4:12 PM" }],
  },
  {
    id: "ns-1047", number: "NS-1047", clientId: "kestrel", status: "sent",
    issued: iso(2026, 11, 6), termsDays: 30, taxRate: 0,
    lines: [
      { description: "Dashboard design system", quantity: 1, rate: 9600 },
      { description: "Chart component library", quantity: 1, rate: 4200 },
    ],
    notes: THANKS,
    methods: ["card", "applePay", "googlePay", "bank"], reminders: true,
    activity: [
      { id: "a3", text: "Daniel Kim viewed the invoice", when: "Nov 7, 10:05 AM" },
      { id: "a2", text: "Sent to daniel@kestrel.io", when: "Nov 6, 3:30 PM" },
      { id: "a1", text: "Emma Collins created this draft", when: "Nov 5, 11:18 AM" },
    ],
  },
  {
    id: "ns-1046", number: "NS-1046", clientId: "harbor", status: "sent",
    issued: iso(2026, 11, 2), termsDays: 15, taxRate: 0,
    lines: [
      { description: "Spring campaign art direction", quantity: 1, rate: 4500 },
      { description: "Photo retouching, images", quantity: 18, rate: 85 },
    ],
    notes: THANKS,
    methods: ["card", "bank"], reminders: true,
    activity: [
      { id: "a2", text: "Sent to sofia@harborandpine.co", when: "Nov 2, 9:12 AM" },
      { id: "a1", text: "Emma Collins created this draft", when: "Oct 30, 5:40 PM" },
    ],
  },
  {
    id: "ns-1045", number: "NS-1045", clientId: "sable", status: "sent",
    issued: iso(2026, 10, 9), termsDays: 30, taxRate: 0,
    lines: [
      { description: "App Store screenshots", quantity: 1, rate: 2400 },
      { description: "Launch film storyboard", quantity: 1, rate: 3600 },
    ],
    notes: THANKS,
    methods: ["card", "bank"], reminders: true,
    activity: [
      { id: "a3", text: "Automatic reminder sent", when: "Nov 9, 9:00 AM" },
      { id: "a2", text: "Mateo Alvarez viewed the invoice", when: "Oct 10, 8:47 AM" },
      { id: "a1", text: "Sent to mateo@sableaudio.com", when: "Oct 9, 2:02 PM" },
    ],
  },
  {
    id: "ns-1044", number: "NS-1044", clientId: "parallax", status: "sent",
    issued: iso(2026, 10, 1), termsDays: 30, taxRate: 0,
    lines: [
      { description: "Series B investor deck", quantity: 1, rate: 5200 },
      { description: "Pitch site design and build", quantity: 1, rate: 7400 },
    ],
    notes: THANKS,
    methods: ["bank"], reminders: false,
    activity: [
      { id: "a2", text: "Nathan Cole viewed the invoice", when: "Oct 3, 6:31 PM" },
      { id: "a1", text: "Sent to nathan@parallaxrobotics.ai", when: "Oct 1, 10:20 AM" },
    ],
  },
  {
    id: "ns-1043", number: "NS-1043", clientId: "arbor", status: "paid",
    issued: iso(2026, 10, 20), termsDays: 15, taxRate: 0.08875,
    lines: [
      { description: "Patient portal wireframes", quantity: 1, rate: 4800 },
      { description: "Accessibility audit", quantity: 1, rate: 2200 },
    ],
    notes: THANKS,
    methods: ["card", "applePay", "googlePay", "bank"], reminders: true,
    paidDay: iso(2026, 11, 3), paidMethod: "card through Stripe",
    activity: [
      { id: "a2", text: "Paid by card through Stripe", when: "Nov 3, 1:14 PM" },
      { id: "a1", text: "Sent to hannah@arborpeds.com", when: "Oct 20, 9:30 AM" },
    ],
  },
  {
    id: "ns-1042", number: "NS-1042", clientId: "lumen", status: "paid",
    issued: iso(2026, 10, 15), termsDays: 30, taxRate: 0.08875,
    lines: [{ description: "Brand audit and positioning", quantity: 1, rate: 3800 }],
    notes: THANKS,
    methods: ["card", "bank"], reminders: true,
    paidDay: iso(2026, 11, 10), paidMethod: "bank transfer",
    activity: [
      { id: "a2", text: "Bank transfer received", when: "Nov 10, 11:02 AM" },
      { id: "a1", text: "Sent to olivia@lumenoptics.com", when: "Oct 15, 4:45 PM" },
    ],
  },
  {
    id: "ns-1041", number: "NS-1041", clientId: "kestrel", status: "paid",
    issued: iso(2026, 10, 2), termsDays: 30, taxRate: 0,
    lines: [{ description: "Discovery sprint", quantity: 1, rate: 8400 }],
    notes: THANKS,
    methods: ["card", "applePay", "googlePay", "bank"], reminders: true,
    paidDay: iso(2026, 10, 28), paidMethod: "card through Stripe",
    activity: [
      { id: "a2", text: "Paid by card through Stripe", when: "Oct 28, 3:16 PM" },
      { id: "a1", text: "Sent to daniel@kestrel.io", when: "Oct 2, 10:00 AM" },
    ],
  },
  {
    id: "ns-1040", number: "NS-1040", clientId: "harbor", status: "paid",
    issued: iso(2026, 9, 28), termsDays: 30, taxRate: 0,
    lines: [{ description: "Autumn lookbook layout", quantity: 1, rate: 3900 }],
    notes: THANKS,
    methods: ["card", "bank"], reminders: true,
    paidDay: iso(2026, 10, 21), paidMethod: "bank transfer",
    activity: [
      { id: "a2", text: "Bank transfer received", when: "Oct 21, 9:40 AM" },
      { id: "a1", text: "Sent to sofia@harborandpine.co", when: "Sep 28, 2:10 PM" },
    ],
  },
  {
    id: "ns-1039", number: "NS-1039", clientId: "cinder", status: "paid",
    issued: iso(2026, 9, 15), termsDays: 30, taxRate: 0,
    lines: [{ description: "Design QA retainer, September", quantity: 1, rate: 2500 }],
    notes: THANKS,
    methods: ["card", "applePay", "googlePay", "bank"], reminders: true,
    paidDay: iso(2026, 10, 9), paidMethod: "card through Stripe",
    activity: [
      { id: "a2", text: "Paid by card through Stripe", when: "Oct 9, 8:55 AM" },
      { id: "a1", text: "Sent to chloe@cinderlabs.dev", when: "Sep 15, 11:30 AM" },
    ],
  },
  {
    id: "ns-1038", number: "NS-1038", clientId: "sable", status: "paid",
    issued: iso(2026, 9, 4), termsDays: 15, taxRate: 0,
    lines: [{ description: "Podcast cover art series", quantity: 6, rate: 350 }],
    notes: THANKS,
    methods: ["bank"], reminders: false,
    paidDay: iso(2026, 9, 17), paidMethod: "check",
    activity: [
      { id: "a2", text: "Check deposited", when: "Sep 17, 4:20 PM" },
      { id: "a1", text: "Sent to mateo@sableaudio.com", when: "Sep 4, 10:10 AM" },
    ],
  },
];
