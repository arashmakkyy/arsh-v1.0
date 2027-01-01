export type ProductView = "overview" | "inventory" | "analytics" | "storefront";
export type ProductStatus = "active" | "draft" | "archived";

export interface DetailPhoto {
  src: string;
  alt: string;
}

export interface DetailFinish {
  id: string;
  name: string;
  swatch: string;
  images: DetailPhoto[];
}

export interface DetailSize {
  id: string;
  name: string;
  price: number;
  note?: string;
  soldOutIn?: string[];
}

export interface DetailProduct {
  id: string;
  name: string;
  collection: string;
  summary: string;
  finishes: DetailFinish[];
  sizes: DetailSize[];
  rating: number;
  reviewCount: number;
  distribution: [number, number, number, number, number];
  shipping: { title: string; text: string }[];
  sections: { id: string; title: string; body: string }[];
}

export interface DetailChannel {
  id: string;
  name: string;
  detail: string;
  listed: boolean;
}

export interface DetailOrder {
  id: string;
  customer: string;
  item: string;
  total: number;
  when: string;
  refunded?: boolean;
  hue: number;
}

export interface DetailHistoryEntry {
  id: string;
  actor: string;
  text: string;
  when: string;
  hue: number;
}

export interface DetailInsights {
  sku?: string;
  vendor?: string;
  type?: string;
  tags?: string[];
  status?: ProductStatus;
  locations?: { id: string; name: string }[];
  /** Units per variant id, then per location id. */
  stock?: Record<string, Record<string, number>>;
  committed?: Record<string, number>;
  sold30?: Record<string, number>;
  cost?: Record<string, number>;
  compareAt?: Record<string, number | null>;
  barcodes?: Record<string, string>;
  channels?: DetailChannel[];
  dailyRevenue?: number[];
  traffic?: { id: string; name: string; visits: number; orders: number }[];
  orders?: DetailOrder[];
  history?: DetailHistoryEntry[];
  transfer?: { id: string; from: string; to: string; lines: string; units: number; expected: string } | null;
  savedNote?: string;
}

export interface DetailRecentProduct {
  id: string;
  name: string;
  image: string;
  status: ProductStatus;
  available?: number;
}

export interface DetailSelection {
  finishId: string;
  sizeId: string;
  quantity: number;
}

export interface DetailDraft {
  title: string;
  description: string;
  status: ProductStatus;
  tags: string[];
  channels: Record<string, boolean>;
  photoOrder: string[];
  prices: Record<string, number>;
  compareAt: Record<string, number | null>;
  cost: Record<string, number>;
  sku: Record<string, string>;
  barcode: Record<string, string>;
  trackQuantity: boolean;
  sellWhenOutOfStock: boolean;
}

export interface ProductDetailProps {
  product?: DetailProduct;
  insights?: DetailInsights;
  defaultFinish?: string;
  defaultSize?: string;
  defaultView?: ProductView;
  onSave?: (draft: DetailDraft) => void | Promise<void>;
  onStockChange?: (variant: string, location: string, units: number) => void;
  onAddToCart?: (selection: DetailSelection) => void | Promise<void>;
  onNotify?: (selection: DetailSelection) => void;
  onWishlistChange?: (saved: boolean) => void;
  defaultCartCount?: number;
  maxQuantity?: number;
  storeName?: string;
  recentProducts?: DetailRecentProduct[];
  currency?: string;
  locale?: string;
  className?: string;
}
