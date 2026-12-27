"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, FocusEvent as ReactFocusEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { motionTokens } from "./motion";
import styles from "./morph-select.classes";
import { cn } from "./cn";
import { MorphSelectView } from "./morph-select-view";
import { FLY, GLIDE, GROW, blur, enter, matches, normalize, standard, useReducedFlag, valueFade, valueVariants } from "./morph-select-helpers";
import type { Change, MorphSelectItem, MorphSelectOption } from "./morph-select-helpers";
import { useMorphSelect1 } from "./morph-select-hook";

export type { MorphSelectGroup, MorphSelectItem, MorphSelectOption } from "./morph-select-helpers";

/**
 * A select whose trigger is the list. Opening grows the trigger itself into the options surface, a highlight glides between options,
 * and the chosen option's label lifts out of the list and settles into the trigger while the trigger springs to its new width.
 * Supports groups, type-ahead, search for long lists, and the full listbox keyboard model.
 * Use it for compact property pickers and form fields with up to a few hundred options. Prefer a combobox when people mostly type free text.
 */
export interface MorphSelectProps {
  /** Visible label, also the accessible name of the trigger and the list. */
  label: string;
  /** Keeps the label for assistive technology only. */
  hideLabel?: boolean;
  items: MorphSelectItem[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string, option: MorphSelectOption) => void;
  placeholder?: string;
  /** Shows a search field in place of the trigger when open. "auto" turns it on above eight options. */
  searchable?: boolean | "auto";
  searchPlaceholder?: string;
  /** Width of the open surface in px. It never gets narrower than the trigger. Defaults to 272. */
  panelWidth?: number;
  /** Tallest the option list gets before it scrolls, in px. Defaults to 296. */
  maxListHeight?: number;
  /** Which edge of the trigger stays put while the surface grows. */
  align?: "start" | "end";
  /** Adds a hidden input for native form submission. */
  name?: string;
  disabled?: boolean;
  className?: string;
}

export function MorphSelect({ label, hideLabel = false, items, value, defaultValue = null, onValueChange, placeholder = "Select", searchable = "auto", searchPlaceholder,
  panelWidth = 272, maxListHeight = 296, align = "start", name, disabled = false, className }: MorphSelectProps) {
  const reduced = useReducedFlag();
  const uid = useId();
  const labelId = `${uid}-label`, listId = `${uid}-list`, optionId = (index: number) => `${uid}-option-${index}`;

  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const listFaceRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const optionRefs = useRef(new Map<string, HTMLElement>());

  const sections = useMemo(() => normalize(items), [items]);
  const all = useMemo(() => sections.flatMap(section => section.options), [sections]);
  const indexOf = useMemo(() => new Map(all.map((option, index) => [option.value, index])), [all]);
  const canSearch = searchable === "auto" ? all.length > 8 : searchable;

  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = value !== undefined ? value : inner;
  const { anchorW, announcement, change, close, commit, current, hh, ho, hy, jumpHighlight, onKey, open, openList, query, radius, resultCount, scrollIntent, selectedOption, setActive, setAnnouncement, setQuery, shapeH, shapeW, suppressClick, visibleSections } = useMorphSelect1({ all, canSearch, disabled, indexOf, inputRef, listFaceRef, measureRef, onValueChange, optionRefs, reduced, rootRef, scrollRef, sections, selected, setInner, slotRef, triggerRef, value });

  // A press outside or focus leaving the control folds the list back into the trigger.
  useEffect(() => {
    if (!open) return;
    const down = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target as Node)) close(false); };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [close, open]);
  const onBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (open && next && !event.currentTarget.contains(next)) close(false);
  };

  const onQuery = (next: string) => {
    setQuery(next);
    // Filtering reshuffles the rows, so the highlight lands on the first match instead of travelling there.
    jumpHighlight.current = true;
    setActive(null);
    scrollIntent.current = true;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    const text = next.trim().toLowerCase();
    const count = text ? all.filter(option => matches(option, text)).length : all.length;
    setAnnouncement(text ? count ? `${count} ${count === 1 ? "option" : "options"}` : "No matches" : "");
  };

  const renderValue = (option: MorphSelectOption | undefined) => option
    ? <>{option.icon && <span className={styles.icon} aria-hidden="true">{option.icon}</span>}<span className={styles.valueText}>{option.label}</span></>
    : <span className={styles.placeholder}>{placeholder}</span>;

  const showSearch = open && canSearch;
  const layerKey = selected ?? "__empty";
  const changeForLayer: Change = change.value === selected ? change : { ...change, fly: null };
  const rootStyle = { "--ms-panel-w": `${panelWidth}px`, "--ms-list-max": `${maxListHeight}px` } as CSSProperties;

  return <MorphSelectView {...{ AnimatePresence, Check, ChevronDown, FLY, GLIDE, GROW, Search, X, align, anchorW, announcement, blur, canSearch, changeForLayer, className, close, cn, commit, current, disabled, enter, hh, hideLabel, ho, hy, indexOf, inputRef, label, labelId, layerKey, listFaceRef, listId, measureRef, motion, motionTokens, name, onBlur, onKey, onQuery, open, openList, optionId, optionRefs, query, radius, reduced, renderValue, resultCount, rootRef, rootStyle, scrollRef, searchPlaceholder, selected, selectedOption, setActive, shapeH, shapeW, showSearch, slotRef, standard, styles, suppressClick, triggerRef, uid, valueFade, valueVariants, visibleSections }} />;
}

export default MorphSelect;

