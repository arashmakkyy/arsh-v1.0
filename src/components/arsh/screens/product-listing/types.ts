import type { ListingLabels } from "./labels";

export type ChannelId = "online" | "instagram" | "tiktok" | "amazon";
export type ProductStatus = "active" | "draft" | "archived";
export type SortId = "featured" | "best-selling" | "newest" | "stock-asc" | "price-asc" | "price-desc";
export type ViewId = "grid" | "list";
export type StatusFilter = "all" | "active" | "draft" | "low" | "archived";

export interface ListingActivity {
  text: string;
  date: string;
}

export interface ListingProduct {
  id: string;
  name: string;
  detail: string;
  /** Whole currency units. */
  price: number;
  /** Struck through beside the sale price. */
  compareAt?: number;
  /** Empty string renders the placeholder. */
  image: string;
  alt: string;
  hoverImage?: string;
  colors: string[];
  sizes: string[];
  inStock: boolean;
  /** Units per size; total <= 10 counts as low stock. */
  stock?: Record<string, number>;
  status?: ProductStatus;
  sku?: string;
  category?: string;
  sold30?: number;
  sales14?: number[];
  channels?: ChannelId[];
  badge?: string;
  updated?: string;
  activity?: ListingActivity[];
  added: number;
  rank: number;
}

export interface ListingColor {
  id: string;
  name: string;
  swatch: string;
}

export interface ProductListingProps {
  products?: ListingProduct[];
  /** Sidebar channel counts; derived from products when omitted. */
  channelCounts?: Partial<Record<ChannelId, number>>;
  colors?: ListingColor[];
  sizes?: string[];
  defaultSort?: SortId;
  defaultView?: ViewId;
  onProductChange?: (product: ListingProduct) => void;
  storeName?: string;
  title?: string;
  currency?: string;
  locale?: string;
  labels?: Partial<ListingLabels>;
  className?: string;
}
