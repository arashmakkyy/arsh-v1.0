export type MemoryGroupId = "about" | "preferences" | "projects" | "people";

export interface MemorySource {
  kind: "chat" | "manual";
  /** ISO date string (year-month-day). */
  date: string;
  href?: string;
}

export interface MemoryItem {
  id: string;
  /** One plain sentence without a closing period. */
  text: string;
  group: MemoryGroupId;
  source: MemorySource;
  person?: { name: string; src?: string };
}

export interface CapturedMemory {
  note: string;
  memory: MemoryItem;
}

export type MemoryChange =
  | { type: "capture" | "add"; memory: MemoryItem }
  | { type: "edit"; memory: MemoryItem; previous: MemoryItem }
  | { type: "forget"; memory: MemoryItem };

export interface MemoryGroup {
  id: MemoryGroupId;
  label: string;
  empty: string;
}

export interface AgentMemoryLabels {
  title: string;
  savedBy: string;
  full: string;
  all: string;
  savedMemories: string;
  savedMemoriesOn: string;
  savedMemoriesOff: string;
  chatHistory: string;
  chatHistoryOn: string;
  chatHistoryOff: string;
  pausedNote: string;
  searchMemories: string;
  closeSearch: string;
  memoryUpdated: string;
  fileItIn: string;
  savedTo: string;
  fromChat: string;
  addedByYou: string;
  edit: string;
  forget: string;
  editMemory: string;
  forgetMemory: string;
  editHint: string;
  cancel: string;
  save: string;
  forgot: string;
  undo: string;
  addMemory: string;
  addedTo: string;
  sorting: string;
  memoryFull: string;
  noMatches: string;
}

export interface AgentMemoryProps {
  memories?: MemoryItem[];
  captured?: CapturedMemory[] | null;
  onChange?: (memories: MemoryItem[], change: MemoryChange) => void | Promise<void>;
  onToggle?: (setting: "savedMemories" | "chatHistory", on: boolean) => void;
  settings?: { savedMemories?: boolean; chatHistory?: boolean };
  classify?: (text: string) => MemoryGroupId | Promise<MemoryGroupId>;
  groups?: MemoryGroup[];
  capacity?: number;
  assistantName?: string;
  undoSeconds?: number;
  labels?: Partial<AgentMemoryLabels>;
  className?: string;
}
