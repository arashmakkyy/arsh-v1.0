import { animate, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { ClaudeLogo } from "../../lib/brand-icons";
import { Controls } from "./controls";
import { ALL_LANGUAGES, LANGUAGE_META, SAMPLE_TEXT, SAMPLE_TRANSLATIONS, detectLanguage } from "./languages";
import { DEFAULT_LABELS, type AiTranslateLanguageCode, type AiTranslateProps } from "./types";
import { useTranslateEngine } from "./use-translate";

export function AiTranslate(props: AiTranslateProps) {
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const text = props.text ?? SAMPLE_TEXT;
  const isSample = props.text == null;
  const source = props.sourceLanguage ?? detectLanguage(text);
  const languages = props.languages ?? ALL_LANGUAGES;
  const reduced = useReducedMotion() ?? false;
  const author = props.author === undefined ? { name: "Chloé Nguyen", role: "Mobile lead" } : props.author;
  const timestamp = props.timestamp ?? (isSample ? "Oct 27, 09:14" : undefined);
  const model = props.model ?? { name: "Claude Haiku 5.5" };
  const simulated = props.simulated ?? !props.translate;
  const autoPlay = props.autoPlay ?? isSample;

  const engine = useTranslateEngine({
    text, source,
    translate: props.translate,
    translations: props.translations,
    sampleTranslations: isSample ? SAMPLE_TRANSLATIONS : null,
    onTranslate: props.onTranslate,
    onError: props.onError,
    reduced,
  });
  const { displayLang, displayText, stream, error } = engine;
  const current = props.value ?? displayLang;
  const lastTranslated = useRef<AiTranslateLanguageCode>(source === "en" ? "de" : "en");
  const interacted = useRef(false);
  const rootRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);

  const announce = useCallback((lang: AiTranslateLanguageCode) => {
    const base = lang === source
      ? labels.announceOriginal(LANGUAGE_META[source].english)
      : labels.announceTranslated(LANGUAGE_META[source].english, LANGUAGE_META[lang].english);
    engine.setAnnouncement(simulated && lang !== source ? `${base}. ${labels.simulated}.` : base);
  }, [engine, labels, simulated, source]);

  const pick = useCallback(async (lang: AiTranslateLanguageCode) => {
    props.onValueChange?.(lang);
    if (lang !== source) lastTranslated.current = lang;
    if (engine.showCached(lang)) { announce(lang); return; }
    if (await engine.run(lang)) announce(lang);
  }, [announce, engine, props, source]);

  // Initial / controlled value.
  const initialised = useRef(false);
  useEffect(() => {
    if (initialised.current) return;
    initialised.current = true;
    const start = props.value ?? props.defaultValue;
    if (start && start !== source) void pick(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const prevValue = useRef(props.value);
  useEffect(() => {
    if (props.value && props.value !== prevValue.current) {
      prevValue.current = props.value;
      if (props.value !== displayLang) void pick(props.value);
    }
  }, [props.value, displayLang, pick]);

  // Autoplay tour: English, Deutsch, 日本語, Português, original, loop.
  useEffect(() => {
    if (!autoPlay || interacted.current || !visible || stream || error) return;
    const tour: AiTranslateLanguageCode[] = (["en", "de", "ja", "pt"] as AiTranslateLanguageCode[])
      .filter(l => l !== source && languages.includes(l));
    const seq = [...tour, source];
    const idx = seq.indexOf(displayLang);
    const next = seq[(idx + 1) % seq.length] ?? source;
    const t = setTimeout(() => { if (!interacted.current) void pick(next); }, reduced ? 400 : 2800);
    return () => clearTimeout(t);
  }, [autoPlay, visible, stream, error, displayLang, languages, pick, reduced, source]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e?.isIntersecting ?? true), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Height spring following the paragraph.
  const paraWrap = useRef<HTMLDivElement>(null);
  const paraInner = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const wrap = paraWrap.current, inner = paraInner.current;
    if (!wrap || !inner || typeof ResizeObserver === "undefined") return;
    let first = true;
    const ro = new ResizeObserver(() => {
      const h = inner.offsetHeight;
      if (h === 0) return;
      if (first || reduced) { wrap.style.height = "auto"; first = false; return; }
      if (wrap.style.height === "auto" || !wrap.style.height) wrap.style.height = `${wrap.offsetHeight}px`;
      animate(wrap, { height: h }, {
        type: "spring", visualDuration: 0.24, bounce: 0,
        onComplete: () => { wrap.style.height = "auto"; },
      });
    });
    ro.observe(inner);
    return () => ro.disconnect();
  }, [reduced, displayLang, stream?.to]);

  const showingOriginal = displayLang === source && !stream;
  const status = error
    ? labels.couldntTranslate
    : stream
      ? labels.translatingTo(LANGUAGE_META[stream.to].english)
      : showingOriginal
        ? (displayText === text && !lastTranslated.current ? model.name : labels.showingOriginal)
        : labels.translatedFrom(LANGUAGE_META[source].english);
  const idleOriginal = showingOriginal && status === model.name;

  const paragraph = useMemo(() => {
    if (stream) {
      const remaining = stream.oldSentences.slice(stream.retired);
      return (
        <>
          {stream.chunks.map((c, i) => (
            <motion.span key={i} lang={stream.to} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={pickTransition(reduced, { duration: 0.14, ease: motionTokens.ease.standard })}>
              {c}
            </motion.span>
          ))}
          {remaining.length > 0 && (
            <motion.span lang={stream.oldLang} initial={{ opacity: 1 }} animate={{ opacity: 0.45 }}
              transition={pickTransition(reduced, { duration: 0.2, ease: motionTokens.ease.standard })}>
              {(stream.chunks.length ? " " : "") + remaining.join(" ")}
            </motion.span>
          )}
        </>
      );
    }
    return displayText;
  }, [stream, displayText, reduced]);

  return (
    <section
      ref={rootRef}
      aria-label={author?.name}
      onPointerDownCapture={() => { interacted.current = true; }}
      onKeyDownCapture={() => { interacted.current = true; }}
      className={`w-full max-w-[620px] rounded-[20px] border border-border bg-surface p-5 font-sans text-[13px] leading-5 tracking-[-0.005em] text-foreground [container-type:inline-size] [@container(max-width:470px)]:p-4 ${props.className ?? ""}`}
    >
      <div className="flex items-start gap-3">
        {author && (
          <>
            {author.avatar ? (
              <img src={author.avatar} alt="" className="size-9 flex-none rounded-full object-cover" />
            ) : (
              <span aria-hidden="true" className="size-9 flex-none rounded-full shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone-orchid)_35%,transparent),inset_-6px_-8px_12px_color-mix(in_oklab,var(--tone-orchid)_45%,transparent)] bg-[radial-gradient(circle_at_32%_24%,color-mix(in_oklab,white_90%,transparent),transparent_42%),radial-gradient(circle_at_10%_52%,color-mix(in_oklab,var(--tone-sky)_66%,white),transparent_64%),radial-gradient(circle_at_86%_30%,color-mix(in_oklab,var(--tone-orchid)_70%,white),transparent_64%),radial-gradient(circle_at_26%_88%,color-mix(in_oklab,var(--tone-rose)_60%,white),transparent_56%),linear-gradient(115deg,color-mix(in_oklab,var(--tone-sky)_46%,white),color-mix(in_oklab,var(--tone-orchid)_54%,white))]" />
            )}
            <div className="min-w-0 flex-1">
              <span className="block truncate font-medium leading-5">{author.name}</span>
              {(author.role || timestamp) && (
                <span className="block truncate text-xs leading-4 text-muted">
                  {[author.role, timestamp].filter(Boolean).join(" · ")}
                </span>
              )}
            </div>
          </>
        )}
        <span dir="auto" className={`inline-flex h-6 flex-none items-center gap-1 rounded-full bg-surface-muted px-2.5 text-xs font-medium leading-4 ${author ? "" : "ms-auto"}`}>
          <span className="text-muted [@container(max-width:380px)]:hidden">
            {props.sourceLanguage ? labels.writtenIn : labels.detected}
          </span>
          <span>{LANGUAGE_META[source].english}</span>
        </span>
      </div>

      <div ref={paraWrap} className="mt-3.5 overflow-hidden">
        <motion.p
          ref={paraInner}
          key={stream ? `stream-${stream.to}` : displayLang}
          lang={stream ? stream.to : displayLang}
          dir="auto"
          aria-busy={!!stream}
          className="text-[13px] leading-[19px] [text-wrap:pretty]"
          initial={stream ? false : { opacity: 0, y: reduced ? 0 : 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.standard })}
        >
          {paragraph}
        </motion.p>
      </div>

      <div className="mt-4">
        <Controls
          labels={labels}
          languages={languages}
          source={source}
          current={stream?.to ?? current}
          showingOriginal={showingOriginal}
          status={idleOriginal ? model.name : status}
          isError={!!error}
          errorTitle={error?.message}
          mark={model.mark ?? <ClaudeLogo size={16} className="flex-none" />}
          reduced={reduced}
          onPick={lang => void pick(lang)}
          onToggleOriginal={() => void pick(showingOriginal ? lastTranslated.current : source)}
          onRetry={() => error && void pick(error.to)}
        />
      </div>

      <span role="status" aria-live="polite" className="sr-only">{engine.announcement}</span>
    </section>
  );
}

export default AiTranslate;
