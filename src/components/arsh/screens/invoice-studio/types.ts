export type InvoiceStatus = "draft" | "sent" | "paid";
export type DerivedStatus = "draft" | "open" | "overdue" | "paid";
export type PaymentMethod = "card" | "applePay" | "googlePay" | "bank";
export type ClientMark = "cube" | "half" | "pie" | "arch" | "leaf" | "blob" | "ring";

export interface InvoiceLine {
  description: string;
  quantity: number;
  rate: number;
}

export interface InvoiceActivity {
  id: string;
  text: string;
  when: string;
}

export interface InvoiceClient {
  id: string;
  name: string;
  contact: string;
  email: string;
  address: [string, string];
  mark: ClientMark;
}

export interface StudioInvoice {
  id: string;
  number: string;
  clientId: string;
  status: InvoiceStatus;
  /** ISO day the invoice was issued, as an ISO day. */
  issued: string;
  /** Payment terms in days; 0 means on receipt. */
  termsDays: number;
  /** Sales tax rate as a fraction, e.g. 0.08875. */
  taxRate: number;
  lines: InvoiceLine[];
  notes: string;
  methods: PaymentMethod[];
  reminders: boolean;
  activity: InvoiceActivity[];
  paidDay?: string;
  paidMethod?: string;
}

export interface InvoiceStudioInfo {
  name: string;
  address: string;
  email: string;
  bankLine: string;
  payHost: string;
}

export interface SendDetails {
  to: string;
  message: string;
  attachPdf: boolean;
  copyMe: boolean;
}

export type StatusFilter = "all" | DerivedStatus;
export type SortKey = "client" | "invoice" | "issued" | "due" | "status" | "amount";
