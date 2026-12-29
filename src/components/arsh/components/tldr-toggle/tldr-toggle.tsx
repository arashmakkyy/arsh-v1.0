import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { ClaudeLogo } from "../../lib/brand-icons";
import { tldrSampleArticle } from "./data";
import { FullArticle, ResultBody } from "./body";
import { LengthSlider, ModeSwitch } from "./controls";
import { ArticleHeader } from "./header";
import { TldrFooter } from "./parts";
import type { TldrLength, TldrMode, TldrToggleProps } from "./types";
import { DEFAULT_TLDR_LABELS } from "./types";
import { useTldr } from "./use-tldr";

export function TldrToggle(props: TldrToggleProps) {
  const article = props.article ?? tldrSampleArticle;
  const labels = useMemo(
    () => ({ ...DEFAULT_TLDR_LABELS, ...props.labels }),
    [props.labels],
  );
  const model = props.model ?? {
    name: "Claude Haiku 5.5",
    mark: <ClaudeLogo size={14} />,
  };
  const simulated = props.simulated ?? !props.summarize;
  const autoPlay = props.autoPlay ?? !props.summarize;
  const [innerMode, setInnerMode] = useState<TldrMode>(props.defaultMode ?? "full");
  const [innerLength, setInnerLength] = useState<TldrLength>(props.defaultLength ?? 2);
  const mode = props.mode ?? innerMode;
  const length = props.length ?? innerLength;
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const paragraphRefs = useRef(new Map<string, HTMLParagraphElement>());
  const touchedRef = useRef(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [bodyHeight, setBodyHeight] = useState<number | "auto">("auto");
  const widthRef = useRef(0);

  const { view, announcement, run, stop, ensure } = useTldr({
    article,
    summarize: props.summarize,
    modelName: model.name,
    mode,
    length,
    simulated,
    labels,
    onComplete: props.onComplete,
  });

  const readingTime =
    article.readingTime ??
    (article.paragraphs.length
      ? labels.minRead(
          Math.max(
            1,
            Math.round(
              article.paragraphs.reduce(
                (sum, paragraph) => sum + paragraph.text.split(/\s+/).length,
                0,
              ) / 230,
            ),
          ),
        )
      : null);

  const changeMode = useCallback(
    (next: TldrMode) => {
      touchedRef.current = true;
      if (props.mode === undefined) setInnerMode(next);
      props.onModeChange?.(next);
      ensure(next, length);
    },
    [ensure, length, props],
  );

  const commitLength = useCallback(
    (next: TldrLength) => {
      touchedRef.current = true;
      if (props.length === undefined) setInnerLength(next);
      props.onLengthChange?.(next);
      if (mode !== "full") ensure(mode, next);
    },
    [ensure, mode, props],
  );

  // Autoplay: open the summary once half in view for a second, unless touched.
  useEffect(() => {
    if (!autoPlay || mode !== "full" || !rootRef.current) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          timer = setTimeout(() => {
            if (!touchedRef.current) changeMode("summary");
          }, 1000);
        } else if (timer) {
          clearTimeout(timer);
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(rootRef.current);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay]);

  // Height spring following body content; container resizes cut straight.
  useEffect(() => {
    const element = bodyRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]!.contentRect;
      if (Math.abs(rect.width - widthRef.current) > 1) {
        widthRef.current = rect.width;
        setBodyHeight("auto");
        requestAnimationFrame(() => setBodyHeight(element.scrollHeight));
        return;
      }
      setBodyHeight(element.scrollHeight);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const jump = useCallback(
    (paragraphId: string) => {
      props.onJump?.(paragraphId);
      changeMode("full");
      window.setTimeout(
        () => {
          const element = paragraphRefs.current.get(paragraphId);
          if (!element) return;
          element.scrollIntoView({
            behavior: reduced ? "auto" : "smooth",
            block: "center",
          });
          element.focus({ preventScroll: true });
          setHighlightId(paragraphId);
          window.setTimeout(() => setHighlightId(null), 2200);
        },
        reduced ? 0 : 380,
      );
    },
    [changeMode, props, reduced],
  );

  const copy = useCallback(() => {
    const text =
      mode === "points"
        ? view.points.map((point) => point.text).join("\n")
        : view.text;
    void navigator.clipboard?.writeText(text).catch(() => undefined);
  }, [mode, view]);

  const running = view.status === "thinking" || view.status === "writing";

  return (
    <Tooltip.Provider delayDuration={500}>
      <article
        ref={rootRef}
        aria-busy={running || undefined}
        onPointerDown={() => {
          touchedRef.current = true;
        }}
        className={`@container w-full max-w-[680px] overflow-hidden rounded-[20px] border border-border bg-surface text-[13px] leading-[18.85px] tracking-[-0.005em] text-foreground ${
          props.className ?? ""
        }`}
      >
        <ArticleHeader article={article} readingTime={readingTime} />
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-5 max-[440px]:px-4">
          <ModeSwitch mode={mode} labels={labels} onChange={changeMode} />
          <LengthSlider
            length={length}
            mode={mode}
            labels={labels}
            onPreview={() => undefined}
            onCommit={commitLength}
          />
        </div>
        <div className="border-t border-border-subtle">
          <motion.div
            animate={{ height: bodyHeight }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", visualDuration: 0.26, bounce: 0 }
            }
            className="overflow-hidden"
          >
            <div ref={bodyRef} className="px-6 pb-6 pt-5 max-[440px]:px-4 max-[440px]:pb-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={mode}
                  initial={{ opacity: reduced ? 1 : 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: reduced ? 1 : 0 }}
                  transition={{ duration: reduced ? 0 : 0.16 }}
                >
                  {article.paragraphs.length === 0 ? (
                    <p className="py-6 text-center text-muted">{labels.empty}</p>
                  ) : mode === "full" ? (
                    <FullArticle
                      article={article}
                      highlightId={highlightId}
                      paragraphRefs={paragraphRefs}
                    />
                  ) : (
                    <ResultBody
                      view={view}
                      mode={mode}
                      article={article}
                      labels={labels}
                      simulated={simulated}
                      onJump={jump}
                    />
                  )}
                  {mode !== "full" && article.paragraphs.length > 0 ? (
                    <TldrFooter
                      view={view}
                      mode={mode}
                      model={model}
                      labels={labels}
                      onStop={stop}
                      onRegenerate={() => {
                        if (mode === "summary" || mode === "points") void run(mode, length, true);
                      }}
                      onCopy={copy}
                    />
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
        <span aria-live="polite" className="sr-only">
          {announcement}
        </span>
      </article>
    </Tooltip.Provider>
  );
}
