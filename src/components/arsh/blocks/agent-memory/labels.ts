import type { AgentMemoryLabels } from "./types";

export const DEFAULT_LABELS: AgentMemoryLabels = {
  title: "Memory",
  savedBy: "Saved by {assistant}",
  full: "full",
  all: "All",
  savedMemories: "Use saved memories",
  savedMemoriesOn: "Save details for future chats",
  savedMemoriesOff: "Paused. Nothing new is saved or used",
  chatHistory: "Use chat history",
  chatHistoryOn: "Find details in past chats",
  chatHistoryOff: "Paused. Past chats are not searched",
  pausedNote: "{assistant} won't use or add to these while saved memories are off.",
  searchMemories: "Search memories",
  closeSearch: "Close search",
  memoryUpdated: "Memory updated",
  fileItIn: "File it in {group}",
  savedTo: "Saved to {group}",
  fromChat: "From a chat",
  addedByYou: "Added by you",
  edit: "Edit",
  forget: "Forget",
  editMemory: "Edit memory: {text}",
  forgetMemory: "Forget memory: {text}",
  editHint: "Enter to save, Esc to cancel",
  cancel: "Cancel",
  save: "Save",
  forgot: "Forgot \u201C{text}\u201D",
  undo: "Undo",
  addMemory: "Add memory",
  addedTo: "Added to {group}",
  sorting: "Sorting\u2026",
  memoryFull: "Memory is full. Forget something first.",
  noMatches: "No memories match \u201C{query}\u201D",
};

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}
