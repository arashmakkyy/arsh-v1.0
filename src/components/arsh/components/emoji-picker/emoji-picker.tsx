import { Search, X } from "lucide-react";
import { getCategories, withTone } from "./data";
import { ACCENT, CategoryTabs, Preview, ToneMenu } from "./parts";
import type { EmojiPickerProps } from "./types";
import { TONE_GLYPHS, TONE_NAMES } from "./types";
import { useEmojiPicker } from "./use-emoji-picker";

export function EmojiPicker(props: EmojiPickerProps) {
  const {
    searchPlaceholder = "Search emoji",
    label = "Emoji picker",
    className = "",
    style,
  } = props;
  const {
    uid, rootRef, scrollerRef, searchRef, tone, toneOpen, setToneOpen, query,
    setQuery, active, setActive, preview, category, searching, cell, rows,
    flat, totalH, pick, setTone, onScroll, jumpTo, gridKeyDown, visibleRows,
    activeId, moveActive, setPreview,
  } = useEmojiPicker(props);
  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      className={`relative flex max-h-full max-w-full flex-col text-[13px] text-foreground ${ACCENT} ${className}`}
      style={{
        width: "var(--emoji-picker-width, 352px)",
        height: "var(--emoji-picker-height, 408px)",
        ...style,
      }}
    >
      <div className="relative flex shrink-0 gap-2 px-3 pt-3 pb-2">
        <label className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-[14px] border border-border bg-surface ps-3 pe-2 transition-colors focus-within:border-(--ep-accent)">
          <Search size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                scrollerRef.current?.focus();
                if (active < 0 && flat.length) moveActive(0);
              } else if (e.key === "Enter" && active >= 0 && flat[active]) {
                e.preventDefault();
                pick(flat[active], e);
              }
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            aria-activedescendant={searching ? activeId : undefined}
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => { setQuery(""); searchRef.current?.focus(); }}
              className="flex size-5 shrink-0 items-center justify-center rounded-full text-muted outline-none hover:bg-surface-muted hover:text-foreground focus-visible:bg-surface-muted"
            >
              <X size={14} strokeWidth={1.5} aria-hidden />
            </button>
          )}
        </label>
        <button
          type="button"
          aria-label={`Skin tone: ${TONE_NAMES[tone]}`}
          aria-expanded={toneOpen}
          onClick={() => setToneOpen((o) => !o)}
          className="flex size-8 shrink-0 items-center justify-center rounded-[13px] text-[20px] leading-none outline-none transition-colors hover:bg-surface-muted focus-visible:bg-surface-muted"
        >
          <span aria-hidden>{TONE_GLYPHS[tone]}</span>
        </button>
        <ToneMenu open={toneOpen} tone={tone} onPick={setTone} />
      </div>

      <CategoryTabs
        labels={["Popular", ...getCategories().map((c) => c.label)]}
        active={category}
        searching={searching}
        onJump={jumpTo}
      />

      <div
        ref={scrollerRef}
        role="grid"
        aria-label="Emoji"
        aria-rowcount={rows.length}
        aria-activedescendant={activeId}
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={gridKeyDown}
        className="min-h-0 flex-1 overflow-y-auto px-2 outline-none [scrollbar-width:thin]"
      >
        {searching && flat.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
            <p className="text-[13px] text-foreground" dir="auto">
              No emoji match “{query.trim()}”
            </p>
            <p className="text-xs text-muted">Try a shorter or different word</p>
          </div>
        ) : (
          <div className="relative" style={{ height: totalH }}>
            {visibleRows.map((row) =>
              row.kind === "section" ? (
                <div
                  key={`s-${row.section}`}
                  role="row"
                  aria-rowindex={rows.indexOf(row) + 1}
                  className="absolute inset-x-0 flex items-end px-1.5 pb-1"
                  style={{ top: row.top, height: row.h }}
                >
                  <span role="columnheader" className="text-xs font-medium text-muted" dir="auto">
                    {row.label}
                  </span>
                </div>
              ) : (
                <div
                  key={`r-${row.start}`}
                  role="row"
                  aria-rowindex={rows.indexOf(row) + 1}
                  className="absolute inset-x-0 flex"
                  style={{ top: row.top, height: row.h }}
                >
                  {row.entries.map((entry, i) => {
                    const index = row.start + i;
                    return (
                      <button
                        key={`${entry.emoji}-${index}`}
                        id={`${uid}-cell-${index}`}
                        type="button"
                        role="gridcell"
                        aria-label={entry.name}
                        aria-selected={index === active}
                        tabIndex={-1}
                        onClick={(e) => { setActive(index); pick(entry, e); }}
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") {
                            setActive(index);
                            setPreview(entry);
                          }
                        }}
                        className={`group flex items-center justify-center rounded-[10px] outline-none ${
                          index === active ? "bg-surface-muted" : ""
                        }`}
                        style={{ width: cell, height: cell }}
                      >
                        <span
                          aria-hidden
                          className="leading-none transition-transform duration-100 group-active:scale-90"
                          style={{ fontSize: cell * 0.6 }}
                        >
                          {withTone(entry, tone)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ),
            )}
          </div>
        )}
      </div>

      <Preview entry={preview} tone={tone} />
      <span role="status" aria-live="polite" className="sr-only">
        {searching
          ? flat.length
            ? `${flat.length} emoji found`
            : "No emoji found"
          : ""}
      </span>
    </div>
  );
}
