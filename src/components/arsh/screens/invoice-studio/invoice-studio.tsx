import { useEffect } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { ChevronRight, Download, Menu, PanelRight, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { focusRing, ghostButton, iconButton, outlineButton, primaryButton } from "./classes";
import { derivedStatus } from "./derive";
import { DetailsPanel } from "./details-panel";
import { InvoiceList } from "./list-view";
import { InvoicePage } from "./invoice-page";
import { motionTokens, pickTransition } from "./motion";
import { SendDialog } from "./send-dialog";
import { Sidebar } from "./sidebar";
import { useInvoiceStudio, type InvoiceStudioProps } from "./state";
import { Tip } from "./ui";
import { InvoiceFooter, MobileActionBar } from "./action-bar";

export function InvoiceStudio(props: InvoiceStudioProps) {
  const model = useInvoiceStudio(props);
  const { labels } = model;
  const invoice = model.selected;
  const client = model.clientById(invoice.clientId);
  const reduced = useReducedMotion();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (event.key.toLowerCase() === "n" && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        model.newInvoice();
      } else if (event.key === "Escape" && model.navOpen) {
        model.setNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [model]);

  const listTitle = model.clientFilter
    ? model.clientById(model.clientFilter).name
    : model.filter === "all" ? labels.allInvoices
    : model.filter === "draft" ? labels.drafts
    : model.filter === "open" ? labels.open
    : model.filter === "overdue" ? labels.overdue
    : labels.paid;

  const exportCsv = () => {
    const rows = [
      ["Client", "Invoice", "Issued", "Status"],
      ...model.visible.map((item) => [model.clientById(item.clientId).name, item.number, item.issued, derivedStatus(item)]),
    ];
    const blob = new Blob([rows.map((row) => row.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "invoices.csv";
    link.click();
    URL.revokeObjectURL(url);
    model.showToast("Invoices exported");
  };

  return (
    <Tooltip.Provider delayDuration={300}>
      <div className={`relative flex h-full min-h-0 w-full bg-surface-muted font-sans text-sm leading-[1.45] tracking-[-0.005em] text-foreground antialiased dark:bg-background ${props.className ?? ""}`}>
        <Sidebar model={model} />
        {model.navOpen ? (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => model.setNavOpen(false)}
            className="fixed inset-0 z-40 bg-foreground/25 min-[900px]:hidden"
          />
        ) : null}

        <div className="flex min-w-0 flex-1 gap-2 py-2 pe-2 max-[899px]:p-0">
          <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] border border-border bg-surface max-[899px]:rounded-none max-[899px]:border-0">
            {!props.hideHeader ? (
              <header className="flex min-h-16 shrink-0 items-center gap-2 px-4 py-2 min-[600px]:px-8 min-[900px]:h-16 min-[900px]:py-0">
                <button
                  type="button"
                  aria-label={labels.openNavigation}
                  onClick={() => model.setNavOpen(true)}
                  className={`${iconButton} max-[899px]:w-5 min-[900px]:hidden`}
                >
                  <Menu className="size-5" strokeWidth={1.6} aria-hidden />
                </button>
                {model.view === "list" ? (
                  <h1 className="truncate text-xl font-medium leading-[26px] text-foreground">
                    <bdi dir="auto">{listTitle}</bdi>
                  </h1>
                ) : (
                  <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 min-[900px]:ms-[7px]">
                    <button
                      type="button"
                      onClick={() => model.openList(model.filter, model.clientFilter)}
                      className={`rounded-[8px] text-sm text-foreground hover:text-accent-strong max-[899px]:hidden ${focusRing}`}
                    >
                      {labels.invoices}
                    </button>
                    <ChevronRight className="size-3.5 shrink-0 text-muted rtl:-scale-x-100 max-[899px]:hidden" strokeWidth={1.6} aria-hidden />
                    <h1 className="text-[15px] font-medium leading-5 text-foreground min-[900px]:truncate max-[899px]:text-xl max-[899px]:leading-[26px]">
                      <bdi dir="ltr">{client.name}</bdi>
                    </h1>
                  </nav>
                )}
                <span className="ms-auto flex items-center gap-2">
                  <button type="button" onClick={exportCsv} className={`${ghostButton} max-[899px]:px-2`}>
                    <Download className="size-4" strokeWidth={1.6} aria-hidden />
                    <span className="max-[899px]:hidden">{labels.export}</span>
                  </button>
                  {model.view === "list" ? (
                    <button type="button" onClick={model.newInvoice} className={primaryButton}>
                      <Plus className="size-4" strokeWidth={1.6} aria-hidden />
                      {labels.newInvoice}
                    </button>
                  ) : (
                    <button type="button" onClick={model.newInvoice} className={`${outlineButton} max-[899px]:size-10 max-[899px]:justify-center max-[899px]:rounded-[12px] max-[899px]:px-0`}>
                      <Plus className="size-4" strokeWidth={1.6} aria-hidden />
                      <span className="max-[899px]:hidden">{labels.newInvoice}</span>
                    </button>
                  )}
                  <Tip label={model.detailsOpen ? labels.hideDetails : labels.showDetails}>
                    <button
                      type="button"
                      aria-label={model.detailsOpen ? labels.hideDetails : labels.showDetails}
                      aria-pressed={model.detailsOpen}
                      onClick={() => model.setDetailsOpen(!model.detailsOpen)}
                      className={`${iconButton} ${model.detailsOpen ? "bg-accent/[0.08] text-accent-strong dark:text-accent" : ""}`}
                    >
                      <PanelRight className="size-4 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
                    </button>
                  </Tip>
                </span>
              </header>
            ) : null}

            {model.view === "list" ? <InvoiceList model={model} /> : (
              <>
                <MobileActionBar model={model} />
                <InvoicePage model={model} />
                <InvoiceFooter model={model} />
              </>
            )}
          </main>

          {model.detailsOpen ? (
            <>
              <button
                type="button"
                aria-label={labels.hideDetails}
                onClick={() => model.setDetailsOpen(false)}
                className="fixed inset-0 z-40 bg-foreground/25 min-[1080px]:hidden"
              />
              <div className="relative shrink-0 overflow-hidden rounded-[12px] border border-border max-[1079px]:fixed max-[1079px]:inset-y-2 max-[1079px]:end-2 max-[1079px]:z-50 max-[1079px]:shadow-floating">
                <DetailsPanel model={model} />
              </div>
            </>
          ) : null}
        </div>

        <SendDialog model={model} />
        <AnimatePresence>
          {model.toast ? (
            <motion.div
              key={model.toast.id}
              role="status"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: 8 }}
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
              className="fixed bottom-6 start-1/2 z-[65] flex -translate-x-1/2 items-center gap-3 rounded-[14px] bg-foreground px-4 py-2.5 text-sm text-background shadow-floating rtl:translate-x-1/2"
            >
              <span><bdi dir="auto">{model.toast.text}</bdi></span>
              {model.toast.undo ? (
                <button
                  type="button"
                  onClick={() => { model.toast?.undo?.(); model.setToast(null); }}
                  className={`rounded-[8px] font-medium text-accent ${focusRing}`}
                >
                  {labels.undo}
                </button>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </Tooltip.Provider>
  );
}
