import { SquarePen } from "lucide-react";
import { AttachmentRow } from "./attachments";
import { cn } from "./cn";
import { ComposerField } from "./field";
import { SuggestionIcon } from "./marks";
import { ModelMenu, PlusMenu } from "./menus";
import { sampleModels } from "./sample-data";
import { CounterRing, DictationRow, MicButton, SendButton, ToolToggle } from "./toolbar";
import { Thread } from "./thread";
import type { AiComposerProps } from "./types";
import { useComposer } from "./use-composer";

export function AiComposer(props: AiComposerProps) {
  const c = useComposer(props);
  const {
    labels, suggestions, text, model, effort, webSearch, thinking, trigger, options, activeIndex,
    setActiveIndex, listening, dictSeconds, status, dragOver, setDragOver, rootRef, fieldRef, fileRef,
    uid, att, thread, tokens, started, setValue, focusField, pickOption, send, finishDictation,
    setListening, onAttachAction, onKeyDown, ratio, sendState, maxLength,
    setModel, setEffort, setWebSearch, setThinking, setText, announce,
  } = c;
  const models = props.models ?? sampleModels;
  return (
    <div ref={rootRef} className={cn("@container relative flex h-full w-full flex-col bg-background text-foreground", props.className)}>
      {started && (
        <button
          type="button"
          aria-label={labels.newChat}
          title={labels.newChat}
          onClick={() => {
            thread.reset();
            setText("");
            att.clear();
          }}
          className="absolute end-5 top-5 z-10 inline-flex size-8 cursor-pointer items-center justify-center rounded-[10px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <SquarePen size={16} aria-hidden="true" />
        </button>
      )}
      <div
        className={cn(
          "mx-auto flex min-h-0 w-full max-w-[688px] flex-1 flex-col px-4 @min-[561px]:px-6",
          started ? "justify-end" : "justify-center",
        )}
      >
        {started ? (
          <div className="min-h-0 flex-1 overflow-y-auto pb-6 pt-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <Thread turns={thread.turns} labels={labels} onRetry={thread.retry} />
          </div>
        ) : (
          <h2 className="pb-4 text-center font-display text-[15px] font-medium leading-[16.5px] tracking-[-0.011em]">
            {props.greeting ?? "What should we work on?"}
          </h2>
        )}
        <div
          onDragOver={event => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={event => {
            event.preventDefault();
            setDragOver(false);
            if (event.dataTransfer.files.length) att.addFiles(event.dataTransfer.files);
          }}
          className={cn(
            "relative rounded-[22px] border bg-surface p-2 shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)] transition-colors",
            dragOver ? "border-accent" : "border-border-subtle",
            started && "mb-6",
          )}
        >
          <AttachmentRow attachments={att.attachments} labels={labels} onRemove={att.remove} />
          {listening ? (
            <DictationRow
              labels={labels}
              seconds={dictSeconds}
              onCancel={() => finishDictation(false)}
              onDone={() => finishDictation(true)}
            />
          ) : (
            <ComposerField
              ref={fieldRef}
              value={text}
              tokens={tokens}
              placeholder={props.placeholder ?? "Ask anything, / for commands, @ to add context"}
              labels={labels}
              hintId={`${uid}-hint`}
              listId={`${uid}-list`}
              trigger={trigger}
              options={options}
              activeIndex={activeIndex}
              onChange={setValue}
              onKeyDown={onKeyDown}
              onPaste={event => {
                const pasted = event.clipboardData.getData("text");
                if (pasted.length > 1200 || pasted.split("\n").length > 24) {
                  event.preventDefault();
                  att.addPaste(pasted);
                } else if (event.clipboardData.files.length) {
                  event.preventDefault();
                  att.addFiles(event.clipboardData.files);
                }
              }}
              onPick={pickOption}
              onHoverOption={setActiveIndex}
            />
          )}
          <div className="mt-1 flex items-center gap-1">
            <PlusMenu labels={labels} portalHost={rootRef.current} onAction={onAttachAction} />
            <ToolToggle
              label={labels.webSearch}
              icon="web"
              on={webSearch}
              onToggle={() => {
                setWebSearch(v => !v);
                announce(webSearch ? labels.status.toggleOff(labels.webSearch) : labels.status.toggleOn(labels.webSearch));
              }}
            />
            <ToolToggle
              label={labels.extendedThinking}
              icon="thinking"
              on={thinking}
              onToggle={() => {
                setThinking(v => !v);
                announce(thinking ? labels.status.toggleOff(labels.extendedThinking) : labels.status.toggleOn(labels.extendedThinking));
              }}
            />
            <span className="min-w-0 flex-1" />
            {ratio >= 0.8 && (
              <span className="flex items-center gap-1.5 pe-1">
                <span className={cn("text-[12px] tabular-nums @max-[400px]:hidden", ratio >= 0.95 ? "text-warning" : "text-muted")}>
                  {maxLength - text.length}
                </span>
                <CounterRing ratio={ratio} label={labels.charactersLeft(maxLength - text.length)} />
              </span>
            )}
            <ModelMenu
              labels={labels}
              models={models}
              model={model}
              effort={effort}
              portalHost={rootRef.current}
              onModel={next => {
                setModel(next);
                setEffort(next.defaultEffort);
                announce(labels.status.modelChosen(next.name, labels.efforts[next.defaultEffort]));
              }}
              onEffort={next => {
                setEffort(next);
                announce(labels.status.modelChosen(model.name, labels.efforts[next]));
              }}
            />
            <MicButton labels={labels} listening={listening} onToggle={() => (listening ? finishDictation(true) : setListening(true))} />
            <SendButton labels={labels} state={sendState} progress={thread.progress} onSend={send} onStop={thread.stop} />
          </div>
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            aria-hidden="true"
            tabIndex={-1}
            onChange={event => {
              if (event.target.files?.length) att.addFiles(event.target.files);
              event.target.value = "";
              focusField();
            }}
          />
        </div>
        {!started && suggestions.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 pt-4 @max-[560px]:flex-col @max-[560px]:flex-nowrap">
            {suggestions.map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setValue(s.prompt, s.prompt.length);
                  requestAnimationFrame(() => focusField(s.prompt.length));
                }}
                className="flex h-8 cursor-pointer items-center gap-2 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium leading-5 text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50 @max-[560px]:w-full"
              >
                <SuggestionIcon icon={s.icon} />
                <bdi dir="auto">{s.label}</bdi>
              </button>
            ))}
          </div>
        )}
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>
    </div>
  );
}

export default AiComposer;
