"use client";

import { Kbd } from "../kbd";

/** Compact key hint tuned to the palette footer and shortcut cells. */
export function HintKbd({ keys }: { keys: string }) {
  return <Kbd keys={keys} size="sm" className="[&_kbd]:text-[11px] [&_kbd]:leading-[11px]" />;
}
