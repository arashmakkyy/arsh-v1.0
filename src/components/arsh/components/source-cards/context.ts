import { createContext } from "react";
import type { SourceCardsSource } from "./types";

export interface CardsContext {
  highlighted: number | null;
  sources: SourceCardsSource[];
  cite: (n: number) => void;
}

export const Ctx = createContext<CardsContext | null>(null);
