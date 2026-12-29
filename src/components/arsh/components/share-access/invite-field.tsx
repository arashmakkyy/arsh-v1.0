"use client";

import { CircleAlert, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { Avatar, DANGER_TEXT } from "./parts";
import { EMAIL_RE } from "./types";
import type { ShareAccessContact, ShareAccessLabels } from "./types";

export interface InviteChip extends ShareAccessContact {
  key: string;
  valid: boolean;
}

interface InviteFieldProps {
  chips: InviteChip[];
  directory: readonly ShareAccessContact[];
  excludedEmails: ReadonlySet<string>;
  labels: ShareAccessLabels;
  errorId: string;
  onChipsChange: (chips: InviteChip[]) => void;
  onSubmit: () => void;
  announce: (message: string) => void;
}

function matches(contact: ShareAccessContact, query: string): boolean {
  const q = query.toLowerCase();
  const nameParts = (contact.name ?? "").toLowerCase().split(/\s+/);
  return nameParts.some((part) => part.startsWith(q)) || contact.email.toLowerCase().startsWith(q);
}

export function InviteField(props: InviteFieldProps) {
  const { chips, directory, excludedEmails, labels, errorId, onChipsChange, onSubmit, announce } = props;
  const reduce = useReducedMotion();
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [marked, setMarked] = useState<string | null>(null);

  const suggestions = useMemo(() => {
    const query = text.trim();
    if (!query) return [];
    const chipEmails = new Set(chips.map((c) => c.email.toLowerCase()));
    return directory
      .filter((c) => !excludedEmails.has(c.email.toLowerCase()) && !chipEmails.has(c.email.toLowerCase()))
      .filter((c) => matches(c, query))
      .slice(0, 5);
  }, [text, directory, excludedEmails, chips]);

  const showList = open && suggestions.length > 0;
  const active = showList ? suggestions[Math.min(highlight, suggestions.length - 1)] : undefined;
  const invalid = chips.filter((c) => !c.valid);

  function addChip(contact: ShareAccessContact) {
    const valid = EMAIL_RE.test(contact.email.trim());
    const chip: InviteChip = { ...contact, email: contact.email.trim(), key: contact.email.toLowerCase(), valid };
    if (chips.some((c) => c.key === chip.key)) { setText(""); return; }
    onChipsChange([...chips, chip]);
    setText("");
    setHighlight(0);
    setMarked(null);
    announce(valid
      ? `${contact.name ?? contact.email} added`
      : `${contact.email} added, not a valid email`);
    inputRef.current?.focus();
  }

  function commitText() {
    const value = text.trim();
    if (!value) return false;
    const exact = directory.find(
      (c) => (c.name ?? "").toLowerCase() === value.toLowerCase()
        || c.email.toLowerCase() === value.toLowerCase(),
    );
    addChip(exact ?? { email: value });
    return true;
  }

  function removeChip(chip: InviteChip) {
    onChipsChange(chips.filter((c) => c.key !== chip.key));
    setMarked(null);
    announce(`${chip.name ?? chip.email} removed`);
    inputRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!suggestions.length) return;
      event.preventDefault();
      setOpen(true);
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setHighlight((h) => (h + delta + suggestions.length) % suggestions.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (active) addChip(active);
      else if (!commitText() && chips.length) onSubmit();
    } else if (event.key === "," || event.key === ";" || event.key === "Tab") {
      if (text.trim()) { event.preventDefault(); commitText(); }
    } else if (event.key === " " && text.includes("@")) {
      event.preventDefault();
      commitText();
    } else if (event.key === "Backspace" && !text && chips.length) {
      const last = chips[chips.length - 1] as InviteChip;
      if (marked === last.key) removeChip(last);
      else setMarked(last.key);
    } else if (event.key === "Escape") {
      setText("");
      setOpen(false);
      setMarked(null);
    }
  }

  return (
    <div className="relative">
      <div
        className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-[14px] border border-border bg-surface py-1.5 ps-2 pe-1.5 transition-colors focus-within:border-accent"
        onClick={() => inputRef.current?.focus()}
      >
        <AnimatePresence initial={false}>
          {chips.map((chip) => (
            <motion.span
              key={chip.key}
              layout={!reduce}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
              transition={pickTransition(reduce, motionTokens.spring.snappy)}
              className={
                "flex h-[30px] max-w-full items-center gap-1.5 rounded-full ps-1 pe-0.5 text-[13px] leading-[18.85px] "
                + (chip.valid ? "bg-surface-muted text-foreground" : "")
                + (marked === chip.key ? " shadow-[0_0_0_1.5px_var(--accent)]" : "")
              }
              style={chip.valid ? undefined : {
                color: DANGER_TEXT,
                backgroundColor: "color-mix(in oklab, var(--danger) 12%, var(--surface))",
              }}
            >
              {chip.valid
                ? <Avatar name={chip.name} email={chip.email} src={chip.src} size={22} />
                : <CircleAlert className="ms-1 size-4 shrink-0" strokeWidth={1.5} aria-hidden />}
              <span className="max-w-[220px] truncate"><bdi dir="ltr">{chip.name ?? chip.email}</bdi></span>
              <button
                type="button"
                aria-label={`Remove ${chip.name ?? chip.email}`}
                onClick={(e) => { e.stopPropagation(); removeChip(chip); }}
                className="flex size-[22px] shrink-0 items-center justify-center rounded-full outline-none transition-colors hover:bg-border-subtle focus-visible:shadow-[var(--focus-ring)]"
              >
                <X className="size-3.5" strokeWidth={1.5} aria-hidden />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={labels.placeholder}
          aria-expanded={showList}
          aria-controls={showList ? listboxId : undefined}
          aria-activedescendant={active ? `${listboxId}-${active.email}` : undefined}
          aria-autocomplete="list"
          aria-invalid={invalid.length > 0 || undefined}
          aria-describedby={invalid.length ? errorId : undefined}
          value={text}
          placeholder={chips.length ? undefined : labels.placeholder}
          autoComplete="off"
          spellCheck={false}
          className="h-[30px] min-w-0 flex-1 basis-16 bg-transparent px-1.5 text-[13px] leading-[18.85px] text-foreground outline-none placeholder:text-muted max-[420px]:text-base"
          onChange={(e) => { setText(e.target.value); setOpen(true); setHighlight(0); setMarked(null); }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text");
            if (/[\s,;]/.test(pasted.trim())) {
              e.preventDefault();
              const parts = pasted.split(/[\s,;]+/).filter(Boolean);
              let next = chips;
              for (const part of parts) {
                const exact = directory.find((c) => c.email.toLowerCase() === part.toLowerCase());
                const contact = exact ?? { email: part };
                if (!next.some((c) => c.key === contact.email.toLowerCase())) {
                  next = [...next, { ...contact, key: contact.email.toLowerCase(), valid: EMAIL_RE.test(part) }];
                }
              }
              onChipsChange(next);
              setText("");
            }
          }}
        />
      </div>
      <AnimatePresence initial={false}>
        {showList && (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-label={labels.suggestions}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: -4 }}
            transition={pickTransition(reduce, motionTokens.spring.snappy)}
            className="absolute inset-x-0 top-full z-40 mt-1.5 origin-top rounded-[20px] border border-border bg-surface p-1.5 shadow-[var(--shadow-floating)]"
          >
            {suggestions.map((contact, index) => (
              <li
                key={contact.email}
                id={`${listboxId}-${contact.email}`}
                role="option"
                aria-selected={index === highlight}
                className="relative flex cursor-default items-center gap-2.5 rounded-[13px] px-2 py-[7px]"
                onMouseEnter={() => setHighlight(index)}
                onMouseDown={(e) => { e.preventDefault(); addChip(contact); }}
              >
                {index === highlight && (
                  <motion.span
                    layoutId={`${listboxId}-highlight`}
                    className="absolute inset-0 rounded-[13px] bg-surface-muted"
                    transition={pickTransition(reduce, motionTokens.spring.responsive, motionTokens.reduced.instant)}
                  />
                )}
                <span className="relative"><Avatar name={contact.name} email={contact.email} src={contact.src} size={28} /></span>
                <span className="relative min-w-0">
                  <span className="block truncate text-[13px] leading-[18.85px] font-medium">
                    <bdi dir="ltr">{contact.name ?? contact.email}</bdi>
                  </span>
                  <span className="block truncate text-xs leading-[17.4px] text-muted">
                    <bdi dir="ltr">{contact.email}</bdi>
                  </span>
                </span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
