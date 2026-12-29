import type { CSSProperties, ReactNode, Ref } from "react";

export interface UndoAction {
  label: string;
  done: string;
  icon?: ReactNode;
}

export interface UndoEntry<T> {
  key: string;
  item: T;
  kind: string;
  index: number;
}

export interface UndoRowContext {
  remove: (kind?: string) => void;
  removed: boolean;
  restoredAt: number;
}

export interface UndoToastHandle {
  remove: (key: string, kind?: string) => void;
  undo: () => void;
  commit: () => void;
}

export interface UndoToastLabels {
  undo: string;
  restoring: string;
  restored: string;
  couldNotUndo: string;
  couldNot: string;
  pressToUndo: string;
}

export const DEFAULT_LABELS: UndoToastLabels = {
  undo: "Undo",
  restoring: "Restoring",
  restored: "restored",
  couldNotUndo: "Couldn't undo, try again",
  couldNot: "Couldn't",
  pressToUndo: "to undo",
};

export const DEFAULT_ACTIONS: Record<string, UndoAction> = {
  archive: { label: "Archive", done: "archived" },
  delete: { label: "Delete", done: "deleted" },
};

export interface UndoToastProps<T> {
  getKey: (item: T) => string;
  renderItem: (item: T, ctx: UndoRowContext) => ReactNode;
  label: string;
  items?: readonly T[];
  defaultItems?: readonly T[];
  onItemsChange?: (items: T[]) => void;
  actions?: Record<string, UndoAction>;
  noun?: readonly [string, string];
  duration?: number;
  onRemove?: (entries: UndoEntry<T>[]) => void;
  onUndo?: (entries: UndoEntry<T>[]) => void | Promise<unknown>;
  onCommit?: (entries: UndoEntry<T>[]) => void | Promise<unknown>;
  undoShortcut?: boolean;
  pauseOnHover?: boolean;
  empty?: ReactNode;
  toastPlacement?: "container" | "viewport";
  labels?: Partial<UndoToastLabels>;
  ref?: Ref<UndoToastHandle>;
  className?: string;
  style?: CSSProperties;
}

export interface UndoToastRowProps {
  title: ReactNode;
  leading?: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  shortcuts?: Record<string, () => void>;
  label?: string;
  unread?: boolean;
  className?: string;
}

export interface UndoToastRowActionProps {
  label: string;
  icon: ReactNode;
  onClick: () => void;
}
