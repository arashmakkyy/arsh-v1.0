"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import type { AiCommandAsk, AiCommandItem } from "./types";
import type { AiCommandController } from "./use-ai-command";
import { useWalkthrough } from "./use-walkthrough";
import type { WalkthroughApi } from "./use-walkthrough";

export interface PlaybackOptions {
  controller: AiCommandController;
  questions: string[];
  items?: AiCommandItem[];
  onAsk?: AiCommandAsk;
  autoPlay?: boolean;
  reduced: boolean;
  hotkey: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  setActiveKey: (key: string | null) => void;
}

/** Connects the palette controller to the looping walkthrough and the optional global Cmd/Ctrl+K shortcut. */
export function usePlayback({
  controller,
  questions,
  items,
  onAsk,
  autoPlay,
  reduced,
  hotkey,
  rootRef,
  inputRef,
  setActiveKey,
}: PlaybackOptions) {
  const api: WalkthroughApi = {
    enterSearch: controller.backToSearch,
    enterAsk: controller.enterAsk,
    backToSearch: controller.backToSearch,
    setQuery: controller.setQuery,
    setActiveKey,
    ask: controller.askQuestion,
    runAction: controller.runAction,
    waitForAnswer: controller.waitForAnswer,
    waitForAction: controller.waitForAction,
    getQuestions: () => questions,
    getActions: controller.getActions,
  };
  const enabled = autoPlay ?? (items === undefined && onAsk === undefined);
  const { stop } = useWalkthrough({ enabled, reduced, rootRef, api });

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        stop();
        inputRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey, inputRef, stop]);

  return { stop };
}
