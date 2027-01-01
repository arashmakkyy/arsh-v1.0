import { derivedStatus, dueDay, totals } from "./derive";
import type { InvoiceClient, SortKey, StatusFilter, StudioInvoice } from "./types";

export function selectCounts(invoices: StudioInvoice[]) {
  const result: Record<StatusFilter, number> = { all: invoices.length, draft: 0, open: 0, overdue: 0, paid: 0 };
  for (const invoice of invoices) result[derivedStatus(invoice)] += 1;
  return result;
}

export function selectCollected(invoices: StudioInvoice[]) {
  return invoices
    .filter((invoice) => invoice.status === "paid" && invoice.paidDay?.startsWith("2026-11"))
    .reduce((sum, invoice) => sum + totals(invoice).total, 0);
}

export function selectLedger(clients: InvoiceClient[], invoices: StudioInvoice[]) {
  return clients.map((client) => {
    const mine = invoices.filter((invoice) => invoice.clientId === client.id);
    const outstanding = mine.filter((i) => i.status === "sent").reduce((s, i) => s + totals(i).total, 0);
    const overdue = mine.filter((i) => derivedStatus(i) === "overdue").reduce((s, i) => s + totals(i).total, 0);
    const drafts = mine.filter((i) => i.status === "draft").length;
    return { client, outstanding, overdue, drafts };
  });
}

export function selectVisible(
  invoices: StudioInvoice[],
  filter: StatusFilter,
  clientFilter: string | null,
  query: string,
  sort: { key: SortKey; dir: 1 | -1 } | null,
  clientById: (id: string) => InvoiceClient,
) {
  const q = query.trim().toLowerCase();
  const groupOrder = { overdue: 0, open: 1, draft: 2, paid: 3 } as const;
  const filtered = invoices.filter((invoice) => {
    if (filter !== "all" && derivedStatus(invoice) !== filter) return false;
    if (clientFilter && invoice.clientId !== clientFilter) return false;
    if (q && !`${clientById(invoice.clientId).name} ${invoice.number}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (!sort) {
    return [...filtered].sort((a, b) => {
      const group = groupOrder[derivedStatus(a)] - groupOrder[derivedStatus(b)];
      if (group !== 0) return group;
      const status = derivedStatus(a);
      if (status === "paid") return (b.paidDay ?? "").localeCompare(a.paidDay ?? "");
      if (status === "draft") return b.issued.localeCompare(a.issued);
      return dueDay(a).localeCompare(dueDay(b));
    });
  }
  const value = (invoice: StudioInvoice): string | number => {
    switch (sort.key) {
      case "client": return clientById(invoice.clientId).name;
      case "invoice": return invoice.number;
      case "issued": return invoice.issued;
      case "due": return dueDay(invoice);
      case "status": return derivedStatus(invoice);
      case "amount": return totals(invoice).total;
    }
  };
  return [...filtered].sort((a, b) => {
    const va = value(a); const vb = value(b);
    const cmp = typeof va === "number" ? va - (vb as number) : String(va).localeCompare(String(vb));
    return cmp * sort.dir;
  });
}
