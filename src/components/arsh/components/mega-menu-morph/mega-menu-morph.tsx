import { ChevronDown, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { MegaPanel } from "./panel";
import { ACCENT_TEXT, FOCUS, PRIMARY } from "./parts";
import { megaMenuSampleActions, megaMenuSampleBrand, megaMenuSampleItems } from "./samples";
import { MegaSheet } from "./sheet";
import {
  hasMenu, type MegaMenuAction, type MegaMenuDestination, type MegaMenuItem,
  type MegaMenuMorphProps,
} from "./types";
import { useMegaMenu } from "./use-mega-menu";

export function MegaMenuMorph(props: MegaMenuMorphProps) {
  const {
    items = megaMenuSampleItems, brand = megaMenuSampleBrand,
    actions = megaMenuSampleActions, current, onNavigate, label = "Main",
    className, style,
  } = props;
  const reduced = useReducedMotion();
  const menu = useMegaMenu(props, items);
  const {
    open, openItem, hovered, setHovered, sheetOpen, setSheetOpen, rootW, rtl,
    direction, folded, geometry, highlight, safeTriangle,
    rootRef, trackRef, measureRef, triggerRefs,
    setOpen, clearTimers, scheduleClose, enterTrigger, onMeasure, onKeyDown, onPointerMove,
  } = menu;

  const navigate = (destination: MegaMenuDestination) => {
    setOpen(null); setSheetOpen(false); setHovered(null);
    if (onNavigate) onNavigate(destination);
    else if (destination.href) window.location.assign(destination.href);
  };
  const runAction = (action: MegaMenuAction) => {
    setOpen(null); setSheetOpen(false);
    if (action.onClick) action.onClick();
    else navigate({ label: action.label, href: action.href });
  };

  const triggerClass = (item: MegaMenuItem) =>
    `flex h-9 cursor-pointer items-center gap-1 rounded-full ps-3 text-[13px] leading-[18.85px] whitespace-nowrap outline-none transition-colors duration-150 ${FOCUS} ${
      hasMenu(item) ? "pe-[9px]" : "pe-3"
    } ${current === item.value
      ? ACCENT_TEXT
      : open === item.value || hovered === item.value
        ? "text-foreground"
        : "text-secondary hover:text-foreground"}`;

  const renderItem = (item: MegaMenuItem, measuring = false) => {
    const isMenu = hasMenu(item);
    const inner = (
      <>
        <bdi>{item.label}</bdi>
        {isMenu ? (
          <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true"
            className={`transition-transform duration-200 ${
              open === item.value && !measuring
                ? "rotate-180 text-secondary"
                : "text-[var(--text-muted)]"}`} />
        ) : null}
      </>
    );
    if (measuring) return <span key={item.value} className={triggerClass(item)}>{inner}</span>;
    const ref = (el: HTMLElement | null) => {
      if (el) triggerRefs.current.set(item.value, el);
    };
    return (
      <li key={item.value}>
        {isMenu ? (
          <button type="button" data-mm-trigger={item.value} ref={ref}
            aria-expanded={open === item.value}
            aria-controls={`mm-panel-${item.value}`}
            aria-current={current === item.value ? "true" : undefined}
            onPointerEnter={(e) => enterTrigger(item, e.pointerType)}
            onClick={() => {
              clearTimers(); setHovered(item.value);
              setOpen(open === item.value ? null : item.value);
            }}
            className={triggerClass(item)}>{inner}</button>
        ) : (
          <a href={item.href ?? "#"} data-mm-trigger={item.value} ref={ref}
            aria-current={current === item.value ? "page" : undefined}
            onPointerEnter={(e) => enterTrigger(item, e.pointerType)}
            onClick={(e) => {
              e.preventDefault();
              navigate({ label: item.label, href: item.href, section: item.value });
            }}
            className={triggerClass(item)}>{inner}</a>
        )}
      </li>
    );
  };

  const renderAction = (action: MegaMenuAction, measuring = false) => {
    const cls = `flex h-9 items-center px-3.5 text-[13px] leading-[18.85px] font-medium whitespace-nowrap outline-none transition-colors duration-150 ${FOCUS} ${
      action.variant === "primary"
        ? `rounded-[14px] ${PRIMARY}`
        : "rounded-full text-secondary hover:text-foreground"}`;
    if (measuring) return <span key={action.label} className={cls}><bdi>{action.label}</bdi></span>;
    return (
      <a key={action.label} href={action.href ?? "#"}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") {
            setHovered(null);
            if (open) scheduleClose();
          }
        }}
        onClick={(e) => { e.preventDefault(); runAction(action); }}
        className={cls}><bdi>{action.label}</bdi></a>
    );
  };

  const brandEl = (measuring = false) => (
    <a href={brand.href ?? "#"} aria-label={brand.name}
      onClick={(e) => {
        e.preventDefault();
        if (!measuring) navigate({ label: brand.name, href: brand.href });
      }}
      className={`flex shrink-0 items-center gap-2 rounded-xl px-1 py-1.5 outline-none ${FOCUS}`}>
      {brand.mark ? (
        <span aria-hidden="true" className={`grid size-[22px] place-items-center ${ACCENT_TEXT}`}>
          {brand.mark}
        </span>
      ) : null}
      <bdi className="text-sm leading-[20.3px] font-medium text-foreground">{brand.name}</bdi>
    </a>
  );

  const primaryActions = actions.filter((a) => a.variant === "primary");
  const quietActions = actions.filter((a) => a.variant !== "primary");

  return (
    <div ref={rootRef} style={style} onKeyDown={onKeyDown} onPointerMove={onPointerMove}
      onPointerLeave={(e) => { if (e.pointerType !== "touch") scheduleClose(); }}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node)) {
          setOpen(null); setHovered(null);
        }
      }}
      className={`relative w-full font-sans text-[13px] text-foreground ${className ?? ""}`}>
      <div ref={measureRef} aria-hidden="true" inert
        className="pointer-events-none invisible absolute top-0 flex w-max items-center whitespace-nowrap">
        {brandEl(true)}
        <ul className="ms-5 flex gap-0.5">{items.map((i) => renderItem(i, true))}</ul>
        <div className="ms-3 flex gap-1">{actions.map((a) => renderAction(a, true))}</div>
      </div>
      <nav aria-label={label}
        className="relative z-40 flex items-center bg-surface ps-4 pe-3"
        style={{ height: "var(--mm-bar-h, 60px)" }}>
        {brandEl()}
        {!folded ? (
          <>
            <div ref={trackRef} className="relative ms-5 h-9 flex-1">
              <AnimatePresence>
                {highlight ? (
                  <motion.span aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: rtl && trackRef.current
                        ? -(trackRef.current.offsetWidth - highlight.w - highlight.x)
                        : highlight.x,
                      width: highlight.w,
                    }}
                    exit={{ opacity: 0 }}
                    transition={reduced ? { duration: 0 } : motionTokens.spring.responsive}
                    style={{ insetInlineStart: 0 }}
                    className="absolute top-0 h-9 rounded-full bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))]" />
                ) : null}
              </AnimatePresence>
              <ul className="relative z-10 flex gap-0.5">{items.map((i) => renderItem(i))}</ul>
            </div>
            <div className="ms-3 flex shrink-0 gap-1">{actions.map((a) => renderAction(a))}</div>
          </>
        ) : (
          <div className="ms-auto flex shrink-0 items-center gap-1">
            {primaryActions.map((a) => renderAction(a))}
            <button type="button" data-mm-toggle="" aria-expanded={sheetOpen}
              aria-label={sheetOpen ? "Close menu" : "Open menu"}
              onClick={() => setSheetOpen((v) => !v)}
              className={`grid size-9 cursor-pointer place-items-center rounded-[13px] text-foreground outline-none transition-colors ${FOCUS} ${
                sheetOpen ? "bg-surface-muted" : "hover:bg-surface-muted"}`}>
              {sheetOpen
                ? <X size={20} strokeWidth={1.5} aria-hidden="true" />
                : <Menu size={20} strokeWidth={1.5} aria-hidden="true" />}
            </button>
          </div>
        )}
      </nav>
      <AnimatePresence>
        {!folded && openItem ? (
          <MegaPanel key="panel" item={openItem}
            direction={direction * (rtl ? -1 : 1)}
            geometry={geometry} rootWidth={rootW} rtl={rtl}
            safeTriangle={safeTriangle} onMeasure={onMeasure}
            onNavigate={navigate} onPointerEnter={clearTimers}
            onPointerLeave={() => {}} />
        ) : null}
        {folded && sheetOpen ? (
          <MegaSheet key="sheet" items={items} current={current}
            quietActions={primaryActions.length ? quietActions : actions}
            onNavigate={navigate} onAction={runAction} />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
