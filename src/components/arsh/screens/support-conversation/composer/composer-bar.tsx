"use client";

import { useRef, type ChangeEvent } from "react";
import { Paperclip } from "lucide-react";
import { cn } from "../cn";
import { supportLabels } from "../labels";
import { useSupportLayout } from "../layout";
import { useSupport } from "../provider";
import { Button } from "../ui/button";
import { ArticlesMenu } from "./articles-menu";
import { SavedRepliesMenu } from "./saved-replies-menu";

const L = supportLabels;

/** Bottom composer toolbar: saved replies, articles, file attach and send. */
export function ComposerBar() {
  const { state, actions } = useSupport();
  const { narrow, tiny } = useSupportLayout();
  const fileRef = useRef<HTMLInputElement>(null);
  const showLabel = !narrow;
  const sendLabel = state.mode === "note" ? L.composer.addNote : L.composer.send;

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (files && files.length > 0) actions.addFiles(files);
    event.target.value = "";
  }

  return (
    <div className="flex items-center gap-0.5 px-2 pb-2 pt-1">
      <SavedRepliesMenu showLabel={showLabel} />
      <ArticlesMenu showLabel={showLabel} />
      <input
        ref={fileRef}
        type="file"
        multiple
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={handleFiles}
      />
      <Button
        variant="ghost"
        size="sm"
        aria-label={L.composer.attach}
        onClick={() => fileRef.current?.click()}
        className={cn(
          "gap-1.5 font-normal text-secondary",
          showLabel ? "px-2.5" : "h-8 w-11 min-w-11 px-0",
        )}
      >
        <Paperclip size={16} strokeWidth={1.7} aria-hidden="true" className="flex-none" />
      </Button>
      <Button
        variant="primary"
        size="sm"
        disabled={!state.draft.trim()}
        onClick={() => actions.sendReply(false)}
        className={cn("ms-auto min-w-[84px] rounded-[8px] px-3", tiny && "min-w-[72px]")}
      >
        {sendLabel}
      </Button>
    </div>
  );
}
