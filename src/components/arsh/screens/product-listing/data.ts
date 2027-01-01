import type { ChannelId, ListingColor, ListingProduct } from "./types";

export const SAMPLE_COLORS: ListingColor[] = [
  { id: "oat", name: "Oat", swatch: "oklch(82% 0.035 75)" },
  { id: "clay", name: "Clay", swatch: "oklch(58% 0.11 38)" },
  { id: "sage", name: "Sage", swatch: "oklch(66% 0.05 135)" },
  { id: "charcoal", name: "Charcoal", swatch: "oklch(28% 0.005 260)" },
  { id: "chalk", name: "Chalk", swatch: "oklch(93% 0.008 85)" },
];

export const CHANNEL_ORDER: ChannelId[] = ["online", "instagram", "tiktok", "amazon"];

// Sidebar channel counts as shown for the sample catalog.
export const SAMPLE_CHANNEL_COUNTS: Record<ChannelId, number> = {
  online: 12, instagram: 7, tiktok: 5, amazon: 4,
};

export const CHANNEL_SYNC: Record<ChannelId, string> = {
  online: "Live at oakmere.co",
  instagram: "Synced 4 min ago",
  tiktok: "Synced 12 min ago",
  amazon: "1 listing needs review",
};

type Seed = Partial<ListingProduct> &
  Pick<ListingProduct, "id" | "name" | "price" | "sku" | "category" | "sold30" | "channels" | "colors" | "sizes" | "stock">;

