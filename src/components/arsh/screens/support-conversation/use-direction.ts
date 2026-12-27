"use client";

import { useEffect, useState } from "react";

export type SupportDirection = "ltr" | "rtl";

function readDirection(): SupportDirection {
  if (typeof document === "undefined") return "ltr";
  const root = document.documentElement;
  if (root.dir === "rtl") return "rtl";
  if (root.dir === "ltr") return "ltr";
  return getComputedStyle(root).direction === "rtl" ? "rtl" : "ltr";
}

/** Track the document's writing direction, including runtime toggles. */
export function useDirection(): SupportDirection {
  const [direction, setDirection] = useState<SupportDirection>(readDirection);
  useEffect(() => {
    const root = document.documentElement;
    const update = () => setDirection(readDirection());
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["dir", "style", "class"] });
    return () => observer.disconnect();
  }, []);
  return direction;
}
