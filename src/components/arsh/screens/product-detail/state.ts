import { useCallback, useMemo, useRef, useState } from "react";
import { SAMPLE_INSIGHTS, SAMPLE_PRODUCT, SAMPLE_RECENT } from "./data";
import { DEFAULT_LABELS } from "./labels";
import type {
  DetailDraft,
  DetailHistoryEntry,
  ProductDetailProps,
  ProductStatus,
  ProductView,
} from "./types";
import type { StockState } from "./ui";

export interface Variant {
  id: string;
  finishId: string;
  sizeId: string;
  name: string;
  sku: string;
  image: string;
  price: number;
  available: number;
  onHand: number;
  committed: number;
  sold30: number;
  state: StockState;
}

export function useProductDetail(props: ProductDetailProps) {
  const product = props.product ?? SAMPLE_PRODUCT;
  const insights = props.insights ?? SAMPLE_INSIGHTS;
  const labels = DEFAULT_LABELS;
  const storeName = props.storeName ?? "Fernhill";
  const locations = insights.locations ?? SAMPLE_INSIGHTS.locations!;
  const channels0 = insights.channels ?? SAMPLE_INSIGHTS.channels!;

  const [view, setView] = useState<ProductView>(props.defaultView ?? "overview");
  const [collapsed, setCollapsed] = useState(true);
  const [navOpen, setNavOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [finishId, setFinishId] = useState(props.defaultFinish ?? product.finishes[0]!.id);
  const [sizeId, setSizeId] = useState(props.defaultSize ?? product.sizes[0]!.id);
  const [title, setTitle] = useState(product.name);
  const [description, setDescription] = useState(product.summary);
  const [status, setStatus] = useState<ProductStatus>(insights.status ?? "active");
  const [tags, setTags] = useState<string[]>(insights.tags ?? []);
  const [channels, setChannels] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(channels0.map((c) => [c.id, c.listed])),
  );
  const [stock, setStock] = useState<Record<string, Record<string, number>>>(() => {
    const base: Record<string, Record<string, number>> = {};
    for (const finish of product.finishes) {
      for (const size of product.sizes) {
        const id = `${finish.id}-${size.id}`;
        base[id] =
          insights.stock?.[id] ??
          Object.fromEntries(
            locations.map((loc) => [loc.id, size.soldOutIn?.includes(finish.id) ? 0 : 6]),
          );
      }
    }
    return base;
  });
  const [prices, setPrices] = useState<Record<string, number>>(() =>
    Object.fromEntries(product.sizes.map((s) => [s.id, s.price])),
  );
  const [compareAt, setCompareAt] = useState<Record<string, number | null>>(
    () => insights.compareAt ?? {},
  );
  const [cost, setCost] = useState<Record<string, number>>(() => insights.cost ?? {});
  const [sku, setSku] = useState<Record<string, string>>({});
  const [barcode, setBarcode] = useState<Record<string, string>>(() => insights.barcodes ?? {});
  const [trackQuantity, setTrackQuantity] = useState(true);
  const [sellWhenOut, setSellWhenOut] = useState(false);
  const [photoOrder, setPhotoOrder] = useState<string[]>(() => {
    const firsts = product.finishes.map((f) => f.images[0]?.src).filter(Boolean) as string[];
    const rest = product.finishes.flatMap((f) => f.images.slice(1).map((img) => img.src));
    return [...new Set([...firsts, ...rest])];
  });
  const [removedPhotos, setRemovedPhotos] = useState<Set<string>>(new Set());
  const [finishFilter, setFinishFilter] = useState("all");
  const [lowOnly, setLowOnly] = useState(false);
  const [range, setRange] = useState("30");
  const [metric, setMetric] = useState("revenue");
  const [transferReceived, setTransferReceived] = useState(false);
  const [history, setHistory] = useState<DetailHistoryEntry[]>(insights.history ?? []);
  const [quantity, setQuantity] = useState(1);
  const [cartCount, setCartCount] = useState(props.defaultCartCount ?? 0);
  const [wishlist, setWishlist] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const touch = useCallback(() => {
    setDirty(true);
    setSaveState("idle");
  }, []);

  const variantId = `${finishId}-${sizeId}`;

  const variants = useMemo<Variant[]>(() => {
    const out: Variant[] = [];
    for (const finish of product.finishes) {
      for (const size of product.sizes) {
        const id = `${finish.id}-${size.id}`;
        const perLocation = stock[id] ?? {};
        const onHand = locations.reduce((sum, loc) => sum + (perLocation[loc.id] ?? 0), 0);
        const committed = insights.committed?.[id] ?? 0;
        const available = Math.max(0, onHand - committed);
        const state: StockState =
          available === 0 ? (sellWhenOut ? "backorder" : "out") : available <= 2 ? "low" : "in";
        out.push({
          id,
          finishId: finish.id,
          sizeId: size.id,
          name: `${finish.name}, ${size.name}`,
          sku:
            sku[id] ??
            `${insights.sku ?? "SKU"}-${finish.id.slice(0, 2).toUpperCase()}-${size.id[0]!.toUpperCase()}`,
          image: finish.images[0]?.src ?? "",
          price: prices[size.id] ?? size.price,
          available,
          onHand,
          committed,
          sold30: insights.sold30?.[id] ?? 0,
          state,
        });
      }
    }
    return out;
  }, [product, stock, locations, insights, prices, sku, sellWhenOut]);

  const selected = variants.find((v) => v.id === variantId) ?? variants[0]!;
  const finish = product.finishes.find((f) => f.id === finishId) ?? product.finishes[0]!;
  const size = product.sizes.find((s) => s.id === sizeId) ?? product.sizes[0]!;

  const selectVariant = useCallback((id: string) => {
    const [f, s] = id.split(/-(?=[^-]*$)/);
    if (f) setFinishId(f);
    if (s) setSizeId(s);
    setPhotoIndex(0);
  }, []);

  const stepVariant = useCallback(
    (delta: number) => {
      const index = variants.findIndex((v) => v.id === variantId);
      const next = variants[Math.max(0, Math.min(variants.length - 1, index + delta))];
      if (next) selectVariant(next.id);
    },
    [variants, variantId, selectVariant],
  );

  const changeStock = useCallback(
    (id: string, locationId: string, units: number) => {
      setStock((prev) => ({ ...prev, [id]: { ...prev[id], [locationId]: units } }));
      props.onStockChange?.(id, locationId, units);
      const location = locations.find((l) => l.id === locationId);
      const variant = variants.find((v) => v.id === id);
      setHistory((prev) => [
        {
          id: `h-${Date.now()}`,
          actor: "Sofia Ramirez",
          text: `set ${variant?.name ?? id} to ${units} at ${location?.name ?? locationId}`,
          when: "Just now",
          hue: 255,
        },
        ...prev,
      ]);
    },
    [locations, variants, props],
  );

  const save = useCallback(async () => {
    const draft: DetailDraft = {
      title,
      description,
      status,
      tags,
      channels,
      photoOrder: photoOrder.filter((src) => !removedPhotos.has(src)),
      prices,
      compareAt,
      cost,
      sku: Object.fromEntries(variants.map((v) => [v.id, v.sku])),
      barcode,
      trackQuantity,
      sellWhenOutOfStock: sellWhenOut,
    };
    setSaveState("saving");
    try {
      if (props.onSave) await props.onSave(draft);
      else await new Promise((resolve) => setTimeout(resolve, 700));
      setSaveState("saved");
      setDirty(false);
      showToast(labels.saved);
    } catch {
      setSaveState("error");
      showToast(labels.saveFailed);
    }
  }, [title, description, status, tags, channels, photoOrder, removedPhotos, prices, compareAt, cost, variants, barcode, trackQuantity, sellWhenOut, props, labels, showToast]);

  const recent = props.recentProducts ?? SAMPLE_RECENT;
  const totalAvailable = variants.reduce((sum, v) => sum + v.available, 0);
  const totalOnHand = variants.reduce((sum, v) => sum + v.onHand, 0);
  const totalCommitted = variants.reduce((sum, v) => sum + v.committed, 0);
  const totalSold = variants.reduce((sum, v) => sum + v.sold30, 0);

  return {
    props, product, insights, labels, storeName, locations, channels0,
    view, setView, collapsed, setCollapsed, navOpen, setNavOpen,
    panelOpen, setPanelOpen, sheetOpen, setSheetOpen, finishId, setFinishId, sizeId, setSizeId,
    title, setTitle, description, setDescription, status, setStatus,
    tags, setTags, channels, setChannels, stock, prices, setPrices,
    compareAt, setCompareAt, cost, setCost, sku, setSku, barcode, setBarcode,
    trackQuantity, setTrackQuantity, sellWhenOut, setSellWhenOut,
    photoOrder, setPhotoOrder, removedPhotos, setRemovedPhotos,
    finishFilter, setFinishFilter, lowOnly, setLowOnly, range, setRange,
    metric, setMetric, transferReceived, setTransferReceived, history,
    quantity, setQuantity, cartCount, setCartCount, wishlist, setWishlist,
    photoIndex, setPhotoIndex, saveState, dirty, toast, showToast, touch,
    variants, selected, finish, size, variantId, selectVariant, stepVariant,
    changeStock, save, recent, totalAvailable, totalOnHand, totalCommitted, totalSold,
  };
}

export type ProductModel = ReturnType<typeof useProductDetail>;

export function money(value: number, currency = "USD", locale = "en-US"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}
