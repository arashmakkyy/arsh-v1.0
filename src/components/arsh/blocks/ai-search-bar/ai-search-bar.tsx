import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Clock, LoaderCircle, Search, Sparkles, X } from "lucide-react";
import { AnswerPanel } from "./answer-panel";
import { ACCENT_INK, cn } from "./cn";
import { pickTransition } from "./motion";
import { Footer, GroupHeading, Kbd, OptionRow, ResultRowContent, SimpleRowContent } from "./parts";
import { SAMPLE_MODEL } from "./sample-data";
import type { AiSearchBarProps, AiSearchResult } from "./types";
import { useAiSearch, type Option } from "./use-ai-search";

export type { AiSearchAnswerEvent, AiSearchAnswerRequest, AiSearchBarProps, AiSearchGroup, AiSearchLabels, AiSearchResult } from "./types";

export function AiSearchBar(props: AiSearchBarProps) {
  const model = props.model ?? SAMPLE_MODEL;
  const placeholder = props.placeholder ?? "Search docs, customers and issues";
  const s = useAiSearch(props);
  const { labels } = s;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const bodyRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const optionDomId = (option: Option) => `${uid}-option-${s.options.indexOf(option)}`;
  const activeOption = s.options.find((o) => o.id === s.activeId);
  const askId = `${uid}-ask`;
  const listId = `${uid}-listbox`;
  const controls = s.query.trim() && !s.answerOpen ? `${askId} ${listId}` : listId;

  // Keep the active row in view while arrowing through long lists.
  useEffect(() => {
    if (!activeOption) return;
    document.getElementById(optionDomId(activeOption))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.activeId]);

  const badgeFor = (result: AiSearchResult): number | undefined => {
    const index = s.answer.sourceIds.indexOf(result.id);
    if (index < 0) return undefined;
    return s.answer.text.includes(`[${index + 1}]`) ? index + 1 : undefined;
  };

  const resultLabel = (result: AiSearchResult): string => {
    const badge = badgeFor(result);
    return [result.title, result.description, result.status ?? result.meta, badge ? `cited as source ${badge}` : null]
      .filter(Boolean)
      .join(", ");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      s.move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" && activeOption) {
      event.preventDefault();
      s.pick(activeOption);
    } else if (event.key === "Tab" && s.query.trim() && !s.answerOpen) {
      event.preventDefault();
      void s.ask(s.query);
    } else if (event.key === "Escape") {
      if (s.answerOpen) s.closeAnswer();
      else if (s.query) s.clear();
    }
  };

  const renderOption = (option: Option) => {
    const active = option.id === s.activeId;
    const common = {
      id: optionDomId(option),
      active,
      onActivate: () => s.setActiveId(option.id),
      onPick: () => s.pick(option),
    };
    if (option.kind === "result") {
      const group = s.groups.find((g) => g.id === option.result.group);
      return (
        <OptionRow key={option.id} {...common} lit={s.litId === option.result.id} label={resultLabel(option.result)}>
          <ResultRowContent result={option.result} group={group} query={s.query} badge={badgeFor(option.result)} />
        </OptionRow>
      );
    }
    if (option.kind === "recent" || option.kind === "suggestion") {
      return (
        <OptionRow key={option.id} {...common} label={option.text}>
          <SimpleRowContent
            icon={option.kind === "recent" ? <Clock size={16} /> : <Sparkles size={16} />}
            text={option.text}
            active={active}
            accentIcon={option.kind === "suggestion"}
          />
        </OptionRow>
      );
    }
    return null;
  };

  const askOption = s.options.find((o) => o.kind === "ask");
  const emptyView = !s.query.trim();
  const viewKey = emptyView ? "empty" : "results";

  return (
    <div ref={s.rootRef} className={cn("@container w-full max-w-[640px]", props.className)}>
      <div
        onPointerDown={s.stopAutoPlay}
        onKeyDown={s.stopAutoPlay}
        onFocus={s.stopAutoPlay}
        className="overflow-hidden rounded-[24px] border border-border bg-surface font-sans text-foreground tracking-[-0.07px] antialiased @max-[520px]:rounded-none @max-[520px]:border-0 @max-[520px]:bg-transparent"
      >
        <div className="flex h-14 items-center gap-3 border-b border-border-subtle ps-5 pe-3 @max-[520px]:ps-4">
          {s.searching ? (
            <LoaderCircle size={16} className="shrink-0 text-secondary motion-safe:animate-spin" />
          ) : (
            <Search size={16} className="shrink-0 text-secondary" />
          )}
          <input
            ref={s.inputRef}
            value={s.query}
            onChange={(event) => s.setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            role="combobox"
            aria-label={labels.search}
            aria-expanded={true}
            aria-controls={controls}
            aria-activedescendant={activeOption ? optionDomId(activeOption) : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] leading-6 outline-none placeholder:text-muted @max-[520px]:text-[16px]"
          />
          {s.query ? (
            <button
              type="button"
              aria-label={labels.clearSearch}
              onClick={s.clear}
              className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-[10px] text-secondary transition-colors outline-none hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <X size={14} />
            </button>
          ) : null}
        </div>

        <div
          ref={bodyRef}
          className="h-[288px] overflow-y-auto p-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <motion.div
            key={viewKey}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={pickTransition(reduced, { duration: 0.16, ease: [0.22, 1, 0.36, 1] })}
            className="flex flex-col gap-2"
          >
            {emptyView ? (
              <div role="listbox" id={listId} aria-label={labels.recentList} className="flex flex-col gap-2">
                {s.recent.length > 0 ? (
                  <div role="group" aria-label={labels.recent}>
                    <GroupHeading group={{ id: "recent", label: labels.recent }} />
                    {s.options.filter((o) => o.kind === "recent").map(renderOption)}
                  </div>
                ) : null}
                {s.suggestions.length > 0 ? (
                  <div role="group" aria-label={labels.askAi}>
                    <GroupHeading group={{ id: "suggestions", label: labels.askAi }} />
                    {s.options.filter((o) => o.kind === "suggestion").map(renderOption)}
                  </div>
                ) : null}
              </div>
            ) : (
              <>
                {s.answerOpen ? (
                  <AnswerPanel
                    answer={s.answer}
                    labels={labels}
                    model={model}
                    results={s.results}
                    copied={s.copied}
                    onCopy={() => void s.copyAnswer()}
                    onClose={s.closeAnswer}
                    onRetry={() => void s.ask(s.query)}
                    onCite={(id, hover) => s.setLitId(hover ? id : null)}
                    onCitePick={(id) => {
                      s.setActiveId(id);
                      s.inputRef.current?.focus();
                    }}
                  />
                ) : askOption ? (
                  <div role="listbox" id={askId} aria-label={labels.askList}>
                    <OptionRow
                      id={optionDomId(askOption)}
                      active={askOption.id === s.activeId}
                      label={`${labels.askAbout} “${s.query.trim()}”`}
                      onActivate={() => s.setActiveId(askOption.id)}
                      onPick={() => s.pick(askOption)}
                    >
                      <Sparkles size={16} className={cn("shrink-0", ACCENT_INK)} />
                      <span className="min-w-0 flex-1 truncate text-secondary">
                        {labels.askAbout} <span className="text-foreground">“{s.query.trim()}”</span>
                      </span>
                      <Kbd>Tab</Kbd>
                    </OptionRow>
                  </div>
                ) : null}

                {s.results.length > 0 ? (
                  <div role="listbox" id={listId} aria-label={labels.resultsList} className="flex flex-col gap-2">
                    {s.grouped.map(({ group, results }) => (
                      <div key={group.id} role="group" aria-label={group.label}>
                        <GroupHeading group={group} />
                        {results.map((result) =>
                          renderOption({ kind: "result", id: result.id, result }),
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <div role="listbox" id={listId} aria-label={labels.resultsList} />
                    {!s.answerOpen ? (
                      <div className="mt-0 flex flex-col items-center gap-1 px-4 py-10 text-center">
                        <span className="text-[13px] leading-5">
                          {labels.noMatches} “{s.query.trim()}”
                        </span>
                        <span className="flex items-center gap-1.5 text-[13px] leading-5 text-secondary">
                          {labels.noMatchesHint.split("{key}")[0]}
                          <Kbd>Tab</Kbd>
                          {labels.noMatchesHint.split("{key}")[1]}
                        </span>
                      </div>
                    ) : null}
                  </>
                )}
              </>
            )}
          </motion.div>
        </div>

        <Footer labels={labels} model={model} notice={s.notice} />
        <div role="status" aria-live="polite" className="sr-only">
          {s.announce}
        </div>
      </div>
    </div>
  );
}

export default AiSearchBar;
