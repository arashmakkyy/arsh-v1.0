import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DEFAULT_LABELS, type SupportArticle, type SupportWidgetProps } from "./data";
import { Glyph } from "./glyphs";
import { SampleApp, accentBg, cn } from "./parts";
import { ArticleView, HomeView } from "./views";
import { useSupportChat } from "./chat";
import { DockSheet, PanelHeader, type SupportView } from "./panel";
import { motionTokens, pickTransition } from "./motion";

type View = SupportView;

export function SupportWidget({ onSend, onOpenChange, labels: labelOverrides, className }: SupportWidgetProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(true);
  const [view, setView] = useState<View>("home");
  const [article, setArticle] = useState<SupportArticle | null>(null);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [unread, setUnread] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const [usedSuggestions, setUsedSuggestions] = useState<string[]>([]);
  const [stageWidth, setStageWidth] = useState(650);
  const openRef = useRef(open);
  openRef.current = open;
  const { messages, typing, send, nudgeIfIdle, later } = useSupportChat({
    onSend,
    isOpen: () => openRef.current,
    onUnread: () => {
      setUnread((u) => u + 1);
      setAnnouncement("Ava replied. Open help to read it.");
    },
  });
  const stageRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const composerRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setStageWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const setOpenState = useCallback(
    (next: boolean) => { setOpen(next); onOpenChange?.(next); },
    [onOpenChange],
  );

  const close = useCallback(() => {
    setOpenState(false);
    later(() => launcherRef.current?.focus(), 60);
    if (view === "chat") nudgeIfIdle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setOpenState, view, messages]);

  const openPanel = () => {
    setOpenState(true);
    setUnread(0);
    setAnnouncement(view === "chat" ? "Help opened on your conversation with Ava." : "Help opened.");
    later(() => {
      if (window.matchMedia("(pointer: coarse)").matches) panelRef.current?.focus();
      else if (view === "chat") composerRef.current?.focus();
      else searchRef.current?.focus();
    }, 320);
  };

  const goChat = () => {
    setView("chat");
    setAnnouncement("Conversation with Ava Mitchell.");
    later(() => {
      if (!window.matchMedia("(pointer: coarse)").matches) composerRef.current?.focus();
    }, 320);
  };

  const submitComposer = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
    setDraft("");
  };

  const onRootKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    }
  };

  const panelWidth = stageWidth <= 519 ? Math.max(260, stageWidth - 26) : 384;
  const spring = pickTransition(reduced, motionTokens.spring.gentle);
  const headerTitle =
    view === "chat" ? null : view === "article" && article ? article.category : labels.helpTitle;

  return (
    <section
      aria-label="Support widget"
      onKeyDown={onRootKey}
      className={cn(
        "@container mx-auto w-full max-w-[650px] font-sans text-[13px] leading-[18.85px] tracking-[-0.005em] text-foreground",
        className,
      )}
    >
      <div
        ref={stageRef}
        className="relative h-[680px] overflow-hidden rounded-2xl border border-border bg-[color-mix(in_oklab,var(--surface)_92%,var(--surface-muted))] dark:bg-[color-mix(in_oklab,var(--background)_86%,black)] @max-[519px]:h-[640px]"
      >
        <SampleApp />
        <div className="absolute end-[19px] bottom-[19px] @max-[519px]:end-[13px] @max-[519px]:bottom-[13px]">
        <motion.div
          animate={{
            width: open ? panelWidth : 56,
            height: open ? 600 : 56,
            borderRadius: open ? 24 : 28,
          }}
          transition={spring}
          className={cn(
            "relative overflow-hidden border bg-surface shadow-[0_16px_36px_-10px_oklch(0_0_0/0.16),0_2px_6px_-2px_oklch(0_0_0/0.05)]",
            open ? "border-border" : "border-accent dark:border-[oklch(from_var(--accent)_calc(l+0.05)_c_h)]",
          )}
        >
          {open ? (
            <div
              ref={panelRef}
              role="dialog"
              aria-label={view === "chat" ? "Conversation with Ava Mitchell" : "Help"}
              tabIndex={-1}
              className="flex h-full flex-col outline-none"
            >
              <PanelHeader
                view={view}
                title={headerTitle}
                labels={labels}
                reduced={reduced}
                onBack={() => setView("home")}
                onClose={close}
              />
              <div className="relative min-h-0 flex-1">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={view === "article" ? `article-${article?.id}` : view}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, x: view === "home" ? -14 : 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, x: view === "home" ? 14 : -14 }}
                    transition={pickTransition(reduced, {
                      duration: motionTokens.duration.standard,
                      ease: motionTokens.ease.enter,
                    })}
                    className="absolute inset-0 overflow-y-auto pb-[94px]"
                  >
                    {view === "home" ? (
                      <HomeView
                        labels={labels}
                        query={query}
                        setQuery={setQuery}
                        searchRef={searchRef}
                        onTalk={goChat}
                        onOpenArticle={(a) => {
                          setArticle(a);
                          setView("article");
                        }}
                      />
                    ) : view === "article" && article ? (
                      <ArticleView article={article} labels={labels} />
                    ) : null}
                  </motion.div>
                </AnimatePresence>
                <DockSheet
                  view={view}
                  labels={labels}
                  reduced={reduced}
                  messages={messages}
                  typing={typing}
                  usedSuggestions={usedSuggestions}
                  draft={draft}
                  setDraft={setDraft}
                  composerRef={composerRef}
                  onSubmit={submitComposer}
                  onTalk={goChat}
                  onSuggestion={(text) => {
                    setUsedSuggestions((prev) => [...prev, text]);
                    send(text);
                  }}
                />
              </div>
            </div>
          ) : (
            <button
              ref={launcherRef}
              type="button"
              aria-haspopup="dialog"
              aria-label={
                unread
                  ? `${labels.openHelp}, ${unread} unread ${unread === 1 ? "reply" : "replies"} from Ava`
                  : labels.openHelp
              }
              onClick={openPanel}
              className={cn(
                "flex h-full w-full cursor-pointer items-center justify-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                accentBg,
              )}
            >
              <Glyph name="launcher" size={20} />
            </button>
          )}
        </motion.div>
          {!open && unread ? (
            <motion.span
              initial={reduced ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
              aria-hidden="true"
              className={cn(
                "absolute -top-1 -end-1 flex h-5 min-w-5 items-center justify-center rounded-full px-[6px] text-xs leading-5 font-medium text-white shadow-[0_0_0_2px_var(--surface-muted)]",
                accentBg,
              )}
            >
              {unread}
            </motion.span>
          ) : null}
        </div>
        <span role="status" className="sr-only">
          {announcement}
        </span>
      </div>
    </section>
  );
}
