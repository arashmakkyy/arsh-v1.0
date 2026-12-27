"use client";

import { forwardRef, useCallback, useEffect, useLayoutEffect, useState } from "react";
import type { ClipboardEvent as ReactClipboardEvent, CSSProperties, FocusEvent as ReactFocusEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { motionTokens } from "./motion";
import styles from "./phone-input.classes";
import { cn } from "./cn";
import { PhoneInputView } from "./phone-input-view";
import { CLOSED_RADIUS, GLIDE, GROW, PAGE, blur, capDigits, caretAfterDigits, enterEase, flagOf, layerFade, layerVariants, lengthsOf, matchesQuery, onlyDigits, parsePhoneNumber, standardEase } from "./phone-input-helpers";
import { MessageRow } from "./phone-input-helpers-2";
import type { PhoneCountry, PhoneInputDetails } from "./phone-input-helpers";
import { usePhoneInput1 } from "./phone-input-hook";
import { usePhoneInput2 } from "./phone-input-hook-2";

export { PHONE_COUNTRIES, flagOf, formatNational, formatPhoneNumber, parsePhoneNumber } from "./phone-input-helpers";
export type { PhoneCountry, PhoneInputDetails, PhoneStatus } from "./phone-input-helpers";

export interface PhoneInputProps {
  label: string;
  hideLabel?: boolean;
  /** The number in E.164, such as "+14155550132". An empty string clears the field. */
  value?: string;
  defaultValue?: string;
  /** Fires on every edit with the E.164 number (empty when there are no digits) and its parsed details. */
  onValueChange?: (value: string, details: PhoneInputDetails) => void;
  /** ISO code of the selected country. */
  country?: string;
  /** ISO code used until someone picks a country or enters an international number. */
  defaultCountry?: string;
  onCountryChange?: (iso: string) => void;
  /** Limit the picker to these ISO codes. */
  countries?: string[];
  /** Pinned at the top of the picker under "Suggested". */
  preferredCountries?: string[];
  description?: string;
  /** Replaces the built-in validation message. */
  error?: string;
  /** Show a message after blur when the number is incomplete. On by default. */
  validate?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** Adds a hidden input carrying the E.164 value for native form submission. */
  name?: string;
  id?: string;
  className?: string;
  onBlur?: (event: ReactFocusEvent<HTMLInputElement>) => void;
}

/**
 * A phone number field with a country picker. The country button grows into a searchable list, the number formats as it is
 * typed with a faint guide showing the rest of the expected shape, pasted or autofilled international numbers pick their own
 * country, and the value comes out in E.164. Typing "+" in the number jumps into the picker with a calling code search.
 */
export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput({
  label, hideLabel = false, value, defaultValue, onValueChange, country: countryProp, defaultCountry = "US", onCountryChange, countries,
  preferredCountries = ["US", "CA", "GB"], description, error, validate = true, disabled = false, required, name, id, className, onBlur,
}, forwardedRef) {
  const { current, digits, e164, emit, errorId, formatted, guide, hintId, inputId, inputRef, listId, message, optionId, pendingCaret, pool, reduced, setNumber, setState, setTouched, status, uid } = usePhoneInput2({ countries, countryProp, defaultCountry, defaultValue, error, forwardedRef, id, onCountryChange, onValueChange, validate, value });

  function placeCaret() {
    const input = inputRef.current, count = pendingCaret.current;
    pendingCaret.current = null;
    if (!input || count === null || document.activeElement !== input) return;
    const position = caretAfterDigits(input.value, count);
    input.setSelectionRange(position, position);
  }
  useLayoutEffect(placeCaret);

  const [announcement, setAnnouncement] = useState("");

  /* ---------------------------------------------- Number entry ---------------------------------------------- */

  function onNumberChange(input: HTMLInputElement) {
    const raw = input.value;
    // Autofill and dropped text arrive as a change: an international number chooses its own country.
    if (raw.includes("+") || (/^\s*00/.test(raw) && onlyDigits(raw).length > 6)) {
      const parsed = parsePhoneNumber(raw.slice(Math.max(0, raw.indexOf("+"))), pool);
      if (parsed && parsed.national) {
        if (parsed.country.iso !== current.iso) setAnnouncement(`Country set to ${parsed.country.name}`);
        setNumber(parsed.national, parsed.national.length, parsed.country);
        return;
      }
    }
    const caret = input.selectionStart ?? raw.length;
    setNumber(onlyDigits(raw), onlyDigits(raw.slice(0, caret)).length);
  }

  function onNumberKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    if (event.key === "+" && !event.metaKey && !event.ctrlKey) { event.preventDefault(); openList("+"); return; }
    const start = input.selectionStart ?? 0, end = input.selectionEnd ?? 0;
    if (start !== end || event.metaKey || event.ctrlKey || event.altKey) return;
    // Deleting a separator deletes the digit beside it instead of doing nothing.
    if (event.key === "Backspace" && start > 0 && !/\d/.test(input.value[start - 1]!)) {
      event.preventDefault();
      const index = onlyDigits(input.value.slice(0, start)).length;
      if (index > 0) setNumber(digits.slice(0, index - 1) + digits.slice(index), index - 1);
    }
    if (event.key === "Delete" && start < input.value.length && !/\d/.test(input.value[start]!)) {
      event.preventDefault();
      const index = onlyDigits(input.value.slice(0, start)).length;
      setNumber(digits.slice(0, index) + digits.slice(index + 1), index);
    }
  }

  function onPaste(event: ReactClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text");
    if (!text) return;
    event.preventDefault();
    const input = event.currentTarget;
    const parsed = /^\s*(\+|00)/.test(text) ? parsePhoneNumber(text, pool) : null;
    if (parsed) {
      if (parsed.country.iso !== current.iso) setAnnouncement(`Country set to ${parsed.country.name}`);
      setNumber(parsed.national, parsed.national.length, parsed.country);
      return;
    }
    let pasted = onlyDigits(text);
    // "1 415 555 0132" pasted into a US field: the leading calling code is dropped when the number would not fit otherwise.
    if (pasted.startsWith(current.dial) && pasted.length > capDigits(current, pasted).length) pasted = pasted.slice(current.dial.length);
    // A whole number replaces what was there; a fragment goes in at the caret.
    if (pasted.length >= Math.min(...lengthsOf(current))) { setNumber(pasted, pasted.length); return; }
    const a = onlyDigits(input.value.slice(0, input.selectionStart ?? 0)).length;
    const b = onlyDigits(input.value.slice(0, input.selectionEnd ?? 0)).length;
    setNumber(digits.slice(0, a) + pasted + digits.slice(b), a + pasted.length);
  }

  /* ---------------------------------------------- Country picker ---------------------------------------------- */

  const { activeKey, anchorW, controlRef, hh, ho, hy, keyNav, listFaceRef, measureRef, open, orderOf, pendingFocus, query, radius, roll, rootRef, rowRefs, rows, scrollIntent, scrollRef, searchRef, sections, setActive, setOpen, setQuery, setRoll, shapeH, shapeW, triggerRef } = usePhoneInput1({ inputRef, pool, preferredCountries, reduced });

  function openList(seed = "") {
    if (disabled || open) return;
    setQuery(seed);
    const selectedRow = seed ? null : sections.flatMap(section => section.rows).find(row => row.entry.iso === current.iso && !row.key.startsWith("p-")) ?? null;
    setActive(selectedRow?.key ?? null);
    scrollIntent.current = true;
    pendingFocus.current = "search";
    setAnnouncement("");
    setOpen(true);
  }
  const close = useCallback((focus: "trigger" | "number" | null) => {
    pendingFocus.current = focus;
    setOpen(false);
  }, [setOpen]);

  function pick(entry: PhoneCountry | undefined) {
    if (!entry) return;
    if (entry.iso !== current.iso) {
      setRoll(Math.sign((orderOf.get(entry.iso) ?? 0) - (orderOf.get(current.iso) ?? 0)) || 1);
      const nextDigits = capDigits(entry, digits);
      if (countryProp === undefined) setState({ iso: entry.iso, digits: nextDigits });
      else setState(last => ({ ...last, digits: nextDigits }));
      onCountryChange?.(entry.iso);
      emit(entry, nextDigits);
      setAnnouncement(`${entry.name}, +${entry.dial}`);
    }
    close("number");
  }

  function move(key: string | null | undefined) {
    if (!key) return;
    scrollIntent.current = true;
    keyNav.current = true;
    setActive(key);
  }

  function onSearchKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    const at = rows.findIndex(row => row.key === activeKey);
    switch (event.key) {
      case "ArrowDown": event.preventDefault(); move(rows[Math.min(rows.length - 1, at + 1)]?.key); return;
      case "ArrowUp": event.preventDefault(); move(rows[Math.max(0, at - 1)]?.key); return;
      case "PageDown": event.preventDefault(); move(rows[Math.min(rows.length - 1, at + PAGE)]?.key); return;
      case "PageUp": event.preventDefault(); move(rows[Math.max(0, at - PAGE)]?.key); return;
      case "Home": if (query) return; event.preventDefault(); move(rows[0]?.key); return;
      case "End": if (query) return; event.preventDefault(); move(rows[rows.length - 1]?.key); return;
      case "Enter": event.preventDefault(); pick(rows[at]?.entry); return;
      case "Escape": event.preventDefault(); event.stopPropagation(); close("trigger"); return;
      case "Tab": close(null); return;
    }
  }

  function onTriggerKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); openList(); return; }
    if (event.key.length === 1 && event.key !== " " && !event.metaKey && !event.ctrlKey && !event.altKey) { event.preventDefault(); openList(event.key); }
  }

  function onQuery(next: string) {
    setQuery(next);
    keyNav.current = true;
    setActive(null);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    const text = next.trim().toLowerCase();
    const count = text && text !== "+" ? pool.filter(entry => matchesQuery(entry, text)).length : pool.length;
    setAnnouncement(text ? count ? `${count} ${count === 1 ? "country" : "countries"}` : "No matches" : "");
  }

  useEffect(() => {
    if (!open) return;
    const down = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target as Node)) close(null); };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [close, open]);

  const onRootBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (open && next && !event.currentTarget.contains(next)) close(null);
  };

  const showCheck = status === "valid";
  const invalid = !!message;
  const describedBy = cn(description ? hintId : null, message ? errorId : null) || undefined;
  const rootStyle = { "--pi-closed-r": `${CLOSED_RADIUS}px` } as CSSProperties;

  const face = (entry: PhoneCountry) => <>
    <span className={styles.flag} aria-hidden="true">{flagOf(entry.iso)}</span>
    <span className={styles.dial}>+{entry.dial}</span>
  </>;

  return <PhoneInputView {...{ AnimatePresence, Check, ChevronDown, GLIDE, GROW, MessageRow, Search, X, activeKey, anchorW, announcement, blur, className, close, cn, controlRef, current, describedBy, description, digits, disabled, e164, enterEase, errorId, face, flagOf, formatted, guide, hh, hideLabel, hintId, ho, hy, inputId, inputRef, invalid, keyNav, label, layerFade, layerVariants, listFaceRef, listId, measureRef, message, motion, motionTokens, name, onBlur, onNumberChange, onNumberKeyDown, onPaste, onQuery, onRootBlur, onSearchKeyDown, onTriggerKeyDown, open, openList, optionId, pick, query, radius, reduced, required, roll, rootRef, rootStyle, rowRefs, rows, scrollRef, searchRef, sections, setActive, setTouched, shapeH, shapeW, showCheck, standardEase, styles, triggerRef, uid }} />;
});

PhoneInput.displayName = "PhoneInput";

export default PhoneInput;

