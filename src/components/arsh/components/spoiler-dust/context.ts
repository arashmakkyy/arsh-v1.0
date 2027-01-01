import { createContext, useContext } from "react";
import type { SpoilerScope } from "./types";

export const SpoilerContext = createContext<SpoilerScope | null>(null);

export function useSpoilerScope(): SpoilerScope {
  const scope = useContext(SpoilerContext);
  if (!scope) throw new Error("Spoiler must sit inside SpoilerDust");
  return scope;
}
