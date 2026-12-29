import { Check, ChevronDown, Info, Minus, Plus } from "lucide-react";
import { AppleLogo, GoogleLogo, PayPalLogo } from "./brand-icons";
import { cn } from "./cn";
import { RollingMoney, formatMoney } from "./money";
import { Field, SectionHead, inputCls } from "./parts";
import type { Addon, CheckoutLabels, Country, Plan } from "./types";

export interface Fields {
  email: string; name: string; countryId: string; address: string;
  city: string; postal: string; card: string; expiry: string; cvc: string;
}
interface Props {
  labels: CheckoutLabels; plans: Plan[]; addons: Addon[]; countries: Country[];
  planId: string; seats: number; billing: "monthly" | "yearly";
  addonIds: string[]; yearlyDiscount: number; currency: string;
  fields: Fields; errors: Partial<Record<keyof Fields, string>>;
  totalCents: number; paying: boolean; payError?: string;
  onPlan: (id: string) => void; onSeats: (n: number) => void;
  onBilling: (b: "monthly" | "yearly") => void; onAddon: (id: string) => void;
  onField: (k: keyof Fields, v: string) => void;
  onTestCard: () => void; onExpress: (method: string) => void;
}
const seatPrice = (p: Plan, b: string, d: number) =>
  Math.round(p.monthlyCents * (b === "yearly" ? 1 - d : 1));

