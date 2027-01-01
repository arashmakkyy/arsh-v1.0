import { useState } from "react";
import { cn } from "./cn";
import { btnGhost, btnPrimary } from "./primitives";
import type { CrmContact, CrmContactsLabels, CrmStatus } from "./types";

const STATUSES: CrmStatus[] = ["Customer", "Lead", "Partner", "At risk"];

export function NewContactForm({
  labels, owners, currentUser, onCancel, onCreate,
}: {
  labels: CrmContactsLabels;
  owners: string[];
  currentUser: string;
  onCancel: () => void;
  onCreate: (c: CrmContact) => void;
}) {
  const L = labels;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<CrmStatus>("Lead");
  const [owner, setOwner] = useState(currentUser);
  const inputCls =
    "h-[34px] w-full rounded-[8px] border border-border bg-surface px-3 text-[13px] outline-none placeholder:text-muted focus:border-foreground";
  const segBtn = (active: boolean) =>
    cn(
      "mx-[2px] h-6 flex-1 rounded-[7px] text-[13px] whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
      active ? "bg-surface font-medium shadow-[0_1px_2px_oklch(0_0_0/0.08)]" : "text-secondary",
    );
  return (
    <form
      className="flex h-full flex-col overflow-y-auto px-5 pt-5 pb-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onCreate({
          id: `c-${Date.now()}`, name: name.trim(), role: "", company: company.trim(),
          email: email.trim(), phone: "", location: "", owner, tag: status,
          lastContact: L.today, hue: 240, deals: [], activity: [],
        });
      }}
    >
      <h2 className="text-[17px] font-semibold tracking-[-0.17px]"><bdi dir="auto">{L.newContact}</bdi></h2>
      <label className="mt-4 block text-[13px] text-secondary">
        <bdi dir="auto">{L.name}</bdi>
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={L.fullName} className={cn(inputCls, "mt-1.5")} />
      </label>
      <label className="mt-4 block text-[13px] text-secondary">
        <bdi dir="auto">{L.email}</bdi>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" type="email" className={cn(inputCls, "mt-1.5")} />
      </label>
      <label className="mt-4 block text-[13px] text-secondary">
        <bdi dir="auto">{L.company}</bdi>
        <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder={L.companyName} className={cn(inputCls, "mt-1.5")} />
      </label>
      <p className="mt-4 text-[13px] text-secondary"><bdi dir="auto">{L.status}</bdi></p>
      <div role="radiogroup" aria-label={L.status} className="mt-1.5 flex rounded-[10px] bg-[color-mix(in_oklab,var(--foreground)_3.5%,transparent)] p-[2px]">
        {STATUSES.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={status === s} onClick={() => setStatus(s)} className={segBtn(status === s)}>
            <bdi dir="ltr">{s}</bdi>
          </button>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-secondary"><bdi dir="auto">{L.owner}</bdi></p>
      <div role="radiogroup" aria-label={L.owner} className="mt-1.5 flex rounded-[10px] bg-[color-mix(in_oklab,var(--foreground)_3.5%,transparent)] p-[2px]">
        {owners.map((o) => (
          <button key={o} type="button" role="radio" aria-checked={owner === o} onClick={() => setOwner(o)} className={segBtn(owner === o)}>
            <bdi dir="auto">{o.split(" ")[0]}</bdi>
          </button>
        ))}
      </div>
      <div className="mt-[10px] flex items-center justify-end gap-2">
        <button type="button" className={btnGhost} onClick={onCancel}><bdi dir="auto">{L.cancel}</bdi></button>
        <button type="submit" className={btnPrimary} disabled={!name.trim()}><bdi dir="auto">{L.createContact}</bdi></button>
      </div>
    </form>
  );
}
