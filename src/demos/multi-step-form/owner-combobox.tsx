import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

const OWNERS = ["Emma Collins", "Marcus Johnson", "Ava Mitchell"];

export function OwnerCombobox() {
  const [value, setValue] = useState("Emma Collins");
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const shown = query ?? value;
  const options = useMemo(
    () => OWNERS.filter((name) => !query || name.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  const select = (name: string) => {
    setValue(name);
    setQuery(null);
    setOpen(false);
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) { setOpen(true); return; }
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setHighlight((h) => Math.min(Math.max(h + delta, 0), Math.max(options.length - 1, 0)));
    } else if (event.key === "Enter" && open && options[highlight]) {
      event.preventDefault();
      select(options[highlight]);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      setQuery(null);
    }
  };

  return (
    <div className="relative">
      <label htmlFor="msf-owner" className="block text-[13px] leading-[18.85px] font-medium">
        <bdi>Owner</bdi>
      </label>
      <div
        className={`mt-2 flex h-[38px] items-center gap-2 rounded-[14px] border bg-surface px-3 transition-colors duration-150 ${
          open ? "border-[color:var(--accent)] bg-surface-muted" : "border-border-strong/60 focus-within:border-[color:var(--accent)]"
        }`}
      >
        <Search size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-muted" />
        <input
          ref={inputRef}
          id="msf-owner"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          value={shown}
          placeholder="Emma Collins"
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setHighlight(-1); }}
          onKeyDown={onKeyDown}
          onBlur={() => window.setTimeout(() => { setOpen(false); setQuery(null); }, 120)}
          className="min-w-0 flex-1 bg-transparent text-[13px] leading-[18.85px] tracking-[-0.07px] outline-none placeholder:text-muted @max-[419px]:text-base @max-[419px]:leading-[23.2px]"
        />
        {shown ? (
          <button
            type="button"
            aria-label="Clear owner"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { setValue(""); setQuery(""); inputRef.current?.focus(); }}
            className="-me-2 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-secondary outline-none hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-[color:var(--accent)]"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        ) : null}
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
          className={`shrink-0 text-muted transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </div>
      {open ? (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-10 rounded-[20px] border border-border bg-surface p-[5px] shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_8px_oklch(0%_0_0/0.08)]">
          <div id={listId} role="listbox" aria-label="Owner">
            {options.length === 0 ? (
              <p className="flex h-9 items-center px-3 text-[13px] leading-[18.85px] text-muted">
                <bdi>No matches found</bdi>
              </p>
            ) : (
              options.map((name, i) => (
                <div
                  key={name}
                  role="option"
                  aria-selected={name === value}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => select(name)}
                  onMouseEnter={() => setHighlight(i)}
                  className={`flex h-9 cursor-pointer items-center justify-between gap-3 rounded-[15px] px-3 text-[13px] leading-[18.85px] tracking-[-0.07px] ${
                    i === highlight ? "bg-surface-muted" : ""
                  }`}
                >
                  <bdi>{name}</bdi>
                  {name === value ? (
                    <Check size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-[color:var(--accent)] dark:text-[color:color-mix(in_oklab,var(--accent)_82%,white)]" />
                  ) : null}
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