export function CheckoutForm(p: Props) {
  const L = p.labels;
  const f = (k: keyof Fields) => ({
    id: `cl-${k}`, value: p.fields[k], "aria-invalid": !!p.errors[k],
    "aria-describedby": p.errors[k] ? `cl-${k}-error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => p.onField(k, e.target.value),
  });
  return (
    <div className="grid content-start gap-3">
      <section aria-label={L.expressCheckout} className="grid gap-2">
        <div className="grid grid-cols-3 gap-2 @max-[560px]:grid-cols-1">
          <button type="button" onClick={() => p.onExpress("Apple Pay")}
            className="flex h-[38px] items-center justify-center gap-1.5 rounded-[14px] border border-border-subtle bg-surface font-medium transition-colors hover:border-border">
            <AppleLogo size={16} /> Pay
          </button>
          <button type="button" onClick={() => p.onExpress("Google Pay")}
            className="flex h-[38px] items-center justify-center gap-1.5 rounded-[14px] border border-border-subtle bg-surface font-medium transition-colors hover:border-border">
            <GoogleLogo size={16} /> Pay
          </button>
          <button type="button" onClick={() => p.onExpress("PayPal")}
            className="flex h-[38px] items-center justify-center gap-1.5 rounded-[14px] border border-border-subtle bg-surface font-semibold transition-colors hover:border-border">
            <PayPalLogo size={16} /> PayPal
          </button>
        </div>
        <p className="flex items-center gap-3 text-xs leading-[17.4px] text-muted">
          <span className="h-px flex-1 bg-border-subtle" />{L.orPayWithCard}
          <span className="h-px flex-1 bg-border-subtle" />
        </p>
      </section>

      <section className="grid gap-2">
        <SectionHead title={L.plan}>
          <div role="radiogroup" aria-label={L.plan}
            className="flex h-9 items-center rounded-[18px] border border-border-subtle bg-surface-muted p-[3px]">
            {(["monthly", "yearly"] as const).map((b) => (
              <button key={b} type="button" role="radio" aria-checked={p.billing === b}
                onClick={() => p.onBilling(b)}
                className={cn("flex h-7 items-center gap-1 rounded-[15px] px-3 text-xs font-medium text-muted transition-colors",
                  p.billing === b && "bg-surface text-accent shadow-sm")}>
                {b === "monthly" ? L.monthly : L.yearly}
                {b === "yearly" && p.yearlyDiscount > 0 ? (
                  <span className="rounded-full bg-success/15 px-1.5 py-px text-[11px] font-medium leading-4 text-success">
                    −{Math.round(p.yearlyDiscount * 100)}%
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </SectionHead>
        <div role="radiogroup" aria-label={L.plan}
          className="grid grid-cols-3 gap-2 @max-[520px]:grid-cols-1">
          {p.plans.map((plan) => {
            const active = plan.id === p.planId;
            return (
              <button key={plan.id} type="button" role="radio" aria-checked={active}
                onClick={() => p.onPlan(plan.id)}
                className={cn("grid gap-1 rounded-[20px] border bg-surface p-3 text-start transition-colors",
                  "@max-[520px]:flex @max-[520px]:min-h-[49px] @max-[520px]:items-center @max-[520px]:justify-between",
                  active ? "border-accent bg-accent/5" : "border-border hover:border-border-strong")}>
                <span className={cn("font-medium", active && "text-accent")}>{plan.name}</span>
                <span className="flex items-baseline gap-1 text-sm font-medium leading-5">
                  <RollingMoney cents={seatPrice(plan, p.billing, p.yearlyDiscount)} currency={p.currency} />
                  <span className="text-xs font-normal text-muted">{L.perSeatMonth}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex h-[50px] items-center justify-between gap-3 rounded-[20px] border border-border bg-surface px-4 py-2">
          <label htmlFor="cl-seats" className="font-medium">{L.seats}</label>
          <div className="flex items-center rounded-xl border border-border p-0.5" dir="ltr">
            <button type="button" aria-label="Fewer seats" disabled={p.seats <= 1}
              onClick={() => p.onSeats(p.seats - 1)}
              className="grid size-7 place-items-center rounded-[10px] text-muted hover:bg-surface-muted disabled:opacity-40">
              <Minus className="size-4" />
            </button>
            <input id="cl-seats" inputMode="numeric" value={p.seats} aria-label={L.seats}
              onChange={(e) => p.onSeats(Number(e.target.value.replace(/\D/g, "")) || 1)}
              className="w-10 bg-transparent text-center font-medium outline-none" />
            <button type="button" aria-label="More seats" disabled={p.seats >= 500}
              onClick={() => p.onSeats(p.seats + 1)}
              className="grid size-7 place-items-center rounded-[10px] text-muted hover:bg-surface-muted disabled:opacity-40">
              <Plus className="size-4" />
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-2">
        <SectionHead title={L.addons} />
        <ul className="grid gap-0.5 rounded-[20px] border border-border bg-surface p-1">
          {p.addons.map((a) => {
            const active = p.addonIds.includes(a.id);
            return (
              <li key={a.id}>
                <label className={cn("grid h-[35px] cursor-pointer grid-cols-[1fr_auto_auto] items-center gap-3 rounded-2xl px-3 py-2 transition-colors",
                  active ? "bg-accent/10" : "hover:bg-surface-muted")}>
                  <span className="truncate font-medium" dir="auto">{a.name}</span>
                  <span dir="ltr" className={cn("tabular-nums", active && "text-accent")}>
                    {formatMoney(a.monthlyCents, p.currency)}
                    <span className="text-muted"> / mo</span>
                  </span>
                  <input type="checkbox" checked={active} onChange={() => p.onAddon(a.id)}
                    className="peer sr-only" />
                  <span aria-hidden="true" className={cn("grid size-[18px] place-items-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-accent",
                    active ? "border-accent bg-accent text-white" : "border-border-strong bg-surface text-transparent")}>
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="grid gap-2 @max-[520px]:-mt-px">
        <SectionHead title={L.billingDetails} />
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 @max-[520px]:grid-cols-1">
          <Field id="cl-email" label={L.email} error={p.errors.email}>
            <input {...f("email")} type="email" autoComplete="email" dir="ltr" className={cn(inputCls, "text-start")} />
          </Field>
          <Field id="cl-name" label={L.nameOnCard} error={p.errors.name}>
            <input {...f("name")} autoComplete="cc-name" className={inputCls} />
          </Field>
          <div className="grid content-start gap-1.5">
            <label htmlFor="cl-country" className="flex h-5 items-center text-[13px] font-medium leading-5 text-muted">
              {L.country}
            </label>
            <div className="relative">
              <select id="cl-country" value={p.fields.countryId}
                onChange={(e) => p.onField("countryId", e.target.value)}
                className={cn(inputCls, "appearance-none pe-10")}>
                {p.countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            </div>
          </div>
          <Field id="cl-address" label={L.address} error={p.errors.address}>
            <input {...f("address")} autoComplete="street-address" className={inputCls} />
          </Field>
          <Field id="cl-city" label={L.city} error={p.errors.city}>
            <input {...f("city")} autoComplete="address-level2" className={inputCls} />
          </Field>
          <Field id="cl-postal" label={L.postalCode} error={p.errors.postal}>
            <input {...f("postal")} autoComplete="postal-code" className={inputCls} />
          </Field>
        </div>
      </section>

      <section className="grid gap-2">
        <SectionHead title={L.card}>
          <button type="button" onClick={p.onTestCard}
            className="flex h-8 items-center rounded-[13px] px-3 font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground">
            {L.useTestCard}
          </button>
        </SectionHead>
        <div className="grid grid-cols-[2.2fr_1fr_1fr] gap-x-3 gap-y-2 @max-[520px]:grid-cols-2">
          <Field id="cl-card" label={L.cardNumber} error={p.errors.card}
            className="@max-[520px]:col-span-2">
            <input {...f("card")} inputMode="numeric" autoComplete="cc-number" dir="ltr"
              placeholder="1234 1234 1234 1234" className={inputCls} />
          </Field>
          <Field id="cl-expiry" label={L.expiry} error={p.errors.expiry}>
            <input {...f("expiry")} inputMode="numeric" autoComplete="cc-exp" dir="ltr"
              placeholder="MM/YY" className={inputCls} />
          </Field>
          <Field id="cl-cvc" label={L.cvc} error={p.errors.cvc}>
            <input {...f("cvc")} inputMode="numeric" autoComplete="cc-csc" dir="ltr"
              placeholder="123" className={inputCls} />
          </Field>
        </div>
      </section>

      <div className="grid gap-3">
        {p.payError ? (
          <p role="alert" className="rounded-[14px] bg-danger/10 px-4 py-2.5 font-medium text-danger">
            {p.payError}
          </p>
        ) : null}
        <button type="submit" disabled={p.paying} aria-live="polite"
          className="flex h-[42px] items-center justify-center gap-2 rounded-[14px] bg-accent font-medium text-white transition-colors hover:bg-accent-strong disabled:opacity-60">
          {p.paying ? (
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          ) : null}
          {L.pay} <RollingMoney cents={p.totalCents} currency={p.currency} />
        </button>
        <p className="flex items-center justify-center gap-1.5 text-xs leading-[17px] text-muted">
          <Info className="size-3.5" /> {L.simulated}
        </p>
      </div>
    </div>
  );
}
