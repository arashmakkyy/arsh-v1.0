import { addDays, roundCents, TODAY } from "./format";
import type { DerivedStatus, StudioInvoice } from "./types";

export function dueDay(invoice: StudioInvoice): string {
  return addDays(invoice.issued, invoice.termsDays);
}

export function derivedStatus(invoice: StudioInvoice): DerivedStatus {
  if (invoice.status === "draft") return "draft";
  if (invoice.status === "paid") return "paid";
  return dueDay(invoice) < TODAY ? "overdue" : "open";
}

export function totals(invoice: StudioInvoice) {
  const subtotal = roundCents(invoice.lines.reduce((sum, line) => sum + line.quantity * line.rate, 0));
  const tax = roundCents(subtotal * invoice.taxRate);
  return { subtotal, tax, total: roundCents(subtotal + tax) };
}
