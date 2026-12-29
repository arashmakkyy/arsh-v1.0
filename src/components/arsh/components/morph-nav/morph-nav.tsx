import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { BarRow } from "./bar";
import { LinkPanel, NarrowMenu } from "./panel";
import { SearchResults } from "./search-panel";
import { useMorphNav } from "./use-morph-nav";
import type { MorphNavProps } from "./types";

export type { MorphNavDestination, MorphNavItem, MorphNavLink, MorphNavProps, MorphNavSearchEntry } from "./types";

export function MorphNav(props: MorphNavProps) {
  const { items, brand, action, search, label = "Main", className } = props;
  const {
    reduced, openValue, searchOpen, hoverValue, query, setQuery, activeIndex, setActiveIndex,
    narrow, barH, openItem, panelOpen, results, rootRef, barRef, panelRef, inputRef,
    searchButtonRef, itemRefs, directionRef, open, closeAll, navigate, mouseHover, later,
    onItemEnter, onItemClick, closeSearch, pickSearch, onItemKeyDown, onPanelKeyDown,
    panelW, cap, targetW, targetH, growing, setSearchOpen, setHoverValue, setOpenValue,
  } = useMorphNav(props);
  const surfaceTransition = reduced
    ? motionTokens.reduced.fade
    : ({ type: "spring", stiffness: 270, damping: growing ? 26 : 31, mass: 1.05 } as const);
  return (
    <nav
      ref={rootRef}
      aria-label={label}
      className={`relative flex w-full justify-center font-sans text-foreground [--mn-accent:var(--accent)] [--mn-accent-text:var(--accent)] dark:[--mn-accent:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:[--mn-accent-text:oklch(from_var(--accent)_calc(max(l,min(l+0.17,0.72)))_c_h)] ${className ?? ""}`}
      style={{ height: barH }}
      onMouseLeave={() => {
        if (!mouseHover()) return;
        setHoverValue(null);
        if (panelOpen) later(() => setOpenValue(null), 180);
      }}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node)) {
          closeAll();
          if (searchOpen) closeSearch(false);
        }
      }}
    >
      <motion.div
        initial={false}
        animate={{
          width: targetW > 0 ? targetW : undefined,
          height: targetH,
          borderRadius: growing ? 22 : barH / 2,
        }}
        transition={surfaceTransition}
        className={`absolute top-0 overflow-hidden bg-[color-mix(in_oklab,var(--surface)_88%,transparent)] backdrop-blur-[20px] backdrop-saturate-[1.3] [@media(prefers-reduced-transparency:reduce)]:bg-[var(--surface)] [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none ${
          growing
            ? "shadow-[0_2px_6px_oklch(0%_0_0/0.03),0_16px_40px_oklch(0%_0_0/0.07)] dark:shadow-[0_2px_6px_oklch(0%_0_0/0.2),0_16px_40px_oklch(0%_0_0/0.36)]"
            : "shadow-[0_1px_2px_oklch(0%_0_0/0.03),0_4px_14px_oklch(0%_0_0/0.04)] dark:shadow-[0_1px_2px_oklch(0%_0_0/0.2),0_4px_14px_oklch(0%_0_0/0.28)]"
        }`}
      >
        <motion.div
          ref={barRef}
          animate={searchOpen ? { opacity: 0, filter: reduced ? "blur(0px)" : "blur(6px)" } : { opacity: 1, filter: "blur(0px)" }}
          transition={pickTransition(reduced, { duration: 0.18, ease: motionTokens.ease.standard })}
          className={`mx-auto flex w-max items-center ${narrow ? "gap-0.5 ps-1 pe-1" : "gap-1.5 ps-2.5 pe-2"} ${searchOpen ? "pointer-events-none" : ""}`}
          style={{ height: barH }}
          aria-hidden={searchOpen || undefined}
          inert={searchOpen || undefined}
        >
          <BarRow
            props={props}
            narrow={narrow}
            openValue={openValue}
            highlightValue={hoverValue ?? openValue}
            reduced={reduced}
            itemRefs={itemRefs}
            searchButtonRef={searchButtonRef}
            onItemEnter={onItemEnter}
            onItemClick={onItemClick}
            onMenuEnter={() => {
              if (mouseHover() && !searchOpen) setHoverValue("__menu");
            }}
            onMenuClick={() => open(openValue === "__menu" ? null : "__menu")}
            onBrand={() => {
              closeAll();
              if (brand) navigate({ label: brand.name, href: brand.href });
            }}
            onAction={() => {
              closeAll();
              action?.onClick?.();
              if (action) navigate({ label: action.label, href: action.href });
            }}
            onSearchOpen={() => {
              closeAll();
              setSearchOpen(true);
              requestAnimationFrame(() => inputRef.current?.focus());
            }}
            onItemKeyDown={onItemKeyDown}
          />
        </motion.div>

        {searchOpen && search ? (
          <motion.div
            initial={{ opacity: 0, filter: reduced ? "blur(0px)" : "blur(6px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={pickTransition(reduced, { duration: 0.18, ease: motionTokens.ease.standard })}
            className="absolute inset-x-0 top-0 flex items-center gap-2.5 ps-[18px] pe-2"
            style={{ height: barH }}
          >
            <Search aria-hidden="true" className="size-[18px] shrink-0 text-[var(--text-muted)]" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") { event.preventDefault(); closeSearch(); }
                else if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex((i) => Math.min(i + 1, results.length - 1)); }
                else if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); }
                else if (event.key === "Enter" && results[activeIndex]) { event.preventDefault(); pickSearch(results[activeIndex]); }
              }}
              role="combobox"
              aria-expanded="true"
              aria-controls="mn-search-listbox"
              aria-activedescendant={results.length ? `mn-search-option-${activeIndex}` : undefined}
              aria-label={search.placeholder ?? "Search"}
              placeholder={search.placeholder ?? "Search"}
              className="h-full min-w-0 flex-1 bg-transparent text-sm leading-5 text-foreground outline-none placeholder:text-[var(--text-muted)]"
            />
            <button
              type="button"
              aria-label="Close search"
              onClick={() => closeSearch()}
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4.5%,transparent)] hover:text-foreground focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </motion.div>
        ) : null}

        <AnimatePresence>
          {(panelOpen || searchOpen) && (
            <motion.div
              key="panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.standard })}
              className="absolute inset-x-0 flex justify-center"
              style={{ top: barH }}
              onKeyDown={onPanelKeyDown}
            >
              <div ref={panelRef} className="w-max max-w-full">
                <div
                  aria-hidden="true"
                  className="mx-auto border-t border-[var(--border-subtle)]"
                  style={{ width: searchOpen ? Math.min(528, cap - 16) : Math.min(panelW - 16, cap - 16) }}
                />
                {searchOpen && search ? (
                  <div style={{ width: Math.min(544, cap) }} className="max-w-full">
                    <SearchResults
                      query={query}
                      results={results}
                      activeIndex={activeIndex}
                      onActiveChange={setActiveIndex}
                      onPick={pickSearch}
                    />
                  </div>
                ) : openValue === "__menu" ? (
                  <div style={{ width: Math.min(286, cap) }} className="max-w-full">
                    <NarrowMenu items={items} onNavigate={navigate} onClose={closeAll} />
                  </div>
                ) : openItem ? (
                  <LinkPanel
                    item={openItem}
                    direction={directionRef.current}
                    reduced={reduced}
                    onNavigate={navigate}
                    onClose={closeAll}
                  />
                ) : null}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </nav>
  );
}
