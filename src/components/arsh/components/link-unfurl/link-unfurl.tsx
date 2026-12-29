import { useCallback, useId, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Check } from "lucide-react";
import { ACCENT_TEXT, Chip, DEFAULT_SAMPLES, Favicon, MUTED, PreviewCard } from "./parts";
import { uid, useLinkUnfurl } from "./use-link-unfurl";
import type { LinkState, LinkUnfurlProps, Segment } from "./types";

const URL_RE = /(https?:\/\/[^\s]+|www\.[^\s]+)/;

export function LinkUnfurl(props: LinkUnfurlProps) {
  const {
    label = "Message #lisbon-offsite",
    placeholder = "Message #lisbon-offsite",
    defaultValue = "Found a place for the offsite, take a look",
    samples = DEFAULT_SAMPLES,
    speed = 1,
    paused = false,
    accent,
    sendLabel = "Send message",
    className,
    style,
  } = props;
  const reduced = useReducedMotion();
  const instant = paused || !!reduced;
  const hintId = useId();
  const pasting = useRef(false);
  const h = useLinkUnfurl({ ...props, samples, defaultValue });
  const { segments, links } = h;

  // Sync typed text back into segments; convert typed/pasted addresses.
  const syncFromDom = useCallback(() => {
    const editor = h.editorRef.current;
    if (!editor) return;
    const next: Segment[] = [];
    let buf = "";
    const flush = () => {
      if (buf) next.push({ kind: "text", id: uid(), value: buf });
      buf = "";
    };
    editor.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) buf += node.textContent ?? "";
      else if (node instanceof HTMLElement && node.dataset.linkId) {
        flush();
        next.push({ kind: "link", id: node.dataset.linkId });
      } else if (node instanceof HTMLElement && node.tagName === "BR") buf += "\n";
      else buf += node.textContent ?? "";
    });
    flush();
    if (next.length === 0) next.push({ kind: "text", id: uid(), value: "" });
    const present = new Set(next.filter((s) => s.kind === "link").map((s) => s.id));
    for (const id of Object.keys(h.linksRef.current))
      if (!present.has(id)) {
        h.aborts.current.get(id)?.abort();
        h.setLinks((prev) => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });
      }
    for (let i = 0; i < next.length; i++) {
      const seg = next[i];
      if (!seg || seg.kind !== "text") continue;
      const match = seg.value.match(
        new RegExp(`${URL_RE.source}(\\s|${pasting.current ? "$" : "(?!)"})`),
      );
      if (match && match.index !== undefined) {
        const raw = match[1]!;
        const url = raw.startsWith("www.") ? `https://${raw}` : raw;
        const before = seg.value.slice(0, match.index);
        const after = seg.value.slice(match.index + match[0].length);
        pasting.current = false;
        h.insertLink(url, (chip) => [
          ...next.slice(0, i),
          { kind: "text", id: seg.id, value: before },
          chip,
          { kind: "text", id: uid(), value: after ? ` ${after}` : " " },
          ...next.slice(i + 1),
        ]);
        return;
      }
    }
    pasting.current = false;
    h.setSegments(next);
  }, [h]);

  const isEmpty =
    segments.every((s) => s.kind === "text" && s.value === "") &&
    Object.keys(links).length === 0;
  const laneLinks = segments
    .filter((s) => s.kind === "link")
    .map((s) => links[s.id])
    .filter((l): l is LinkState => !!l && l.status === "ready" && (l.open || l.closing));

  return (
    <div
      ref={h.rootRef}
      className={`@container w-full ${className ?? ""}`}
      style={{ "--lu-accent": accent ?? "var(--accent)", ...style } as React.CSSProperties}
      onPointerDown={() => (h.interacted.current = true)}
      onKeyDown={() => (h.interacted.current = true)}
    >
      <div className="rounded-[20px] border border-border bg-surface transition-colors focus-within:border-[var(--lu-accent)] dark:focus-within:border-[oklch(from_var(--lu-accent)_0.63_c_h)]">
        <div className="relative">
          {isEmpty ? (
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute start-[18px] top-4 text-sm leading-[22.75px] @[560px]:start-[22px] @[560px]:top-[18px] ${MUTED}`}
            >
              <bdi>{placeholder}</bdi>
            </span>
          ) : null}
          <div
            ref={h.editorRef}
            role="textbox"
            aria-multiline="true"
            aria-label={label}
            aria-describedby={hintId}
            contentEditable
            suppressContentEditableWarning
            spellCheck={false}
            onInput={syncFromDom}
            onPaste={(e) => {
              e.preventDefault();
              pasting.current = true;
              document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.altKey) {
                e.preventDefault();
                const ids = segments.filter((s) => s.kind === "link");
                const last = ids[ids.length - 1];
                if (last) h.toggleLink(last.id);
              } else if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void h.send();
              } else if (e.key === "Enter" && e.shiftKey) {
                e.preventDefault();
                document.execCommand("insertText", false, "\n");
              }
            }}
            className="min-h-[77.5px] whitespace-pre-wrap break-words px-[18px] pb-3 pt-4 text-sm leading-[22.75px] text-foreground outline-none @[560px]:px-[22px] @[560px]:pb-3.5 @[560px]:pt-[18px]"
          >
            {segments.map((seg) =>
              seg.kind === "text" ? (
                seg.value
              ) : links[seg.id] ? (
                <Chip key={seg.id} link={links[seg.id]!} instant={instant} onToggle={h.toggleLink} />
              ) : null,
            )}
          </div>
          <p id={hintId} className="sr-only">
            Paste a link to preview it. Alt and Enter shows or collapses the preview of
            the link before the caret. Enter sends, Shift and Enter adds a line.
          </p>
        </div>

        <div ref={h.laneRef} className="px-3 @[560px]:px-4">
          {laneLinks.map((link) => (
            <PreviewCard
              key={link.id}
              link={link}
              instant={instant}
              speed={speed}
              onCollapse={(id) => h.setOpen(id, false)}
              onRemove={h.removeLink}
              onClosed={(id) =>
                h.setLinks((prev) =>
                  prev[id] ? { ...prev, [id]: { ...prev[id], closing: false } } : prev,
                )
              }
            />
          ))}
        </div>

        <div className="flex items-center gap-2 px-2 pb-2.5 pt-2 @[560px]:pb-3 @[560px]:ps-[18px] @[560px]:pe-3 @[560px]:pt-2.5">
          {samples.length > 0 ? (
            <div role="group" aria-label="Sample links" className="flex min-w-0 items-center gap-2">
              <span className={`hidden text-xs @[360px]:inline ${MUTED}`}>Try</span>
              {samples.map((sample) => {
                const existing = Object.values(links).find((l) => l.url === sample.url);
                const active = !!existing && existing.open && !existing.closing;
                return (
                  <button
                    key={sample.url}
                    type="button"
                    aria-label={
                      existing
                        ? `${active ? "Collapse" : "Show"} ${sample.site} preview`
                        : `Paste ${sample.site} link`
                    }
                    onClick={() => (existing ? h.toggleLink(existing.id) : h.addLink(sample.url))}
                    className={`flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[13px] border bg-surface px-2 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--lu-accent)_45%,transparent)] ${
                      existing
                        ? `border-[var(--lu-accent)] ${ACCENT_TEXT}`
                        : "border-border-subtle text-foreground hover:bg-surface-muted"
                    }`}
                  >
                    <Favicon preview={sample} />
                    <bdi>{sample.site}</bdi>
                  </button>
                );
              })}
            </div>
          ) : null}
          <button
            type="button"
            aria-label={sendLabel}
            disabled={h.sendState === "sending"}
            onClick={() => void h.send()}
            className="ms-auto flex size-[38px] shrink-0 cursor-pointer items-center justify-center rounded-[14px] bg-[var(--lu-accent)] text-white outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--lu-accent)_45%,transparent)] disabled:opacity-60 dark:bg-[oklch(from_var(--lu-accent)_max(l,0.63)_c_h)]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={h.sendState === "sent" ? "check" : "arrow"}
                initial={{ y: 6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -6, opacity: 0 }}
                transition={{ duration: instant ? 0 : 0.16 }}
                className="flex"
              >
                {h.sendState === "sent" ? (
                  <Check aria-hidden="true" className="size-[18px]" strokeWidth={1.5} />
                ) : (
                  <ArrowUp aria-hidden="true" className="size-[18px]" strokeWidth={1.5} />
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
      {h.sendError ? (
        <p role="alert" className="mt-2 text-xs text-foreground">
          {h.sendError}
        </p>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {h.announce}
      </p>
    </div>
  );
}
