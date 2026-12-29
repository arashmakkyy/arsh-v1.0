import { Angry, Frown, Laugh, Meh, Smile } from "lucide-react";
import type { FeedbackMood } from "./types";

const face = "size-5";
const stroke = 1.5;

export const defaultFeedbackMoods: FeedbackMood[] = [
  {
    value: "frustrated",
    label: "Frustrated",
    icon: <Angry className={face} strokeWidth={stroke} aria-hidden="true" />,
    prompt: "What went wrong? Steps help us fix it",
  },
  {
    value: "not-great",
    label: "Not great",
    icon: <Frown className={face} strokeWidth={stroke} aria-hidden="true" />,
    prompt: "What got in your way?",
  },
  {
    value: "okay",
    label: "Okay",
    icon: <Meh className={face} strokeWidth={stroke} aria-hidden="true" />,
    prompt: "What would make it better?",
  },
  {
    value: "good",
    label: "Good",
    icon: <Smile className={face} strokeWidth={stroke} aria-hidden="true" />,
    prompt: "What worked well for you?",
  },
  {
    value: "love-it",
    label: "Love it",
    icon: <Laugh className={face} strokeWidth={stroke} aria-hidden="true" />,
    prompt: "What did you love? Say it all",
  },
];
