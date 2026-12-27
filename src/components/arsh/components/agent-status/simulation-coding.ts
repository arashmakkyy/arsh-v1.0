import { createElement } from "react";
import { FilePen, FileSearch, Files, FlaskConical, Search, SquareTerminal } from "lucide-react";
import { ClaudeMark } from "./marks";
import type { SimulationScenario } from "./simulation-shared";

export const CODING_SCENARIO: SimulationScenario = {
  id: "coding",
  name: "Coding agent",
  agent: { name: "Claude Sonnet 5.5", mark: createElement(ClaudeMark) },
  steps: [
    {
      id: "read",
      icon: FileSearch,
      active: "Reading 12 files",
      done: "Read 12 files",
      ms: 1900,
    },
    {
      id: "search",
      icon: Search,
      active: "Searching for prorateInvoice",
      done: "Found 4 call sites",
      ms: 1500,
    },
    {
      id: "edit",
      icon: FilePen,
      active: "Editing src/billing/invoice.ts",
      done: "Edited src/billing/invoice.ts",
      ms: 2500,
    },
    {
      id: "tests-edit",
      icon: Files,
      active: "Updating 5 test files",
      done: "Updated 5 test files",
      ms: 1900,
    },
    {
      id: "tests",
      icon: FlaskConical,
      active: "Running tests",
      done: "Passed 12 of 12 tests",
      ms: 3300,
      count: 12,
    },
    {
      id: "push",
      icon: SquareTerminal,
      active: "Pushing fix/proration-rounding",
      done: "Pushed fix/proration-rounding",
      ms: 1400,
      approval: {
        request: "Needs your approval to run git push",
        waiting: "Waiting for approval to run git push",
        denied: "Skipped git push",
      },
    },
  ],
  detail: "6 files changed",
  deniedDetail: "6 files changed, not pushed",
};
