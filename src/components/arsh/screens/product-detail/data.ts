import type { DetailInsights, DetailProduct, DetailRecentProduct } from "./types";

/** Deterministic placeholder photo used until the host passes real images. */
export function lampPhoto(base: string, wall: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><rect width="800" height="800" fill="${wall}"/><rect y="660" width="800" height="140" fill="oklch(32% 0.05 55)"/><path d="M210 120h380l24 300H186z" fill="oklch(89% 0.03 85)"/><rect x="392" y="420" width="16" height="42" fill="oklch(66% 0.09 80)"/><path d="M268 700V560a132 132 0 0 1 264 0v140h-84V572a48 48 0 0 0-96 0v128z" fill="${base}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const clay = lampPhoto("oklch(48.5% 0.145 37)", "oklch(38% 0.04 235)");
const oat = lampPhoto("oklch(83% 0.045 85)", "oklch(38% 0.04 235)");
const charcoal = lampPhoto("oklch(30% 0.01 60)", "oklch(35% 0.03 235)");

export const SAMPLE_PRODUCT: DetailProduct = {
  id: "arch-ceramic-lamp",
  name: "Arch ceramic lamp",
  collection: "Lighting",
  summary: "Hand-thrown stoneware with a natural linen shade.",
  finishes: [
    {
      id: "clay",
      name: "Clay",
      swatch: "oklch(48.5% 0.145 37)",
      images: [
        { src: clay, alt: "Arch lamp in clay with a linen shade" },
        { src: clay, alt: "Clay lamp on a walnut nightstand" },
        { src: clay, alt: "Detail of the clay stoneware base" },
      ],
    },
    {
      id: "oat",
      name: "Oat",
      swatch: "oklch(82% 0.045 85)",
      images: [
        { src: oat, alt: "Arch lamp in oat with a linen shade" },
        { src: oat, alt: "Oat lamp on a walnut nightstand" },
        { src: oat, alt: "Detail of the oat stoneware base" },
      ],
    },
    {
      id: "charcoal",
      name: "Charcoal",
      swatch: "oklch(28% 0.01 60)",
      images: [
        { src: charcoal, alt: "Arch lamp in charcoal with a linen shade" },
        { src: charcoal, alt: "Charcoal lamp on a walnut nightstand" },
        { src: charcoal, alt: "Detail of the charcoal stoneware base" },
      ],
    },
  ],
  sizes: [
    { id: "small", name: "Small", price: 180, note: "38 cm tall" },
    { id: "large", name: "Large", price: 240, note: "52 cm tall", soldOutIn: ["charcoal"] },
  ],
  rating: 4.7,
  reviewCount: 128,
  distribution: [96, 21, 7, 3, 1],
  shipping: [
    { title: "Free delivery", text: "Arrives Nov 17 to Nov 19" },
    { title: "30 day returns", text: "Free pickup from your door" },
    { title: "Two year warranty", text: "Covers the wiring and the base" },
  ],
  sections: [
    {
      id: "details",
      title: "Details",
      body: "Each base is thrown and glazed by hand in Porto, so the glaze pools a little differently on every lamp.\n\nDimmable E27 socket, 2 m braided cable with an inline switch.",
    },
    {
      id: "materials",
      title: "Materials and dimensions",
      body: "Stoneware base, natural linen shade, brass stem. Small is 38 cm tall with a 30 cm shade; Large is 52 cm tall with a 40 cm shade.",
    },
    {
      id: "care",
      title: "Care",
      body: "Wipe the base with a soft dry cloth. Vacuum the shade on low, or roll it gently with a lint roller.",
    },
  ],
};

export const SAMPLE_INSIGHTS: DetailInsights = {
  sku: "FH-LGT-021",
  vendor: "Atelier Barro",
  type: "Table lamp",
  tags: ["Handmade", "Stoneware", "Holiday 2026"],
  status: "active",
  locations: [
    { id: "porto", name: "Porto studio" },
    { id: "brooklyn", name: "Brooklyn warehouse" },
  ],
  stock: {
    "clay-small": { porto: 14, brooklyn: 22 },
    "clay-large": { porto: 6, brooklyn: 3 },
    "oat-small": { porto: 8, brooklyn: 11 },
    "oat-large": { porto: 2, brooklyn: 0 },
    "charcoal-small": { porto: 5, brooklyn: 4 },
    "charcoal-large": { porto: 0, brooklyn: 0 },
  },
  committed: {
    "clay-small": 3,
    "clay-large": 1,
    "oat-small": 2,
    "oat-large": 1,
    "charcoal-small": 2,
    "charcoal-large": 0,
  },
  sold30: {
    "clay-small": 37,
    "clay-large": 14,
    "oat-small": 21,
    "oat-large": 11,
    "charcoal-small": 13,
    "charcoal-large": 6,
  },
  cost: { small: 64, large: 86 },
  compareAt: {},
  barcodes: {
    "clay-small": "5601234500127",
    "clay-large": "5601234500134",
    "oat-small": "5601234500141",
    "oat-large": "5601234500158",
    "charcoal-small": "5601234500165",
    "charcoal-large": "5601234500172",
  },
  channels: [
    { id: "online", name: "Online store", detail: "fernhill.co", listed: true },
    { id: "instagram", name: "Instagram", detail: "Shop tab and tagged posts", listed: true },
    { id: "tiktok", name: "TikTok Shop", detail: "Not listed", listed: false },
    { id: "amazon", name: "Amazon", detail: "Not listed", listed: false },
  ],
  dailyRevenue: [
    890, 590, 590, 390, 390, 590, 590, 790, 1000, 1000, 590, 200, 390, 590, 590, 590, 1000, 1000,
    590, 790, 390, 590, 590, 1000, 790, 590, 590, 790, 790, 950,
  ],
  traffic: [
    { id: "instagram", name: "Instagram", visits: 3412, orders: 27 },
    { id: "google", name: "Google search", visits: 2286, orders: 21 },
    { id: "direct", name: "Direct", visits: 1388, orders: 14 },
    { id: "tiktok", name: "TikTok", visits: 1540, orders: 9 },
    { id: "newsletter", name: "Newsletter", visits: 1214, orders: 8 },
  ],
  orders: [
    { id: "F-10482", customer: "Hannah Walsh", item: "Clay, Small", total: 180, when: "Nov 11, 4:12 pm", hue: 165 },
    { id: "F-10479", customer: "Daniel Kim", item: "Oat, Large", total: 240, when: "Nov 11, 9:40 am", hue: 255 },
    { id: "F-10471", customer: "Ava Mitchell", item: "Clay, Large × 2", total: 480, when: "Nov 10, 6:05 pm", hue: 230 },
    { id: "F-10466", customer: "Jordan Reyes", item: "Charcoal, Small", total: 180, when: "Nov 10, 11:18 am", hue: 330 },
    { id: "F-10458", customer: "Olivia Bennett", item: "Oat, Small", total: 180, when: "Nov 9, 2:31 pm", refunded: true, hue: 285 },
  ],
  history: [
    { id: "h1", actor: "Sofia Ramirez", text: "changed the price of Large to $240", when: "Nov 11, 3:20 pm", hue: 255 },
    { id: "h2", actor: "Mateo Alvarez", text: "received transfer T-0188, 18 units at Brooklyn warehouse", when: "Nov 8, 10:45 am", hue: 200 },
    { id: "h3", actor: "Chloe Nguyen", text: "added 2 photos of the Oat finish", when: "Nov 6, 1:10 pm", hue: 20 },
    { id: "h4", actor: "Sofia Ramirez", text: "listed the lamp on Instagram", when: "Oct 29, 9:30 am", hue: 255 },
  ],
  transfer: {
    id: "T-0193",
    from: "Atelier Barro",
    to: "Brooklyn warehouse",
    lines: "Oat, Large, 12 · Charcoal, Large, 8",
    units: 20,
    expected: "Nov 18",
  },
  savedNote: "Saved, updated Nov 11",
};

export const SAMPLE_RECENT: DetailRecentProduct[] = [
  { id: "dome", name: "Dome table lamp", image: oat, status: "active", available: 24 },
  { id: "pendant", name: "Rattan pendant", image: clay, status: "active", available: 12 },
  { id: "lounge", name: "Oak lounge chair", image: charcoal, status: "active", available: 3 },
  { id: "throw", name: "Washed linen throw", image: oat, status: "draft" },
  { id: "cups", name: "Speckled cup set", image: clay, status: "active", available: 0 },
];
