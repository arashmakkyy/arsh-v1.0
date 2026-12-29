import { motion } from "motion/react";
import { ChevronDown, Search } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { hasPanel, type MorphNavItem, type MorphNavProps } from "./types";

interface BarProps {
  props: MorphNavProps;
  narrow: boolean;
  openValue: string | null;
  highlightValue: string | null;
  reduced: boolean;
  itemRefs: React.MutableRefObject<Map<string, HTMLButtonElement>>;
  searchButtonRef: React.RefObject<HTMLButtonElement | null>;
  onItemEnter: (item: MorphNavItem) => void;
  onItemClick: (item: MorphNavItem) => void;
  onMenuEnter: () => void;
  onMenuClick: () => void;
  onBrand: () => void;
  onAction: () => void;
  onSearchOpen: () => void;
  onItemKeyDown: (event: React.KeyboardEvent, item: MorphNavItem) => void;
}

const itemText = (active: boolean, current: boolean) =>
  active
    ? "text-[var(--mn-accent-text)]"
    : current
      ? "font-medium text-foreground"
      : "text-[var(--text-secondary)] hover:text-foreground";

export function BarRow({
  props,
  narrow,
  openValue,
  highlightValue,
  reduced,
  itemRefs,
  searchButtonRef,
  onItemEnter,
  onItemClick,
  onMenuEnter,
  onMenuClick,
  onBrand,
  onAction,
  onSearchOpen,
  onItemKeyDown,
}: BarProps) {
  const { items, brand, action, search, current, compact } = props;
  const itemH = narrow ? "h-11" : compact ? "h-8" : "h-9";
  const itemPad = narrow ? "px-2.5" : compact ? "px-[11px]" : "px-3.5";
  const highlight = (value: string) =>
    highlightValue === value ? (
      <motion.span
        layoutId="mn-highlight"
        aria-hidden="true"
        transition={pickTransition(reduced, motionTokens.spring.responsive)}
        className="absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--accent)_8%,transparent)]"
      />
    ) : null;
  const chevron = (open: boolean) => (
    <ChevronDown
      aria-hidden="true"
      className={`size-3.5 shrink-0 text-[var(--text-muted)] opacity-80 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
    />
  );
  return (
    <>
      {brand ? (
        <button
          type="button"
          onClick={onBrand}
          aria-label={brand.name}
          className={`flex ${itemH} shrink-0 cursor-pointer items-center gap-[9px] rounded-full ${narrow ? "w-11 justify-center px-0" : "ps-1 pe-2"} text-sm leading-5 font-medium text-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4.5%,transparent)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]`}
        >
          <span aria-hidden="true" className={`flex shrink-0 items-center justify-center ${compact && !narrow ? "size-6" : "size-[26px]"}`}>
            {brand.mark}
          </span>
          {!compact && !narrow ? <bdi>{brand.name}</bdi> : null}
        </button>
      ) : null}
      {narrow ? (
        <button
          type="button"
          ref={(el) => {
            if (el) itemRefs.current.set("__menu", el);
          }}
          aria-expanded={openValue === "__menu"}
          aria-controls="mn-panel-menu"
          onMouseEnter={onMenuEnter}
          onClick={onMenuClick}
          className={`relative flex ${itemH} shrink-0 cursor-pointer items-center gap-1 rounded-full ${itemPad} text-[13px] leading-[18.85px] transition-colors focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] ${itemText(openValue === "__menu", false)}`}
        >
          {highlight("__menu")}
          <span className="relative">Menu</span>
          <span className="relative flex">{chevron(openValue === "__menu")}</span>
        </button>
      ) : (
        <div className="flex items-center">
          {items.map((item) => {
            const open = openValue === item.value;
            return (
              <button
                key={item.value}
                type="button"
                ref={(el) => {
                  if (el) itemRefs.current.set(item.value, el);
                }}
                aria-expanded={hasPanel(item) ? open : undefined}
                aria-controls={hasPanel(item) ? `mn-panel-${item.value}` : undefined}
                aria-current={current === item.value ? "page" : undefined}
                onMouseEnter={() => onItemEnter(item)}
                onClick={() => onItemClick(item)}
                onKeyDown={(event) => onItemKeyDown(event, item)}
                className={`relative flex ${itemH} shrink-0 cursor-pointer items-center gap-1 rounded-full ${itemPad} text-[13px] leading-[18.85px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] ${itemText(open, current === item.value)}`}
              >
                {highlight(item.value)}
                <span className="relative">
                  <bdi>{item.label}</bdi>
                </span>
                {hasPanel(item) ? <span className="relative flex">{chevron(open)}</span> : null}
              </button>
            );
          })}
        </div>
      )}
      <div className="ms-0.5 flex shrink-0 items-center gap-1">
        {search ? (
          <button
            type="button"
            ref={searchButtonRef}
            aria-label="Search"
            onClick={onSearchOpen}
            className={`flex ${narrow ? "size-11" : compact ? "size-8" : "size-9"} cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4.5%,transparent)] hover:text-foreground focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]`}
          >
            <Search aria-hidden="true" className="size-4" />
          </button>
        ) : null}
        {action ? (
          <button
            type="button"
            onClick={onAction}
            className={`flex ${itemH} shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--mn-accent)] bg-[var(--mn-accent)] ${narrow ? "px-2.5" : "px-[15px]"} text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-[var(--control-thumb)] transition-[filter] duration-150 hover:brightness-110 focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]`}
          >
            {action.icon ? <span aria-hidden="true" className="flex [&_svg]:size-4">{action.icon}</span> : null}
            <bdi>{action.label}</bdi>
          </button>
        ) : null}
      </div>
    </>
  );
}
