import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { invoiceClients, studioInfo, studioInvoices } from "./data";
import { formatDay, money, roundCents, TODAY } from "./format";
import { totals } from "./derive";
import { selectCollected, selectCounts, selectLedger, selectVisible } from "./selectors";

export { derivedStatus, dueDay, totals } from "./derive";
import { DEFAULT_LABELS, type InvoiceStudioLabels } from "./labels";
import type {
  InvoiceClient, InvoiceLine, InvoiceStudioInfo, SendDetails, SortKey, StatusFilter, StudioInvoice,
} from "./types";

export interface InvoiceStudioProps {
  onSave?: (lines: InvoiceLine[]) => void | Promise<void>;
  invoices?: StudioInvoice[];
  clients?: InvoiceClient[];
  studio?: InvoiceStudioInfo;
  defaultInvoiceId?: string;
  onSend?: (invoice: StudioInvoice, details: SendDetails) => void | Promise<void>;
  onRecordPayment?: (invoice: StudioInvoice) => void;
  labels?: Partial<InvoiceStudioLabels>;
  hideHeader?: boolean;
  className?: string;
}


export interface Toast { id: number; text: string; undo?: () => void }

export function useInvoiceStudio(props: InvoiceStudioProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const clients = props.clients ?? invoiceClients;
  const studio = props.studio ?? studioInfo;
  const [invoices, setInvoices] = useState<StudioInvoice[]>(() =>
    (props.invoices ?? studioInvoices).map((invoice) => ({ ...invoice, lines: invoice.lines.map((l) => ({ ...l })) })),
  );
  const [view, setView] = useState<"list" | "invoice">("invoice");
  const [selectedId, setSelectedId] = useState(props.defaultInvoiceId ?? "ns-1049");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [clientFilter, setClientFilter] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [clientsOpen, setClientsOpen] = useState(true);
  const [sendOpen, setSendOpen] = useState(false);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const saveTimer = useRef<number | undefined>(undefined);
  const propsRef = useRef(props);
  propsRef.current = props;

  const clientById = useCallback(
    (id: string) => clients.find((client) => client.id === id) ?? clients[0]!,
    [clients],
  );
  const selected = invoices.find((invoice) => invoice.id === selectedId) ?? invoices[0]!;

  const showToast = useCallback((text: string, undo?: () => void) => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text, undo });
    toastTimer.current = window.setTimeout(() => setToast(null), 6000);
  }, []);

  useEffect(() => () => {
    window.clearTimeout(toastTimer.current);
    window.clearTimeout(saveTimer.current);
  }, []);

  const patch = useCallback((id: string, change: Partial<StudioInvoice>) => {
    setInvoices((list) => list.map((invoice) => (invoice.id === id ? { ...invoice, ...change } : invoice)));
  }, []);

  const scheduleSave = useCallback((invoice: StudioInvoice) => {
    setSaveState("saving");
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(async () => {
      const lines = invoice.lines
        .filter((line) => line.description.trim())
        .map((line) => ({
          description: line.description.trim(),
          quantity: Math.max(0, Math.min(999, Math.round(line.quantity) || 0)),
          rate: roundCents(line.rate),
        }));
      try {
        await propsRef.current.onSave?.(lines);
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    }, 700);
  }, []);

  const editDraft = useCallback((change: Partial<StudioInvoice>) => {
    setInvoices((list) =>
      list.map((invoice) => {
        if (invoice.id !== selectedId) return invoice;
        const next = { ...invoice, ...change };
        scheduleSave(next);
        return next;
      }),
    );
  }, [selectedId, scheduleSave]);

  const openInvoice = useCallback((id: string) => {
    setSelectedId(id);
    setView("invoice");
    setSaveState("saved");
  }, []);

  const openList = useCallback((nextFilter: StatusFilter, clientId: string | null = null) => {
    setFilter(nextFilter);
    setClientFilter(clientId);
    setPage(0);
    setView("list");
    setNavOpen(false);
  }, []);

  const newInvoice = useCallback(() => {
    const max = invoices.reduce((acc, invoice) => {
      const n = Number(invoice.number.replace(/\D/g, ""));
      return Number.isFinite(n) ? Math.max(acc, n) : acc;
    }, 1049);
    const number = `NS-${max + 1}`;
    const invoice: StudioInvoice = {
      id: number.toLowerCase(), number, clientId: clients[0]!.id, status: "draft",
      issued: TODAY, termsDays: 30, taxRate: 0,
      lines: [{ description: "", quantity: 1, rate: 0 }],
      notes: "Thank you for working with us. Payment is due by the date above.",
      methods: ["card", "bank"], reminders: true,
      activity: [{ id: "a1", text: "Emma Collins created this draft", when: "Today, 9:40 AM" }],
    };
    setInvoices((list) => [invoice, ...list]);
    setFilter("all");
    setClientFilter(null);
    openInvoice(invoice.id);
    showToast(`${number} created`);
  }, [invoices, clients, openInvoice, showToast]);

  const duplicate = useCallback(() => {
    const source = selected;
    const max = invoices.reduce((acc, invoice) => Math.max(acc, Number(invoice.number.replace(/\D/g, "")) || 0), 1049);
    const number = `NS-${max + 1}`;
    const copy: StudioInvoice = {
      ...source, id: number.toLowerCase(), number, status: "draft", issued: TODAY,
      lines: source.lines.map((line) => ({ ...line })),
      paidDay: undefined, paidMethod: undefined,
      activity: [{ id: "a1", text: "Emma Collins created this draft", when: "Today, 9:40 AM" }],
    };
    setInvoices((list) => [copy, ...list]);
    openInvoice(copy.id);
    showToast(`Duplicated as ${number}`);
  }, [selected, invoices, openInvoice, showToast]);

  const deleteDraft = useCallback(() => {
    const removed = selected;
    const index = invoices.findIndex((invoice) => invoice.id === removed.id);
    setInvoices((list) => list.filter((invoice) => invoice.id !== removed.id));
    setView("list");
    showToast(`${removed.number} deleted`, () => {
      setInvoices((list) => {
        const next = [...list];
        next.splice(Math.min(index, next.length), 0, removed);
        return next;
      });
      openInvoice(removed.id);
    });
  }, [selected, invoices, openInvoice, showToast]);

  const recordPayment = useCallback(() => {
    const invoice = selected;
    const paid: StudioInvoice = {
      ...invoice, status: "paid", paidDay: TODAY, paidMethod: "bank transfer",
      activity: [
        { id: `a${Date.now()}`, text: "Bank transfer received", when: "Today, 9:40 AM" },
        ...invoice.activity,
      ],
    };
    patch(invoice.id, paid);
    propsRef.current.onRecordPayment?.(paid);
    showToast(`Payment recorded for ${invoice.number} \u00b7 ${money(totals(invoice).total)}`, () => {
      patch(invoice.id, invoice);
    });
  }, [selected, patch, showToast]);

  const sendReminder = useCallback(() => {
    const client = clientById(selected.clientId);
    showToast(`Reminder sent to ${client.email}`);
  }, [selected, clientById, showToast]);

  const copyLink = useCallback(async () => {
    const link = `https://${studio.payHost}/${selected.id}`;
    try {
      await navigator.clipboard.writeText(link);
      showToast("Payment link copied");
    } catch {
      showToast(link);
    }
  }, [selected, studio, showToast]);

  const counts = useMemo(() => selectCounts(invoices), [invoices]);
  const collected = useMemo(() => selectCollected(invoices), [invoices]);
  const clientLedger = useMemo(() => selectLedger(clients, invoices), [clients, invoices]);
  const visible = useMemo(
    () => selectVisible(invoices, filter, clientFilter, query, sort, clientById),
    [invoices, filter, clientFilter, query, sort, clientById],
  );

  return {
    props, labels, clients, studio, invoices, view, setView, selected, selectedId,
    filter, clientFilter, query, setQuery, page, setPage, sort, setSort,
    detailsOpen, setDetailsOpen, navOpen, setNavOpen, collapsed, setCollapsed,
    clientsOpen, setClientsOpen, sendOpen, setSendOpen, saveState, toast, setToast,
    clientById, patch, editDraft, openInvoice, openList, newInvoice, duplicate,
    deleteDraft, recordPayment, sendReminder, copyLink, counts, collected,
    clientLedger, visible, showToast, formatDay,
  };
}

export type InvoiceModel = ReturnType<typeof useInvoiceStudio>;
