import { createElement } from "react";
import { BookOpen, Globe, ListChecks, NotebookPen, Scale } from "lucide-react";
import { GeminiMark } from "./marks";
import type { SimulationScenario } from "./simulation-shared";

export const RESEARCH_SCENARIO: SimulationScenario = {
  id: "research",
  name: "Research agent",
  agent: { name: "Gemini 4 Argon", mark: createElement(GeminiMark) },
  steps: [
    {
      id: "plan",
      icon: ListChecks,
      active: "Planning 4 research questions",
      done: "Planned 4 questions",
      ms: 1400,
    },
    {
      id: "search",
      icon: Globe,
      active: "Searching the web",
      done: "Found 18 results",
      ms: 1900,
    },
    {
      id: "read",
      icon: BookOpen,
      active: "Reading sources",
      done: "Read 9 sources",
      ms: 3200,
      count: 9,
      failOnce: {
        at: 0.56,
        summary: "Fetch failed · 2 sources timed out",
        step: "2 sources timed out",
      },
    },
    {
      id: "compare",
      icon: Scale,
      active: "Comparing pricing across 5 vendors",
      done: "Compared 5 vendors",
      ms: 2200,
    },
    {
      id: "write",
      icon: NotebookPen,
      active: "Writing the brief",
      done: "Wrote a 640 word brief",
      ms: 2300,
    },
  ],
  detail: "9 sources cited",
};
