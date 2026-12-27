"use client";

import { useCallback, useId, useImperativeHandle, useMemo, useReducer, useRef, useState } from "react";
import { BY_ISO, PHONE_COUNTRIES, capDigits, formatNational, lengthsOf, parsePhoneNumber, splitTrunk, statusOf, toE164, useReducedFlag } from "./phone-input-helpers";
import type { PhoneCountry } from "./phone-input-helpers";

export function usePhoneInput2(params: Record<string, any>) {
  const { countries, countryProp, defaultCountry, defaultValue, error, forwardedRef, id, onCountryChange, onValueChange, validate, value } = params;
const reduced = useReducedFlag();
  const uid = useId();
  const inputId = id ?? `${uid}-number`;
  const listId = `${uid}-list`;
  const hintId = `${inputId}-hint`, errorId = `${inputId}-error`;
  const optionId = (key: string) => `${uid}-opt-${key}`;

  const pool = useMemo(() => countries?.length ? PHONE_COUNTRIES.filter((entry: any) => countries.includes(entry.iso)) : PHONE_COUNTRIES, [countries]);
  const fallback = BY_ISO.get(defaultCountry) ?? PHONE_COUNTRIES[0]!;

  const [state, setState] = useState(() => {
    const parsed = parsePhoneNumber(value ?? defaultValue ?? "", pool);
    return parsed ? { iso: parsed.country.iso, digits: parsed.national } : { iso: fallback.iso, digits: "" };
  });
  const iso = countryProp ?? state.iso;
  const current = BY_ISO.get(iso) ?? fallback;
  const digits = state.digits;
  const e164 = toE164(current, digits);

  // A controlled value that differs from what the field last produced is read back in.
  const [seenValue, setSeenValue] = useState(value);
  if (value !== seenValue) {
    setSeenValue(value);
    if (value !== undefined && value !== e164) {
      const parsed = parsePhoneNumber(value, pool);
      setState(parsed ? { iso: parsed.country.iso, digits: parsed.national } : { iso, digits: "" });
    }
  }

  const formatted = formatNational(current, digits);
  const status = statusOf(current, digits);
  const [touched, setTouched] = useState(false);
  const lengths = lengthsOf(current);
  const lengthCopy = lengths.length === 1 ? `${lengths[0]}` : `${lengths.slice(0, -1).join(", ")} or ${lengths[lengths.length - 1]}`;
  const builtIn = validate && touched && (status === "incomplete" || status === "too-long") ? `Numbers in ${current.name} have ${lengthCopy} digits` : undefined;
  const message = error ?? builtIn;

  /* The guide: the rest of the example number, in the shape this country expects, drawn faintly after what was typed. */
  const guide = useMemo(() => {
    const [trunk, rest] = splitTrunk(current, digits);
    if (rest.length >= current.example.length) return "";
    const full = formatNational(current, trunk + rest + current.example.slice(rest.length));
    return full.startsWith(formatted) ? full.slice(formatted.length) : "";
  }, [current, digits, formatted]);

  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(forwardedRef, () => inputRef.current as HTMLInputElement);
  const pendingCaret = useRef<number | null>(null);
  const [, rerender] = useReducer((count: number) => count + 1, 0);

  const emit = useCallback((entry: PhoneCountry, nextDigits: string) => {
    const nextStatus = statusOf(entry, nextDigits);
    onValueChange?.(toE164(entry, nextDigits), { country: entry, formatted: formatNational(entry, nextDigits), status: nextStatus, valid: nextStatus === "valid" });
  }, [onValueChange]);

  const setNumber = (nextDigits: string, caretDigits: number | null, entry: any = current) => {
    const capped = capDigits(entry, nextDigits);
    pendingCaret.current = caretDigits === null ? null : Math.min(caretDigits, capped.length);
    if (entry.iso !== current.iso) onCountryChange?.(entry.iso);
    // Nothing changed (a refused digit): React restores the old text after this handler, so the caret is placed on the next render.
    if (capped === digits && entry.iso === current.iso) { rerender(); return; }
    setState({ iso: entry.iso, digits: capped });
    emit(entry, capped);
  };
  return { current, digits, e164, emit, errorId, formatted, guide, hintId, inputId, inputRef, listId, message, optionId, pendingCaret, pool, reduced, setNumber, setState, setTouched, status, uid };
}