const SEEDS: Seed[] = [
  { id: "woven-lounge-chair", name: "Woven lounge chair", price: 340, sku: "OM-SEA-014", category: "Seating", sold30: 18, channels: ["online", "instagram"], colors: ["oat", "charcoal"], sizes: ["M"], stock: { M: 7 }, updated: "Nov 11", sales14: [1, 0, 2, 1, 0, 1, 2, 0, 1, 1, 0, 2, 1, 1], activity: [{ text: "Restocked 4 units", date: "Nov 11" }, { text: "Answered a question about seat height", date: "Nov 8" }] },
  { id: "dome-table-lamp", name: "Dome table lamp", price: 128, sku: "OM-LIG-003", category: "Lighting", sold30: 64, channels: ["online", "instagram", "tiktok", "amazon"], colors: ["oat", "chalk"], sizes: ["M", "L"], stock: { M: 30, L: 23 }, updated: "Nov 10", sales14: [2, 3, 1, 4, 2, 5, 3, 2, 4, 3, 1, 4, 2, 3] },
  { id: "fringed-linen-throw", name: "Fringed linen throw", price: 89, compareAt: 110, sku: "OM-TEX-021", category: "Textiles", sold30: 121, channels: ["online", "instagram", "tiktok"], colors: ["oat", "sage", "clay"], sizes: ["S", "M", "L"], stock: { S: 40, M: 26, L: 12 }, updated: "Nov 12", sales14: [3, 2, 4, 5, 3, 6, 4, 3, 5, 4, 2, 6, 5, 4] },
  { id: "ribbed-carafe-set", name: "Ribbed carafe set", price: 64, sku: "OM-TAB-008", category: "Tableware", sold30: 87, channels: ["online", "amazon"], colors: ["chalk"], sizes: ["S", "M"], stock: { S: 20, M: 28 }, updated: "Nov 9", sales14: [2, 4, 3, 2, 5, 3, 4, 2, 3, 5, 2, 4, 6, 3] },
  { id: "speckled-cups-pair", name: "Speckled cups, pair", price: 42, sku: "OM-TAB-011", category: "Tableware", sold30: 143, channels: ["online", "instagram", "tiktok"], colors: ["clay"], sizes: ["S", "M", "L"], stock: { S: 0, M: 0, L: 0 }, updated: "Nov 12", sales14: [5, 4, 6, 3, 7, 5, 4, 6, 5, 3, 7, 6, 4, 5] },
  { id: "stacking-bowls", name: "Stacking bowls", price: 56, sku: "OM-TAB-012", category: "Tableware", sold30: 52, channels: ["online", "tiktok", "amazon"], colors: ["charcoal"], sizes: ["S", "M", "L"], stock: { S: 10, M: 12, L: 9 }, updated: "Nov 8", sales14: [1, 3, 2, 4, 1, 3, 2, 4, 1, 2, 3, 4, 2, 3] },
  { id: "arch-ceramic-lamp", name: "Arch ceramic lamp", price: 210, sku: "OM-LIG-009", category: "Lighting", sold30: 29, channels: ["online", "instagram"], colors: ["clay", "chalk"], sizes: ["M"], stock: { M: 9 }, badge: "New", updated: "Nov 12", sales14: [1, 2, 0, 2, 1, 3, 1, 2, 0, 2, 1, 3, 2, 1] },
  { id: "reading-armchair", name: "Reading armchair", price: 390, compareAt: 460, sku: "OM-SEA-006", category: "Seating", sold30: 23, channels: ["online", "amazon"], colors: ["oat"], sizes: ["M", "L"], stock: { M: 9, L: 7 }, updated: "Nov 7", sales14: [0, 1, 2, 0, 1, 2, 1, 0, 2, 1, 0, 2, 1, 1] },
  { id: "striped-linen-pillowcases", name: "Striped linen pillowcases", price: 58, sku: "OM-TEX-017", category: "Textiles", sold30: 76, channels: ["online", "instagram", "amazon"], colors: ["oat", "sage", "chalk"], sizes: ["S", "M", "L"], stock: { S: 24, M: 22, L: 16 }, updated: "Nov 6", sales14: [3, 2, 4, 2, 3, 5, 2, 3, 4, 2, 3, 5, 4, 2] },
  { id: "woven-pendant-light", name: "Woven pendant light", price: 175, sku: "OM-LIG-014", category: "Lighting", sold30: 31, channels: ["online", "instagram", "tiktok"], colors: ["oat", "charcoal"], sizes: ["M", "L"], stock: { M: 18, L: 13 }, badge: "New", updated: "Nov 11", sales14: [1, 1, 2, 0, 2, 1, 3, 1, 0, 2, 1, 2, 1, 2] },
  { id: "walnut-writing-desk", name: "Walnut writing desk", price: 940, sku: "OM-FUR-002", category: "Furniture", sold30: 6, channels: ["online"], colors: ["charcoal"], sizes: ["L"], stock: { L: 8 }, updated: "Nov 5", sales14: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0] },
  { id: "round-oak-dining-table", name: "Round oak dining table", price: 1240, sku: "OM-FUR-005", category: "Furniture", sold30: 4, channels: ["online"], colors: ["oat", "chalk"], sizes: ["L"], stock: { L: 3 }, updated: "Nov 4", sales14: [0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1] },
  { id: "cream-boucle-sofa", name: "Cream boucle sofa", price: 1890, sku: "OM-FUR-009", category: "Furniture", sold30: 0, channels: [], colors: ["chalk", "oat"], sizes: ["L"], stock: { L: 4 }, status: "draft", updated: "Nov 3", sales14: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "wine-carafe", name: "Wine carafe", price: 48, sku: "OM-TAB-004", category: "Tableware", sold30: 2, channels: [], colors: ["sage"], sizes: ["M"], stock: { M: 0 }, status: "archived", updated: "Oct 28", sales14: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0] },
];

/** Sample catalog; the demo supplies photography through `products`. */
export const SAMPLE_PRODUCTS: ListingProduct[] = SEEDS.map((s, i) => ({
  detail: s.category ?? "",
  image: "",
  alt: s.name,
  inStock: Object.values(s.stock ?? {}).reduce((a, b) => a + b, 0) > 0,
  status: "active",
  added: SEEDS.length - i,
  rank: i + 1,
  ...s,
}));
