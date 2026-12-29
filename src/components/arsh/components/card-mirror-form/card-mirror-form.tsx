import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Check, LoaderCircle } from "lucide-react";
import {
  brandLabel, cvcLength, detectBrand, digitsOnly, formatExpiry, formatNumber,
  numberLength, validateCard, type CardErrors,
} from "./card-utils";
import type { FaceData } from "./card-parts";
import { CardStage } from "./card-stage";
import { CardFieldInput } from "./fields";
import type { CardBrand, CardField, CardMirrorFormProps, CardMirrorTestCard } from "./types";

type Phase = "idle" | "pending" | "success" | "error";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function CardMirrorForm({
  title = "Pay with card", issuer = "Fieldnote", submitLabel = "Pay $48.00",
  pendingLabel = "Processing", successLabel = "Paid", namePlaceholder = "Your name",
  defaultValues, onSubmit, onBrandChange, testCards, maskNumber = true, tilt = true,
  speed = 1, accent, className, style,
}: CardMirrorFormProps) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion() ?? false;
  const [number, setNumber] = useState(() => formatNumber(defaultValues?.number ?? ""));
  const [name, setName] = useState(defaultValues?.name ?? "");
  const [expiry, setExpiry] = useState(() => formatExpiry(defaultValues?.expiry ?? ""));
  const [cvc, setCvc] = useState(() => digitsOnly(defaultValues?.cvc ?? ""));
  const [focused, setFocused] = useState<CardField | null>(null);
  const [touched, setTouched] = useState<Partial<Record<CardField, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [phaseMessage, setPhaseMessage] = useState("");
  const [activeTest, setActiveTest] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(false);
  const refs = {
    number: useRef<HTMLInputElement>(null), name: useRef<HTMLInputElement>(null),
    expiry: useRef<HTMLInputElement>(null), cvc: useRef<HTMLInputElement>(null),
  };
  const typeToken = useRef(0);

  const digits = digitsOnly(number);
  const brand = detectBrand(number);
  const [prevBrand, setPrevBrand] = useState<CardBrand>(brand);
  const brandRef = useRef(brand);
  useEffect(() => {
    if (brandRef.current !== brand) {
      setPrevBrand(brandRef.current);
      brandRef.current = brand;
      onBrandChange?.(brand);
    }
  }, [brand, onBrandChange]);

  const allErrors = validateCard({ number, name, expiry, cvc });
  const errors: CardErrors = {};
  (Object.keys(allErrors) as CardField[]).forEach((f) => {
    if (submitted || touched[f]) errors[f] = allErrors[f];
  });

  const focusField = useCallback((field: CardField) => refs[field].current?.focus(), []);

  const handleFocus = (field: CardField) => {
    setFocused(field);
    if (field === "cvc" && brand !== "amex") setFlipped(true);
    else if (field !== "cvc") setFlipped(false);
  };
  const handleBlur = (field: CardField) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setFocused((f) => (f === field ? null : f));
  };

  const typeTestCard = async (card: CardMirrorTestCard) => {
    const token = ++typeToken.current;
    setActiveTest(card.label); setPhase("idle"); setSubmitted(false); setTouched({});
    const step = 34 / Math.max(speed, 0.1);
    const type = async (text: string, apply: (v: string) => void) => {
      for (let i = 1; i <= text.length; i += 1) {
        if (typeToken.current !== token) return false;
        apply(text.slice(0, i));
        await sleep(step);
      }
      return true;
    };
    setNumber(""); setName(""); setExpiry(""); setCvc("");
    focusField("number");
    if (!(await type(digitsOnly(card.number), (v) => setNumber(formatNumber(v))))) return;
    focusField("name");
    if (!(await type(card.name, setName))) return;
    focusField("expiry");
    if (!(await type(digitsOnly(card.expiry), (v) => setExpiry(formatExpiry(v))))) return;
    focusField("cvc");
    if (!(await type(digitsOnly(card.cvc), setCvc))) return;
    await sleep(420 / Math.max(speed, 0.1));
    if (typeToken.current !== token) return;
    refs.cvc.current?.blur();
    setFlipped(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    typeToken.current += 1;
    setSubmitted(true);
    const errs = validateCard({ number, name, expiry, cvc });
    const first = (["number", "name", "expiry", "cvc"] as CardField[]).find((f) => errs[f]);
    if (first) {
      focusField(first);
      return;
    }
    const exp = digitsOnly(expiry);
    const payload = {
      number: digits, name: name.trim(), month: exp.slice(0, 2), year: exp.slice(2),
      cvc, brand, last4: digits.slice(-4),
    };
    setPhase("pending");
    setPhaseMessage(pendingLabel);
    try {
      if (onSubmit) await onSubmit(payload);
      else await sleep(1200);
      setPhase("success");
      setPhaseMessage(`${successLabel} with ${brandLabel[brand] || "card"} ending in ${payload.last4}`);
    } catch (err) {
      setPhase("error");
      setPhaseMessage(err instanceof Error ? err.message : "Payment declined");
    }
  };

  const face: FaceData = {
    brand, prevBrand, issuer, digits,
    masked: maskNumber && focused !== "number",
    name, namePlaceholder, expiryDigits: digitsOnly(expiry), cvc, focused,
    accentColor: accent ?? "var(--accent)", reduced, onFocusField: focusField,
  };

  return (
    <div className={`@container w-full ${className ?? ""}`} style={style}>
      <div className="flex flex-col items-center gap-2 min-[720px]:flex-row min-[720px]:gap-14">
        <CardStage face={face} flipped={flipped} onFlipChange={setFlipped} tilt={tilt} reduced={reduced} />

        <form
          className="flex w-full max-w-[440px] flex-col gap-5 min-[720px]:w-[325px] min-[720px]:shrink-0"
          aria-label={title || "Card details"}
          onSubmit={handleSubmit}
          noValidate
        >
          {title ? <h3 className="text-[15px] font-medium leading-[17px] tracking-[-0.03em] text-foreground">{title}</h3> : null}
          <div className="flex flex-col gap-4">
            <CardFieldInput id={`${uid}-number`} field="number" label="Card number" error={errors.number}
              inputRef={refs.number} onFocusField={handleFocus} brand={brand}
              input={{
                value: number, placeholder: "1234 1234 1234 1234", autoComplete: "cc-number",
                inputMode: "numeric", onBlur: () => handleBlur("number"),
                onChange: (e) => {
                  const next = formatNumber(e.target.value);
                  setNumber(next); setActiveTest(null);
                  if (digitsOnly(next).length === numberLength(detectBrand(next))) focusField("name");
                },
              }}
            />
            <CardFieldInput
              id={`${uid}-name`} field="name" label="Name on card" error={errors.name}
              inputRef={refs.name} onFocusField={handleFocus}
              input={{
                value: name, placeholder: "Jordan Hayes", autoComplete: "cc-name",
                onBlur: () => handleBlur("name"),
                onChange: (e) => { setName(e.target.value); setActiveTest(null); },
              }}
            />
            <div className="grid grid-cols-2 gap-3">
              <CardFieldInput
                id={`${uid}-expiry`} field="expiry" label="Expiry" error={errors.expiry}
                inputRef={refs.expiry} onFocusField={handleFocus}
                input={{
                  value: expiry, placeholder: "MM / YY", autoComplete: "cc-exp", inputMode: "numeric",
                  onBlur: () => handleBlur("expiry"),
                  onChange: (e) => {
                    const next = formatExpiry(e.target.value);
                    setExpiry(next); setActiveTest(null);
                    if (digitsOnly(next).length === 4) focusField("cvc");
                  },
                }}
              />
              <CardFieldInput
                id={`${uid}-cvc`} field="cvc" label="CVC" error={errors.cvc}
                hint={brand === "amex" ? "On the front" : "On the back"}
                inputRef={refs.cvc} onFocusField={handleFocus}
                input={{
                  value: cvc, placeholder: brand === "amex" ? "1234" : "123", autoComplete: "cc-csc",
                  inputMode: "numeric", onBlur: () => handleBlur("cvc"),
                  onChange: (e) => {
                    setCvc(digitsOnly(e.target.value).slice(0, cvcLength(brand)));
                    setActiveTest(null);
                  },
                }}
              />
            </div>
          </div>

          {testCards?.length ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              {testCards.map((card) => (
                <button
                  key={card.label}
                  type="button"
                  aria-pressed={activeTest === card.label}
                  onClick={() => void typeTestCard(card)}
                  className={`h-8 cursor-pointer rounded-[13px] border px-3 text-[13px] font-medium text-foreground transition-colors ${
                    activeTest === card.label
                      ? "border-[var(--border-strong)] bg-[var(--surface-muted)]"
                      : "border-[var(--border-subtle)] bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  {card.label}
                </button>
              ))}
            </div>
          ) : null}

          <div className="flex flex-col gap-1">
            <button
              type="submit"
              disabled={phase === "pending"}
              className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-[var(--accent)] bg-[var(--accent)] px-4 text-[13px] font-medium text-[var(--accent-foreground)] transition-opacity disabled:cursor-default disabled:opacity-80"
            >
              {phase === "pending" ? (
                <><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />{pendingLabel}</>
              ) : phase === "success" ? (
                <><Check aria-hidden="true" className="size-4" />{successLabel}</>
              ) : (
                submitLabel
              )}
            </button>
            <div className="min-h-[32px]">
              {phase === "error" ? (
                <p role="alert" className="pt-1.5 text-xs text-[var(--danger)]">{phaseMessage}</p>
              ) : null}
            </div>
          </div>
          <span aria-live="polite" className="sr-only">
            {phase === "pending" || phase === "success"
              ? phaseMessage
              : brand !== "unknown"
                ? `${brandLabel[brand]} detected`
                : ""}
          </span>
        </form>
      </div>
    </div>
  );
}
