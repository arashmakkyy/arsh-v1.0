"use client";

import { Check } from "lucide-react";
import { supportLabels } from "../labels";
import { useSupport } from "../provider";
import { Button } from "../ui/button";

const L = supportLabels;

/** Replaces the composer while a conversation is closed, with reopen and next shortcuts. */
export function ClosedNotice({ firstName }: { firstName: string }) {
  const { actions } = useSupport();

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-[14px] border border-border bg-surface-raised p-2 ps-3.5">
      <Check size={16} strokeWidth={2} aria-hidden="true" className="flex-none text-success" />
      <p className="min-w-[180px] flex-1 text-sm leading-5 text-secondary">
        {L.composer.closedNotice(firstName)}
      </p>
      <Button
        variant="ghost"
        size="sm"
        onClick={actions.nextConversation}
        className="px-2.5 font-normal text-secondary"
      >
        {L.composer.nextConversation}
      </Button>
      <Button variant="secondary" size="sm" onClick={actions.toggleClose} className="rounded-[10px] px-3.5">
        {L.composer.reopen}
      </Button>
    </div>
  );
}
