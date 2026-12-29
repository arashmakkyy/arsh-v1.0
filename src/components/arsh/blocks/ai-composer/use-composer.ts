import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { DEFAULT_LABELS } from "./labels";
import type { ListOption } from "./listbox";
import type { AttachAction } from "./menus";
import { DICTATION_TEXT, sampleCommands, sampleMentions, sampleModels, sampleSuggestions } from "./sample-data";
import { findTokens, tokenAt, triggerAt, type Trigger } from "./tokens";
import { useAttachments } from "./use-attachments";
import { useThread } from "./use-thread";
import type { AiComposerProps, ComposerEffort, ComposerMessage, ComposerModel } from "./types";

export function useComposer(props: AiComposerProps) {
  const labels = useMemo(
    () => ({ ...DEFAULT_LABELS, ...props.labels, status: { ...DEFAULT_LABELS.status, ...props.labels?.status } }),
    [props.labels],
  );
  const models = props.models ?? sampleModels;
  const suggestions = (props.suggestions ?? sampleSuggestions).slice(0, 3);
  const maxLength = props.maxLength ?? 4000;
  const [text, setText] = useState("");
  const [model, setModel] = useState<ComposerModel>(
    () => models.find(m => m.id === props.defaultModel) ?? models[0] ?? sampleModels[0]!,
  );
  const [effort, setEffort] = useState<ComposerEffort>(model.defaultEffort);
  const [webSearch, setWebSearch] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [trigger, setTrigger] = useState<Trigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [listening, setListening] = useState(false);
  const [dictSeconds, setDictSeconds] = useState(0);
  const [status, setStatus] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const announce = useCallback((msg: string) => setStatus(msg), []);
  const att = useAttachments(labels, announce);
  const thread = useThread(labels, props.onSend, announce);
  const tokens = useMemo(() => findTokens(text), [text]);
  const started = thread.turns.length > 0;

  const options: ListOption[] = useMemo(() => {
    if (!trigger) return [];
    const q = trigger.query.toLowerCase();
    if (trigger.kind === "command") {
      return sampleCommands
        .filter(c => c.id.startsWith(q))
        .map(c => ({ id: c.id, name: c.name, note: c.note, command: c }));
    }
    return sampleMentions
      .filter(m => m.name.toLowerCase().includes(q))
      .map(m => ({ id: m.id, name: m.name, note: m.note, group: m.group, mention: m }));
  }, [trigger]);

  const setValue = useCallback((value: string, caret: number) => {
    setText(value);
    setTrigger(triggerAt(value, caret));
    setActiveIndex(0);
  }, []);

  const focusField = (caret?: number) => {
    const el = fieldRef.current;
    if (!el) return;
    el.focus();
    if (caret !== undefined) el.setSelectionRange(caret, caret);
  };

  const pickOption = useCallback(
    (option: ListOption) => {
      if (!trigger) return;
      const inserted = option.command ? option.command.name : `@${option.name}`;
      const caret = fieldRef.current?.selectionStart ?? trigger.start + trigger.query.length + 1;
      const next = `${text.slice(0, trigger.start)}${inserted} ${text.slice(caret)}`;
      setTrigger(null);
      setText(next);
      requestAnimationFrame(() => focusField(trigger.start + inserted.length + 1));
    },
    [text, trigger],
  );

  const overLimit = text.length > maxLength;
  const canSend =
    !thread.busy && !att.uploading && !overLimit && (text.trim().length > 0 || att.attachments.length > 0);

  const send = useCallback(() => {
    if (!canSend) return;
    const message: ComposerMessage = {
      text: text.trim(),
      tokens: findTokens(text.trim()),
      attachments: att.attachments,
      files: att.attachments.flatMap(a => (a.file ? [a.file] : [])),
      model: model.id,
      effort,
      webSearch,
      thinking,
    };
    setText("");
    setTrigger(null);
    att.clear();
    thread.send(message, model);
  }, [att, canSend, effort, model, text, thinking, thread, webSearch]);

  // Dictation: simulated waveform + timer, inserts the sample sentence.
  useEffect(() => {
    if (!listening) return;
    setDictSeconds(0);
    announce(labels.status.dictationSimulated);
    const tick = window.setInterval(() => setDictSeconds(s => s + 1), 1000);
    const done = window.setTimeout(() => finishDictation(true), 6000);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening]);

  const finishDictation = (insert: boolean) => {
    setListening(false);
    if (insert) {
      setText(prev => (prev.trim() ? `${prev.replace(/\s+$/, "")} ${DICTATION_TEXT}` : DICTATION_TEXT));
      announce(labels.status.inserted(DICTATION_TEXT));
    }
    requestAnimationFrame(() => focusField());
  };

  const onAttachAction = (action: AttachAction) => {
    if (action === "upload") {
      fileRef.current?.click();
      return;
    }
    if (action === "mention") {
      const next = text && !text.endsWith(" ") ? `${text} @` : `${text}@`;
      setValue(next, next.length);
      requestAnimationFrame(() => focusField(next.length));
      return;
    }
    att.addSimulated(action);
    announce(labels.status.actionSimulated(
      action === "drive" ? labels.addFromDrive : action === "github" ? labels.addFromGithub : labels.takeScreenshot,
    ));
    requestAnimationFrame(() => focusField());
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = event.currentTarget;
    const caret = el.selectionStart ?? 0;
    if (trigger && options.length > 0) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const delta = event.key === "ArrowDown" ? 1 : -1;
        setActiveIndex(i => (i + delta + options.length) % options.length);
        return;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        const option = options[activeIndex];
        if (option) pickOption(option);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setTrigger(null);
        return;
      }
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
      return;
    }
    if (event.key === "Escape" && thread.busy) {
      event.preventDefault();
      thread.stop();
      return;
    }
    if ((event.key === "Backspace" || event.key === "Delete") && el.selectionStart === el.selectionEnd) {
      const token = tokenAt(tokens, caret, event.key === "Backspace" ? -1 : 1);
      if (token) {
        event.preventDefault();
        const next = text.slice(0, token.start) + text.slice(token.end).replace(/^ /, "");
        setValue(next, token.start);
        requestAnimationFrame(() => focusField(token.start));
      }
      return;
    }
    if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && el.selectionStart === el.selectionEnd) {
      const rtl = getComputedStyle(el).direction === "rtl";
      const forward = (event.key === "ArrowRight") !== rtl;
      const token = tokenAt(tokens, caret, forward ? 1 : -1);
      if (token && caret !== (forward ? token.end : token.start)) {
        event.preventDefault();
        focusField(forward ? token.end : token.start);
      }
    }
  };

  const ratio = text.length / maxLength;
  const sendState: "empty" | "ready" | "blocked" | "streaming" = thread.busy ? "streaming" : canSend ? "ready" : att.uploading || overLimit ? "blocked" : "empty";
  return {
    labels, suggestions, text, model, effort, webSearch, thinking, trigger, options, activeIndex,
    setActiveIndex, listening, dictSeconds, status, dragOver, setDragOver, rootRef, fieldRef, fileRef,
    uid, att, thread, tokens, started, setValue, focusField, pickOption, send, finishDictation,
    setListening, onAttachAction, onKeyDown, ratio, sendState, maxLength,
    setModel, setEffort, setWebSearch, setThinking, setText, announce,
  };
}
