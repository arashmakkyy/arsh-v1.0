"use client";

import { HintKbd } from "./hint-kbd";
import { ClaudeMark } from "./marks";
import { SwapNode } from "./swap";
import type { AiCommandLabels, AiCommandModel } from "./types";

export type FooterView = "search" | "prompt" | "answer";

export interface FooterProps {
  viewKey: FooterView;
  labels: AiCommandLabels;
  model: AiCommandModel;
}

function NavHint({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-0.5 whitespace-nowrap [@container(max-width:540px)]:hidden">
      <HintKbd keys="up" />
      <HintKbd keys="down" />
      <span className="ms-1">{label}</span>
    </span>
  );
}

/** Model on the start side, contextual key hints on the end side. */
export function Footer({ viewKey, labels, model }: FooterProps) {
  return (
    <div className="flex h-10 shrink-0 items-center justify-between gap-4 border-t border-[var(--border-subtle)] ps-5 pe-4 text-xs leading-[1.4] text-muted [@container(max-width:400px)]:pe-3">
      <span className="flex min-w-0 items-center gap-3">
        <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center text-muted [&>svg]:size-3.5">
          {model.mark ?? <ClaudeMark className="size-3.5" />}
        </span>
        <span className="truncate text-xs font-normal leading-[1.4] text-muted [@container(max-width:400px)]:max-w-[132px]">{model.name}</span>
      </span>
      <div aria-hidden="true" className="flex shrink-0 items-center">
        <SwapNode swapKey={viewKey} className="hintRow inline-flex items-center gap-3">
          {viewKey === "search" ? (
            <>
              <NavHint label={labels.navigateHint} />
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <HintKbd keys="enter" />
                <span>{labels.openHint}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <HintKbd keys="tab" />
                <span>{labels.ask}</span>
              </span>
            </>
          ) : (
            <>
              <NavHint label={labels.navigateHint} />
              {viewKey === "prompt" ? (
                <>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <HintKbd keys="enter" />
                    <span>{labels.askHint}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <HintKbd keys="esc" />
                    <span>{labels.backHint}</span>
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <HintKbd keys="enter" />
                    <span>{labels.runHint}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <HintKbd keys="esc" />
                    <span>{labels.backHint}</span>
                  </span>
                </>
              )}
            </>
          )}
        </SwapNode>
      </div>
    </div>
  );
}
