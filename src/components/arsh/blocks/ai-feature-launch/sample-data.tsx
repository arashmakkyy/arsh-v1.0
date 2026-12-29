import {
  CircleUserRound,
  FileSearch,
  Link2,
  ListOrdered,
  MessagesSquare,
  ShieldCheck,
  Undo2,
  UserRoundSearch,
  WandSparkles,
} from "lucide-react";
import { AskDemo } from "./ask-demo";
import { RewriteDemo } from "./rewrite-demo";
import { SummarizeDemo } from "./summarize-demo";
import type { LaunchStep } from "./types";

export const DEFAULT_STEPS: LaunchStep[] = [
  {
    id: "rewrite",
    title: "Rewrite anything in place",
    description: "Rewrite selected text in your team's voice.",
    benefits: [
      { icon: WandSparkles, label: "Fixes tone, clarity and grammar" },
      { icon: Link2, label: "Keeps your links and formatting" },
      { icon: Undo2, label: "Undo any change in one keystroke" },
    ],
    demo: (time) => RewriteDemo(time),
  },
  {
    id: "summarize",
    title: "Catch up on any thread",
    description: "See key decisions and open questions.",
    benefits: [
      { icon: MessagesSquare, label: "Turns 42 replies into three lines" },
      { icon: UserRoundSearch, label: "Finds decisions, owners and dates" },
      { icon: ListOrdered, label: "Every point links to its message" },
    ],
    demo: (time) => SummarizeDemo(time),
  },
  {
    id: "ask",
    title: "Ask your whole workspace",
    description: "Search your docs, issues and chats together.",
    benefits: [
      { icon: FileSearch, label: "Answers cite the pages they used" },
      { icon: CircleUserRound, label: "Respects every page permission" },
      { icon: ShieldCheck, label: "Never used to train models" },
    ],
    demo: (time) => AskDemo(time),
  },
];
