# Invoice Studio

A full invoicing screen: invoices by status beside the invoice itself, edited in
place on the page with live totals, with client, terms, tax and payment methods
in a details panel and a send dialog.

## When to use

- An invoicing or billing app screen: invoices by status beside the invoice being edited.
- Editing a draft invoice in place with live totals, then sending it and tracking payment.
- Freelance, studio or agency tools that bill a handful of clients each month.

## When not to use

- Use a billing overview to show a customer their own plan, usage and past invoices.
- Use a checkout flow when the customer is paying.
- Use a sortable data table for a read-only list of invoices without editing.

## Installation

```bash
npx shadcn@latest add @arsh/invoice-studio
```

Install the shared Arsh foundation once in your app (tokens, Inter/Geist fonts)
before adding screens. The item brings `arsh-motion-tokens` and
`arsh-brand-icons` as registry dependencies.

## Usage

```tsx
import { InvoiceStudio, type InvoiceLine } from "@/components/arsh/screens/invoice-studio";

export function InvoicesPage() {
  async function save(lines: InvoiceLine[]) {
    await fetch("/api/invoices/draft", { method: "POST", body: JSON.stringify({ lines }) });
  }
  return (
    <div style={{ height: "100dvh" }}>
      <InvoiceStudio
        onSave={save}
        onSend={(invoice, { to, message }) => sendInvoice(invoice.id, to, message)}
        onRecordPayment={(invoice) => markPaid(invoice.id)}
      />
    </div>
  );
}
```

## API reference

### InvoiceStudio

The sidebar filters invoices by status (all, drafts, open, overdue, paid) with
live counts, then a receivables ledger: each client's balance beside its mark
(overdue balances in red with an alert glyph, settled clients and drafts in
quiet text); a client row filters the list. The footer counts up November's
collected money when a payment is recorded and opens the paid invoices. The
list has search and sortable columns, paged six at a time. The selected
invoice is the page the client receives: on a draft every line, quantity, rate
and note is edited in place, lines reorder by drag or Alt plus the arrow keys,
and totals roll as you type, with an autosave status. The details panel (a
sheet on narrow frames) picks the client, payment terms and sales tax, accepted
payment methods (Stripe card, Apple Pay, Google Pay, bank transfer) and
reminders, and shows the activity history. Drafts send through an email
dialog; open and overdue invoices take a reminder or a recorded payment; every
change can be undone. The sample studio, Northstar Studio, has seven clients
and twelve invoices around Thursday 12 November 2026.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onSave` | `(lines: InvoiceLine[]) => void \| Promise<void>` | – | Called with the selected draft's parsed lines when it autosaves, 700 ms after an edit. Awaited; a thrown error shows Could not save. |
| `invoices` | `StudioInvoice[]` | `studioInvoices` | Every invoice: number, client, status (draft, sent or paid), issue day, terms in days, tax rate, lines, notes, payment methods, reminders, activity and, when paid, the day and method. A sent invoice past its due day reads as overdue. |
| `clients` | `InvoiceClient[]` | `invoiceClients` | Clients with a contact, email, two-line address and a geometric mark. |
| `studio` | `InvoiceStudioInfo` | `studioInfo` | The sender printed on the page: name, address, billing email, bank transfer line and pay host. |
| `defaultInvoiceId` | `string` | `"ns-1049"` | The invoice that opens first. |
| `onSend` | `(invoice, details) => void \| Promise<void>` | – | Called from the send dialog. Awaited; a thrown error keeps the dialog open with an error. Without it sending is simulated and the dialog says so. |
| `onRecordPayment` | `(invoice: StudioInvoice) => void` | – | Called with the paid invoice when a payment is recorded on an open or overdue invoice. |
| `labels` | `Partial<InvoiceStudioLabels>` | – | Overrides for UI strings. |
| `hideHeader` | `boolean` | `false` | Hides the screen header. |
| `className` | `string` | – | Class on the outer element. |

### InvoiceLine

| Prop | Type | Description |
| --- | --- | --- |
| `description` | `string` | Line description, trimmed. |
| `quantity` | `number` | Whole quantity from 0 to 999. |
| `rate` | `number` | Unit rate in USD, rounded to cents. |

## Keyboard interactions

- Slash focuses the list search and N starts a new invoice.
- In the list, up/down/Home/End move between rows; Enter opens the invoice.
- Every field on the page has a per-line label. A drag handle is also a button
  that moves its line with the arrow keys, and Alt plus up or down moves the
  line from any of its fields; moves are announced.
- Terms and tax are segmented controls that follow the arrow keys; payment
  methods and reminders are switches; the client is a select with typeahead,
  Escape to close and focus back on its trigger.
- The send dialog is modal: focus moves in and stays in, Escape closes it,
  Cmd or Ctrl plus Enter sends, and focus returns to the Send button.

## Accessibility

- Status is always written next to its colour and its own glyph.
- Receivables rows are buttons named with the client's full balance and overdue
  amount; the open client is marked as current.
- Icon buttons in the invoice bar carry labels and tooltips.
- Address errors are tied to the field. Sends, payments, exports and errors
  are announced in a polite live region with an Undo button where it applies.

## Motion

- Totals and line amounts roll once when they change, with a 2px blur and
  tabular numerals so widths stay put.
- Added and removed lines open and close their height on the smooth spring;
  dragged lines lift while the rest make room.
- Switching invoices crossfades the page and the panel once. The list
  selection and the open client in the ledger are instant full-row fills.
- Collected money counts up when a payment is recorded.
- Buttons squeeze on press; reduced motion removes every movement and keeps
  the final states.

## Responsive & RTL

- From 1080px the details panel sits beside the page; below that it is a sheet
  opened from the header. Below 900px the sidebar is a sheet and the invoice
  bar moves above the page with a back button.
- On narrow pages each line becomes a description row over a quantity, rate
  and amount row.
- Layout uses logical properties throughout and mirrors cleanly under
  `dir="rtl"`; Latin names, amounts and addresses stay bidi-isolated.

## Notes for AI agents

- The screen fills its container, so give the parent a height (the preview is
  1440 by 900). The list, the page and the panel scroll inside the screen,
  never the outer page.
- Replace the sample clients, invoices and studio via props; the clock is
  fixed to 12 November 2026 so server and client render the same due dates.
- Sending and reminders are simulated and say so. Wire `onSend`,
  `onRecordPayment` and `onSave` to your backend.
- Stripe, Apple and Google marks come from the shared brand-icons library and
  are shown monochrome, as sample content.
