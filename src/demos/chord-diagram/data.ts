import type { ChordCategory, ChordGroup } from "../../components/arsh/components/chord-diagram";

export const GROUPS: ChordGroup[] = [
  { id: "design", label: "Design", category: "build" },
  { id: "product", label: "Product", category: "build" },
  { id: "engineering", label: "Engineering", category: "build" },
  { id: "qa", label: "QA", category: "build" },
  { id: "support", label: "Support", category: "go-to-market" },
  { id: "sales", label: "Sales", category: "go-to-market" },
  { id: "data", label: "Data", category: "insight" },
];

export const CATEGORIES: ChordCategory[] = [
  { id: "build", label: "Build" },
  { id: "go-to-market", label: "Go to market" },
  { id: "insight", label: "Insight" },
];

export const MATRICES: Record<string, number[][]> = {
  Q2: [
    [0, 42, 118, 6, 4, 12, 8],
    [56, 0, 164, 18, 22, 30, 26],
    [38, 61, 0, 142, 20, 6, 34],
    [4, 12, 126, 0, 9, 0, 3],
    [8, 47, 88, 24, 0, 31, 12],
    [14, 72, 18, 0, 36, 0, 21],
    [6, 29, 40, 2, 5, 17, 0],
  ],
  Q3: [
    [0, 48, 132, 8, 6, 10, 12],
    [61, 0, 181, 20, 30, 26, 38],
    [44, 70, 0, 168, 36, 8, 52],
    [5, 15, 149, 0, 14, 0, 4],
    [10, 66, 141, 39, 0, 44, 18],
    [12, 64, 20, 0, 52, 0, 26],
    [9, 44, 71, 3, 8, 24, 0],
  ],
};
