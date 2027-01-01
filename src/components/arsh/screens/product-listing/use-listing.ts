import { useEffect, useMemo, useRef, useState } from "react";
import { CHANNEL_ORDER, SAMPLE_COLORS, SAMPLE_PRODUCTS } from "./data";
import { DEFAULT_LABELS } from "./labels";
import { EMPTY_FILTERS, filterCount, type FilterState } from "./menus";
import type { Scope } from "./sidebar";
import type { ChannelId, ListingProduct, ProductListingProps, SortId, StatusFilter, ViewId } from "./types";
import { money as fmtMoney, stockState, totalStock } from "./ui";

export const PAGE_SIZE = 6;
export interface Toast { message: string; undo?: () => void }

export function useListing(props: ProductListingProps) {
  const L = { ...DEFAULT_LABELS, ...props.labels };
  const locale = props.locale ?? "en-US";
  const currency = props.currency ?? "USD";
  const colors = props.colors ?? SAMPLE_COLORS;
  const sizeOptions = props.sizes ?? ["S", "M", "L"];
  const money = (n: number) => fmtMoney(n, currency, locale);

  const [products, setProducts] = useState<ListingProduct[]>(props.products ?? SAMPLE_PRODUCTS);
  const [scope, setScope] = useState<Scope>({ kind: "products" });
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortId>(props.defaultSort ?? "featured");
  const [view, setView] = useState<ViewId>(props.defaultView ?? "grid");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [navSheet, setNavSheet] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [width, setWidth] = useState(1440);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const lastSelected = useRef<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { if (props.products) setProducts(props.products); }, [props.products]);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const compact = width < 900;
  const panelSheet = width < 1080;

  const showToast = (t: Toast) => {
    setToast(t);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 6000);
  };

  const updateProduct = (next: ListingProduct) => {
    setProducts((prev) => prev.map((p) => (p.id === next.id ? next : p)));
    props.onProductChange?.(next);
  };

  const collections = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) if (p.category) map.set(p.category, (map.get(p.category) ?? 0) + 1);
    return [...map.entries()].map(([name, count]) => ({ name, count }));
  }, [products]);

  const channelCounts = useMemo(() => {
    const counts = Object.fromEntries(CHANNEL_ORDER.map((c) => [c, 0])) as Record<ChannelId, number>;
    for (const p of products)
      if ((p.status ?? "active") === "active")
        for (const c of p.channels ?? ["online"]) counts[c] += 1;
    return { ...counts, ...props.channelCounts };
  }, [products, props.channelCounts]);

  const inventoryCount = products.filter((p) => totalStock(p) <= 10 && p.status !== "archived").length;


  const priceBounds = useMemo<[number, number]>(() => {
    const prices = products.map((p) => p.price);
    return [Math.min(...prices, 40), Math.max(...prices, 40)];
  }, [products]);

  const visible = useMemo(() => {
    let items = [...products];
    if (scope.kind === "channel")
      items = items.filter((p) => (p.status ?? "active") === "active" && (p.channels ?? ["online"]).includes(scope.channel));
    const q = query.trim().toLowerCase();
    if (q) items = items.filter((p) => p.name.toLowerCase().includes(q) || (p.sku ?? "").toLowerCase().includes(q));
    if (status === "active") items = items.filter((p) => (p.status ?? "active") === "active");
    if (status === "draft") items = items.filter((p) => p.status === "draft");
    if (status === "archived") items = items.filter((p) => p.status === "archived");
    if (status === "low") items = items.filter((p) => stockState(p) !== "in");
    if (filters.collections.length) items = items.filter((p) => p.category && filters.collections.includes(p.category));
    if (filters.colors.length) items = items.filter((p) => p.colors.some((c) => filters.colors.includes(c)));
    if (filters.sizes.length) items = items.filter((p) => p.sizes.some((s) => filters.sizes.includes(s)));
    if (filters.price) items = items.filter((p) => p.price >= filters.price![0] && p.price <= filters.price![1]);
    const by: Record<SortId, (a: ListingProduct, b: ListingProduct) => number> = {
      featured: (a, b) => a.rank - b.rank,
      "best-selling": (a, b) => (b.sold30 ?? 0) - (a.sold30 ?? 0),
      newest: (a, b) => b.added - a.added,
      "stock-asc": (a, b) => totalStock(a) - totalStock(b),
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
    };
    return items.sort(by[sort]);
  }, [products, scope, query, status, filters, sort]);

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageItems = view === "grid" ? visible.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE) : visible;
  const activeIndex = activeId ? visible.findIndex((p) => p.id === activeId) : -1;
  const active = activeIndex >= 0 ? visible[activeIndex] : null;
  const filtering = query.trim() !== "" || status !== "all" || filterCount(filters) > 0;

  const resetPage = () => setPage(0);
  const clearAll = () => { setQuery(""); setStatus("all"); setFilters(EMPTY_FILTERS); resetPage(); };

  const applyScope = (s: Scope) => {
    setScope(s);
    setNavSheet(false);
    resetPage();
    if (s.kind === "inventory") { setSort("stock-asc"); setView("list"); }
    if (s.kind === "products") { setSort(props.defaultSort ?? "featured"); }
  };

  const toggleSelect = (item: ListingProduct, shift: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (shift && lastSelected.current) {
        const ids = visible.map((p) => p.id);
        const a = ids.indexOf(lastSelected.current);
        const b = ids.indexOf(item.id);
        if (a >= 0 && b >= 0) ids.slice(Math.min(a, b), Math.max(a, b) + 1).forEach((id) => next.add(id));
      } else if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
    lastSelected.current = item.id;
  };

  const openProduct = (item: ListingProduct, e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey) { toggleSelect(item, false); return; }
    if (e.shiftKey) { toggleSelect(item, true); return; }
    setActiveId((v) => (v === item.id && !panelSheet ? null : item.id));
  };

  const bulkSetStatus = (next: "active" | "draft" | "archived", label: string) => {
    const before = products;
    setProducts((prev) => prev.map((p) => selected.has(p.id)
      ? { ...p, status: next, channels: next === "active" ? (p.channels?.length ? p.channels : ["online" as ChannelId]) : [] }
      : p));
    showToast({ message: label, undo: () => setProducts(before) });
    setSelected(new Set());
  };

  const addProduct = () => {
    const n = products.length + 1;
    const draft: ListingProduct = {
      id: `untitled-${n}`, name: L.untitledProduct, detail: L.uncategorized, price: 50,
      image: "", alt: L.untitledProduct, colors: [], sizes: ["M"], inStock: false,
      stock: { M: 0 }, status: "draft", sku: `OM-NEW-${String(n).padStart(3, "0")}`,
      category: L.uncategorized, sold30: 0, sales14: Array(14).fill(0), channels: [],
      updated: "Nov 12", added: Math.max(...products.map((p) => p.added), 0) + 1,
      rank: Math.max(...products.map((p) => p.rank), 0) + 1,
    };
    setProducts((prev) => [...prev, draft]);
    showToast({ message: L.draftCreated, undo: () => setProducts((prev) => prev.filter((p) => p.id !== draft.id)) });
  };

  const exportCsv = () => {
    const rows = [["Name", "SKU", "Price", "Stock", "Status", "Sold (30 days)"],
      ...visible.map((p) => [p.name, p.sku ?? "", String(p.price), String(totalStock(p)), p.status ?? "active", String(p.sold30 ?? 0)])];
    const blob = new Blob([rows.map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "products.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const reorder = (id: string, dir: -1 | 1) => {
    const ids = [...products].sort((a, b) => a.rank - b.rank).map((p) => p.id);
    const i = ids.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= ids.length) return;
    const tmp = ids[i]!; ids[i] = ids[j]!; ids[j] = tmp;
    setProducts((prev) => prev.map((p) => ({ ...p, rank: ids.indexOf(p.id) + 1 })));
  };

  const dragReorder = (fromId: string, toId: string) => {
    if (!fromId || fromId === toId) return;
    const ids = [...products].sort((a, b) => a.rank - b.rank).map((p) => p.id);
    const from = ids.indexOf(fromId);
    const to = ids.indexOf(toId);
    if (from < 0 || to < 0) return;
    ids.splice(to, 0, ids.splice(from, 1)[0]!);
    setProducts((prev) => prev.map((p) => ({ ...p, rank: ids.indexOf(p.id) + 1 })));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
      if (e.key === "/" && !typing) { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === "Escape") {
        if (query) setQuery("");
        else if (selected.size) setSelected(new Set());
        else if (activeId) setActiveId(null);
        else if (navSheet) setNavSheet(false);
      }
      if (typing) return;
      if ((e.key === "j" || e.key === "k") && activeIndex >= 0) {
        const next = visible[activeIndex + (e.key === "j" ? 1 : -1)];
        if (next) setActiveId(next.id);
      }
      if (e.key.toLowerCase() === "x") {
        const id = (document.activeElement as HTMLElement)?.dataset?.productId;
        const item = visible.find((p) => p.id === id);
        if (item) toggleSelect(item, false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return {
    L, colors, sizeOptions, money, products, scope, query, setQuery, status, setStatus,
    filters, setFilters, sort, setSort, view, setView, page, setPage, selected, setSelected,
    activeId, setActiveId, collapsed, setCollapsed, navSheet, setNavSheet, toast, setToast,
    rootRef, searchRef, compact, panelSheet, showToast, updateProduct, collections,
    channelCounts, inventoryCount, priceBounds, visible, pageCount, safePage,
    pageItems, activeIndex, active, filtering, resetPage, clearAll, applyScope, toggleSelect,
    openProduct, bulkSetStatus, addProduct, exportCsv, reorder, dragReorder,
  };
}
