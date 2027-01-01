import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Box, ChevronRight, Eye, Menu, PanelRight } from "lucide-react";
import { useEffect } from "react";
import { Analytics } from "./analytics";
import { focusRing, iconButton, outlineButton, primaryButton, scrollArea } from "./classes";
import { Inventory } from "./inventory";
import { motionTokens, pickTransition } from "./motion";
import { Overview } from "./overview";
import { VariantPanel } from "./panel";
import { Sidebar } from "./sidebar";
import { useProductDetail } from "./state";
import { Storefront } from "./storefront";
import type { ProductDetailProps, ProductView } from "./types";

export function ProductDetail(props: ProductDetailProps) {
  const model = useProductDetail(props);
  const { labels } = model;
  const reduce = useReducedMotion();
  const storefront = model.view === "storefront";
  const tabs: { id: ProductView; label: string }[] = [
    { id: "overview", label: labels.overview },
    { id: "inventory", label: labels.inventory },
    { id: "analytics", label: labels.analytics },
    { id: "storefront", label: labels.storefront },
  ];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing =
        target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void model.save();
      } else if (!typing && e.key.toLowerCase() === "j") {
        model.stepVariant(1);
      } else if (!typing && e.key.toLowerCase() === "k") {
        model.stepVariant(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [model]);

  return (
    <div
      className={`flex h-full min-h-0 w-full bg-surface-muted font-sans text-foreground antialiased dark:bg-background ${
        props.className ?? ""
      }`}
    >
      <Sidebar model={model} />

      <main className="relative m-0 flex min-w-0 flex-1 flex-col overflow-hidden bg-surface min-[900px]:my-2 min-[900px]:me-2 min-[900px]:rounded-2xl min-[900px]:border min-[900px]:border-border min-[900px]:shadow-resting">
        <header className="flex shrink-0 items-center gap-2 border-b border-border-subtle px-4 py-1.5 min-[900px]:h-[70px] min-[900px]:border-b-0 min-[900px]:px-10 min-[900px]:py-0">
          <button
            type="button"
            aria-label={labels.openNavigation}
            onClick={() => model.setNavOpen(true)}
            className={`${iconButton} min-[900px]:hidden`}
          >
            <Menu className="size-4" strokeWidth={1.6} aria-hidden />
          </button>
          <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-1.5">
            <button
              type="button"
              className={`hidden shrink-0 rounded-[14px] px-0 py-1 text-sm text-foreground hover:bg-surface-muted min-[700px]:block ${focusRing}`}
            >
              <bdi dir="ltr">{model.storeName}</bdi>
            </button>
            <ChevronRight
              className="hidden size-3.5 shrink-0 text-muted rtl:-scale-x-100 min-[700px]:block"
              strokeWidth={1.6}
              aria-hidden
            />
            {storefront ? (
              <span className="truncate font-[family-name:var(--font-display)] text-xl font-medium leading-[26px] tracking-[-0.02em] text-foreground">
                <bdi dir="ltr">{model.product.collection}</bdi>
              </span>
            ) : (
              <>
                <button
                  type="button"
                  className={`hidden shrink-0 rounded-[14px] px-0 py-1 text-sm text-foreground hover:bg-surface-muted min-[700px]:block ${focusRing}`}
                >
                  {labels.products}
                </button>
                <ChevronRight
                  className="hidden size-3.5 shrink-0 text-muted rtl:-scale-x-100 min-[700px]:block"
                  strokeWidth={1.6}
                  aria-hidden
                />
                <h1 className="min-w-0 truncate font-[family-name:var(--font-display)] text-xl font-medium leading-[26px] tracking-[-0.02em] text-foreground max-[699px]:whitespace-normal">
                  <bdi dir="ltr">{model.title}</bdi>
                </h1>
                <span className="hidden shrink-0 text-xs text-muted min-[1080px]:block">
                  <bdi dir="ltr">{model.insights.savedNote ?? ""}</bdi>
                </span>
              </>
            )}
          </nav>
          {storefront ? (
            <button
              type="button"
              onClick={() => model.setView("overview")}
              className={`${outlineButton} ${focusRing}`}
            >
              <Box className="size-4" strokeWidth={1.6} aria-hidden />
              {labels.editProduct}
            </button>
          ) : (
            <>
              <button
                type="button"
                aria-label={labels.previewInStore}
                onClick={() => model.setView("storefront")}
                className={`${outlineButton} ${focusRing} max-[699px]:size-11 max-[699px]:justify-center max-[699px]:rounded-[16px] max-[699px]:px-0`}
              >
                <Eye className="size-4" strokeWidth={1.6} aria-hidden />
                <span className="max-[699px]:hidden">{labels.preview}</span>
              </button>
              <button
                type="button"
                disabled={model.saveState === "saving"}
                onClick={() => void model.save()}
                className={`${primaryButton} ${focusRing} justify-center max-[699px]:h-11 max-[699px]:rounded-[16px] min-[700px]:min-w-[88px] ${
                  model.dirty ? "" : "opacity-60"
                }`}
              >
                {model.saveState === "saving"
                  ? labels.saving
                  : model.saveState === "saved" && !model.dirty
                    ? labels.saved
                    : labels.save}
              </button>
              <button
                type="button"
                aria-label={model.panelOpen ? labels.hideVariant : labels.showVariant}
                aria-pressed={model.panelOpen}
                onClick={() => { model.setPanelOpen(!model.panelOpen); model.setSheetOpen(!model.panelOpen); }}
                className={`${iconButton} ${focusRing} ${
                  model.panelOpen ? "bg-accent/[0.09] text-accent max-[699px]:bg-transparent max-[699px]:text-secondary" : ""
                }`}
              >
                <PanelRight className="size-4 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
              </button>
            </>
          )}
        </header>

        {!storefront ? (
          <div className="shrink-0 px-4 pt-3 max-[699px]:pt-[6px] min-[900px]:px-8 min-[900px]:pt-[11px]">
            <div
              role="tablist"
              aria-label={model.title}
              className="inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[14px] bg-surface-muted p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {tabs.map((tab, i) => {
                const selected = model.view === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => model.setView(tab.id)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                        e.preventDefault();
                        const delta = e.key === "ArrowRight" ? 1 : -1;
                        const next = tabs[(i + delta + tabs.length) % tabs.length]!;
                        model.setView(next.id);
                      }
                    }}
                    className={`h-8 shrink-0 rounded-[12px] px-3 text-sm leading-[19px] max-[699px]:h-7 transition-colors ${focusRing} ${
                      selected
                        ? "bg-surface text-accent shadow-resting"
                        : "text-secondary hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className={`relative flex-1 [mask-image:linear-gradient(to_bottom,black_calc(100%-28px),transparent)] ${scrollArea}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={model.view}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={pickTransition(reduce, motionTokens.spring.snappy)}
            >
              {model.view === "overview" ? (
                <Overview model={model} />
              ) : model.view === "inventory" ? (
                <Inventory model={model} />
              ) : model.view === "analytics" ? (
                <Analytics model={model} />
              ) : (
                <Storefront model={model} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-5 z-50 flex justify-center">
          {model.toast ? (
            <p className="rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-floating">
              {model.toast}
            </p>
          ) : null}
        </div>
      </main>

      {!storefront && model.panelOpen ? (
        <div className="shrink-0 min-[1080px]:py-2 min-[1080px]:pe-2">
          <VariantPanel model={model} />
        </div>
      ) : null}
    </div>
  );
}
