import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { CheckoutForm, type Fields } from "./form";
import { formatMoney } from "./money";
import { motionTokens, pickTransition } from "./motion";
import { Receipt, type ReceiptInfo } from "./receipt";
import { SAMPLE_ADDONS, SAMPLE_COUNTRIES, SAMPLE_PLANS, sampleCoupon } from "./sample-data";
import { Summary, type Totals } from "./summary";
import { DEFAULT_LABELS, type CheckoutLiveProps } from "./types";

const INITIAL_FIELDS: Fields = {
  email: "emma@northwind.studio", name: "Emma Collins", countryId: "DE",
  address: "Torstraße 109", city: "Berlin", postal: "10119",
  card: "", expiry: "", cvc: "",
};
function network(card: string): string {
  const d = card.replace(/\D/g, "");
  if (d.startsWith("4")) return "Visa";
  if (/^5[1-5]/.test(d)) return "Mastercard";
  if (/^3[47]/.test(d)) return "Amex";
  if (d.startsWith("6")) return "Discover";
  return "Card";
}

export function CheckoutLive(props: CheckoutLiveProps) {
  const plans = props.plans ?? SAMPLE_PLANS;
  const addons = props.addons ?? SAMPLE_ADDONS;
  const countries = props.countries ?? SAMPLE_COUNTRIES;
  const discount = props.yearlyDiscount ?? 0.2;
  const currency = props.currency ?? "USD";
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion();
  const [planId, setPlanId] = useState(props.defaultPlan ?? "team");
  const [seats, setSeats] = useState(props.defaultSeats ?? 8);
  const [billing, setBilling] = useState(props.defaultBilling ?? "yearly");
  const [addonIds, setAddonIds] = useState<string[]>(props.defaultAddons ?? ["support"]);
  const [fields, setFields] = useState<Fields>(INITIAL_FIELDS);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [coupon, setCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string>();
  const [couponBusy, setCouponBusy] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string>();
  const [receipt, setReceipt] = useState<ReceiptInfo | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const plan = plans.find((x) => x.id === planId) ?? plans[0]!;
  const country = countries.find((c) => c.id === fields.countryId) ?? countries[0]!;
  const months = billing === "yearly" ? 12 : 1;
  const factor = billing === "yearly" ? (1 - discount) * 12 : 1;
  const seatCents = Math.round(plan.monthlyCents * (billing === "yearly" ? 1 - discount : 1));

  const totals: Totals = useMemo(() => {
    const lines = [{
      id: "plan", name: `${plan.name} ${labels.planSuffix}`,
      sub: billing === "yearly"
        ? `${seats} ${labels.seats.toLowerCase()} × ${formatMoney(seatCents, currency)} × 12 ${labels.months}`
        : `${seats} ${labels.seats.toLowerCase()} × ${formatMoney(seatCents, currency)}`,
      cents: Math.round(plan.monthlyCents * factor) * seats,
    }, ...addons.filter((a) => addonIds.includes(a.id)).map((a) => ({
      id: a.id, name: a.name,
      sub: billing === "yearly" ? labels.billedYearly : labels.billedMonthly,
      cents: Math.round(a.monthlyCents * factor),
    }))];
    const subtotal = lines.reduce((s, l) => s + l.cents, 0);
    const disc = coupon ? Math.round(subtotal * coupon.percent / 100) : 0;
    const tax = Math.round((subtotal - disc) * country.taxRate);
    return { lines, subtotal, discount: disc, tax, total: subtotal - disc + tax, taxLabel: country.taxLabel };
  }, [plan, seats, billing, addonIds, addons, coupon, country, currency, factor, seatCents, labels]);

  const setField = (k: keyof Fields, v: string) => {
    let value = v;
    if (k === "card") value = v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
    if (k === "expiry") {
      const d = v.replace(/\D/g, "").slice(0, 4);
      value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    }
    if (k === "cvc") value = v.replace(/\D/g, "").slice(0, 4);
    setFields((s) => ({ ...s, [k]: value }));
    setErrors((s) => ({ ...s, [k]: undefined }));
  };

  function validate(): boolean {
    const e: Partial<Record<keyof Fields, string>> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) e.email = "Enter a valid email.";
    if (!fields.name.trim()) e.name = "Enter the name on the card.";
    if (!fields.address.trim()) e.address = "Enter your address.";
    if (!fields.city.trim()) e.city = "Enter your city.";
    if (country.postalPattern && !country.postalPattern.test(fields.postal.trim()))
      e.postal = country.postalHint ?? "Enter a valid postal code.";
    if (fields.card.replace(/\D/g, "").length < 15) e.card = "Enter the card number.";
    const m = fields.expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) e.expiry = "Use MM/YY.";
    if (fields.cvc.length < 3) e.cvc = "Enter the CVC.";
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) rootRef.current?.querySelector<HTMLElement>(`#cl-${first}`)?.focus();
    return !first;
  }

  async function pay(method?: string) {
    if (!method && !validate()) return;
    setPayError(undefined); setPaying(true);
    try {
      const order = {
        planId, seats, billing, addonIds, couponCode: coupon?.code,
        countryId: country.id, email: fields.email, name: fields.name,
        subtotalCents: totals.subtotal, discountCents: totals.discount,
        taxCents: totals.tax, totalCents: totals.total, currency,
      };
      if (props.onPay) await props.onPay(order);
      else {
        await new Promise((r) => setTimeout(r, 1400));
        if (!method && fields.card.replace(/\D/g, "") === "4000000000000002")
          throw new Error("Your card was declined. Try another card.");
      }
      setReceipt({
        orderId: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
        paidWith: method ?? `${network(fields.card)} ${labels.ending} ${fields.card.replace(/\D/g, "").slice(-4)}`,
        date: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date()),
        email: fields.email, planName: plan.name, seats,
      });
      requestAnimationFrame(() =>
        rootRef.current?.querySelector<HTMLElement>("[data-receipt-heading]")?.focus());
    } catch (err) {
      setPayError(err instanceof Error ? err.message : "Payment failed. Try again.");
    } finally { setPaying(false); }
  }

  async function applyCoupon() {
    setCouponBusy(true); setCouponError(undefined);
    try {
      const r = await (props.validateCoupon ?? sampleCoupon)(couponInput);
      if (r.ok) { setCoupon({ code: r.code, percent: r.percent }); setCouponOpen(false); setCouponInput(""); }
      else setCouponError(r.message);
    } finally { setCouponBusy(false); }
  }
  void months;

  return (
    <div ref={rootRef} className={cn("@container w-full max-w-[1040px] text-[13px] leading-[18.85px] tracking-[-0.005em] text-foreground", props.className)}>
      <span className="sr-only">{labels.expressCheckout}</span>
      <AnimatePresence mode="wait" initial={false}>
        {receipt ? (
          <motion.div key="receipt"
            initial={{ opacity: 0, y: reduced ? 0 : 16 }} animate={{ opacity: 1, y: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.gentle)}>
            <Receipt labels={labels} totals={totals} currency={currency} coupon={coupon}
              info={receipt} onStartOver={() => { setReceipt(null); setCoupon(null); }} />
          </motion.div>
        ) : (
          <motion.form key="form" noValidate
            onSubmit={(e) => { e.preventDefault(); void pay(); }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.reduced.fade)}
            className="grid items-start gap-6 @min-[760px]:grid-cols-[minmax(0,1fr)_380px]">
            <div className="order-2 @min-[760px]:order-1">
              <CheckoutForm labels={labels} plans={plans} addons={addons} countries={countries}
                planId={planId} seats={seats} billing={billing} addonIds={addonIds}
                yearlyDiscount={discount} currency={currency} fields={fields} errors={errors}
                totalCents={totals.total} paying={paying} payError={payError}
                onPlan={setPlanId} onSeats={(n) => setSeats(Math.min(500, Math.max(1, n)))}
                onBilling={setBilling}
                onAddon={(id) => setAddonIds((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id])}
                onField={setField}
                onTestCard={() => setFields((s) => ({ ...s, card: "4242 4242 4242 4242", expiry: "08/29", cvc: "314" }))}
                onExpress={(m) => void pay(m)} />
            </div>
            <div className="order-1 @min-[760px]:order-2">
              <Summary labels={labels} totals={totals} currency={currency} coupon={coupon}
                couponOpen={couponOpen} couponInput={couponInput} couponError={couponError}
                couponBusy={couponBusy} paid={false} summaryOpen={summaryOpen}
                onCouponOpen={() => setCouponOpen(true)} onCouponInput={setCouponInput}
                onCouponApply={() => void applyCoupon()} onCouponRemove={() => setCoupon(null)}
                onCouponClose={() => setCouponOpen(false)}
                onToggleSummary={() => setSummaryOpen((s) => !s)} />
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
