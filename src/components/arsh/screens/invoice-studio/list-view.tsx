import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { focusRing, scrollArea } from "./classes";
import { derivedStatus, dueDay, totals } from "./derive";
import { formatDay, money } from "./format";
import { ClientMarkIcon } from "./marks";
import type { InvoiceModel } from "./state";
import type { SortKey } from "./types";
import { StatusBadge } from "./ui";

const PAGE_SIZE = 6;
const COLUMNS: { key: SortKey; label: string; className: string }[] = [
  { key: "client", label: "Client", className: "min-w-0 flex-1 min-[900px]:w-[297px] min-[900px]:flex-none" },
  { key: "invoice", label: "Invoice", className: "w-[149px] shrink-0 max-[760px]:hidden" },
  { key: "issued", label: "Issued", className: "w-[165px] shrink-0 max-[900px]:hidden" },
  { key: "due", label: "Due date", className: "w-[165px] shrink-0 max-[760px]:hidden" },
  { key: "status", label: "Status", className: "w-[140px] shrink-0" },
  { key: "amount", label: "Amount", className: "min-w-0 flex-1 text-end" },
];

export function InvoiceList({ model }: { model: InvoiceModel }) {
  const { labels } = model;
  const searchRef = useRef<HTMLInputElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const pageCount = Math.max(1, Math.ceil(model.visible.length / PAGE_SIZE));
  const page = Math.min(model.page, pageCount - 1);
  const rows = model.visible.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const sum = model.visible.reduce((acc, invoice) => acc + totals(invoice).total, 0);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleSort = (key: SortKey) => {
    model.setSort((current) =>
      current?.key === key ? { key, dir: current.dir === 1 ? -1 : 1 } : { key, dir: 1 },
    );
  };

  const onRowsKey = (event: React.KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const buttons = [...(rowsRef.current?.querySelectorAll<HTMLButtonElement>("[data-row]") ?? [])];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0
      : event.key === "End" ? buttons.length - 1
      : Math.max(0, Math.min(buttons.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)));
    buttons[next]?.focus();
  };

  return (
    <div className={`flex-1 px-4 pb-8 pt-2 min-[600px]:px-8 ${scrollArea}`}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-8 w-[320px] max-w-full items-center gap-2 rounded-[14px] border border-border-subtle bg-background px-3 dark:bg-surface-muted">
          <Search className="size-4 shrink-0 text-muted" strokeWidth={1.6} aria-hidden />
          <input
            ref={searchRef}
            id="invoice-studio-search"
            type="search"
            value={model.query}
            placeholder={labels.searchInvoices}
            aria-label={labels.searchInvoices}
            onChange={(event) => { model.setQuery(event.target.value); model.setPage(0); }}
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {model.query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => { model.setQuery(""); searchRef.current?.focus(); }}
              className={`inline-flex size-5 items-center justify-center rounded-full text-muted hover:text-foreground ${focusRing}`}
            >
              <X className="size-3.5" strokeWidth={1.6} aria-hidden />
            </button>
          ) : null}
        </div>
        <p className="ms-auto text-sm text-secondary">
          {model.visible.length} invoices{" "}
          <span className="ms-2 font-medium tabular-nums text-foreground">
            <bdi dir="ltr">{money(sum)}</bdi>
          </span>
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-[14px] bg-surface-muted px-3 py-2" role="row">
        {COLUMNS.map((column) => {
          const active = model.sort?.key === column.key;
          return (
            <button
              key={column.key}
              type="button"
              aria-label={`Sort by ${column.label.toLowerCase()}`}
              onClick={() => toggleSort(column.key)}
              className={`flex shrink-0 items-center gap-1 rounded-[8px] text-xs ${column.className} ${focusRing} ${
                column.key === "amount" ? "justify-end" : ""
              } ${active ? "font-medium text-foreground" : "text-muted hover:text-foreground"}`}
            >
              {column.label}
              {active ? (
                model.sort!.dir === 1
                  ? <ArrowUp className="size-3" strokeWidth={1.6} aria-hidden />
                  : <ArrowDown className="size-3" strokeWidth={1.6} aria-hidden />
              ) : null}
            </button>
          );
        })}
      </div>

      <div ref={rowsRef} role="listbox" aria-label={labels.invoices} onKeyDown={onRowsKey} className="mt-0.5 flex flex-col gap-0.5">
        {rows.map((invoice) => {
          const client = model.clientById(invoice.clientId);
          const status = derivedStatus(invoice);
          const active = invoice.id === model.selectedId;
          return (
            <button
              key={invoice.id}
              type="button"
              data-row
              role="option"
              aria-selected={active}
              onClick={() => model.openInvoice(invoice.id)}
              className={`flex h-14 w-full items-center gap-2 rounded-[14px] px-3 text-start text-sm transition-colors ${focusRing} ${
                active ? "bg-accent/[0.08]" : "hover:bg-surface-muted"
              }`}
            >
              <span className="flex min-w-0 flex-1 items-center gap-3 min-[900px]:w-[297px] min-[900px]:flex-none">
                <ClientMarkIcon mark={client.mark} size={18} />
                <span className={`truncate font-medium ${active ? "text-accent-strong dark:text-accent" : "text-foreground"}`}>
                  <bdi dir="ltr">{client.name}</bdi>
                </span>
              </span>
              <span className="w-[149px] shrink-0 tabular-nums text-secondary max-[760px]:hidden">
                <bdi dir="ltr">{invoice.number}</bdi>
              </span>
              <span className="w-[165px] shrink-0 tabular-nums text-secondary max-[900px]:hidden">
                <bdi dir="ltr">{formatDay(invoice.issued)}</bdi>
              </span>
              <span className="w-[165px] shrink-0 tabular-nums text-secondary max-[760px]:hidden">
                <bdi dir="ltr">{formatDay(dueDay(invoice))}</bdi>
              </span>
              <span className="w-[140px] shrink-0">
                <StatusBadge status={status} labels={labels} />
              </span>
              <span className={`min-w-0 flex-1 text-end font-medium tabular-nums ${active ? "text-accent-strong dark:text-accent" : "text-foreground"}`}>
                <bdi dir="ltr">{money(totals(invoice).total)}</bdi>
              </span>
            </button>
          );
        })}
        {rows.length === 0 ? (
          <p className="px-3 py-10 text-center text-sm text-muted">No invoices match your search.</p>
        ) : null}
      </div>

      <div className="mt-2 flex items-center border-t border-border-subtle px-3 pt-4">
        <p className="text-xs tabular-nums text-secondary">
          {model.visible.length === 0 ? "0 of 0" : `${page * PAGE_SIZE + 1}\u2013${Math.min(model.visible.length, page * PAGE_SIZE + PAGE_SIZE)} of ${model.visible.length}`}
        </p>
        <span className="ms-auto flex items-center gap-2">
          <button
            type="button"
            aria-label={labels.previousPage}
            disabled={page === 0}
            onClick={() => model.setPage(page - 1)}
            className={`inline-flex size-8 items-center justify-center rounded-full border border-border-subtle bg-surface text-secondary transition-colors enabled:hover:bg-surface-muted disabled:opacity-40 ${focusRing}`}
          >
            <ChevronLeft className="size-4 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
          </button>
          <button
            type="button"
            aria-label={labels.nextPage}
            disabled={page >= pageCount - 1}
            onClick={() => model.setPage(page + 1)}
            className={`inline-flex size-8 items-center justify-center rounded-full border border-border-subtle bg-surface text-secondary transition-colors enabled:hover:bg-surface-muted disabled:opacity-40 ${focusRing}`}
          >
            <ChevronRight className="size-4 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
          </button>
        </span>
      </div>
    </div>
  );
}
