export type KeyKind = "char" | "modifier" | "action";

export interface KeyDef {
  /** Stable id, also used to match physical `KeyboardEvent.code` values. */
  id: string;
  /** Legend printed on the cap. */
  label: string;
  /** Accessible name. */
  aria: string;
  /** Width in key units. */
  w: number;
  kind: KeyKind;
  /** Character inserted when the cap is pressed, if any. */
  char?: string;
  /** Physical codes that light this cap. */
  codes: string[];
}

const ch = (c: string, code: string, w = 1): KeyDef => ({
  id: code,
  label: c,
  aria: c,
  w,
  kind: "char",
  char: c,
  codes: [code],
});

const mod = (
  id: string,
  label: string,
  aria: string,
  w: number,
  codes: string[],
  char?: string,
): KeyDef => ({ id, label, aria, w, kind: char ? "action" : "modifier", char, codes });

const digitRow: KeyDef[] = [
  ch("`", "Backquote"),
  ...["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((d) =>
    ch(d, `Digit${d}`),
  ),
  ch("-", "Minus"),
  ch("=", "Equal"),
  mod("backspace", "⌫", "Delete", 2, ["Backspace"]),
];

const topRow: KeyDef[] = [
  mod("tab", "tab", "Tab", 1.5, ["Tab"], "\t"),
  ..."qwertyuiop".split("").map((c) => ch(c, `Key${c.toUpperCase()}`)),
  ch("[", "BracketLeft"),
  ch("]", "BracketRight"),
  ch("\\", "Backslash", 1.5),
];

const homeRow: KeyDef[] = [
  mod("caps", "caps", "Caps lock", 1.75, ["CapsLock"]),
  ..."asdfghjkl".split("").map((c) => ch(c, `Key${c.toUpperCase()}`)),
  ch(";", "Semicolon"),
  ch("'", "Quote"),
  mod("enter", "↵", "Return", 2.25, ["Enter", "NumpadEnter"], "\n"),
];

const bottomRow: KeyDef[] = [
  mod("shift-left", "⇧", "Shift", 2.25, ["ShiftLeft"]),
  ..."zxcvbnm".split("").map((c) => ch(c, `Key${c.toUpperCase()}`)),
  ch(",", "Comma"),
  ch(".", "Period"),
  ch("/", "Slash"),
  mod("shift-right", "⇧", "Shift", 2.75, ["ShiftRight"]),
];

const spaceRow: KeyDef[] = [
  mod("ctrl-left", "ctrl", "Control", 1.25, ["ControlLeft"]),
  mod("opt-left", "opt", "Option", 1.25, ["AltLeft"]),
  mod("cmd-left", "cmd", "Command", 1.5, ["MetaLeft"]),
  mod("space", "", "Space", 7, ["Space"], " "),
  mod("cmd-right", "cmd", "Command", 1.5, ["MetaRight"]),
  mod("opt-right", "opt", "Option", 1.25, ["AltRight"]),
  mod("ctrl-right", "ctrl", "Control", 1.25, ["ControlRight"]),
];

export const COMPACT_ROWS: KeyDef[][] = [
  digitRow,
  topRow,
  homeRow,
  bottomRow,
  spaceRow,
];

export const LETTERS_ROWS: KeyDef[][] = [
  "qwertyuiop".split("").map((c) => ch(c, `Key${c.toUpperCase()}`)),
  "asdfghjkl".split("").map((c) => ch(c, `Key${c.toUpperCase()}`)),
  [
    mod("shift-left", "⇧", "Shift", 1.5, ["ShiftLeft", "ShiftRight"]),
    ..."zxcvbnm".split("").map((c) => ch(c, `Key${c.toUpperCase()}`)),
    mod("backspace", "⌫", "Delete", 1.5, ["Backspace"]),
  ],
  [mod("space", "", "Space", 6, ["Space"], " ")],
];

const CUSTOM: Record<string, KeyDef> = {
  space: mod("space", "", "Space", 6, ["Space"], " "),
  backspace: mod("backspace", "⌫", "Delete", 1.5, ["Backspace"]),
  enter: mod("enter", "↵", "Return", 2.25, ["Enter", "NumpadEnter"], "\n"),
  shift: mod("shift-left", "⇧", "Shift", 1.5, ["ShiftLeft", "ShiftRight"]),
  tab: mod("tab", "tab", "Tab", 1.5, ["Tab"], "\t"),
  caps: mod("caps", "caps", "Caps lock", 1.75, ["CapsLock"]),
};

export function customRows(rows: string[][]): KeyDef[][] {
  return rows.map((row) =>
    row.map((name) => {
      const known = CUSTOM[name.toLowerCase()];
      if (known) return known;
      const c = name.slice(0, 1);
      const code = /^[a-z]$/i.test(c)
        ? `Key${c.toUpperCase()}`
        : /^[0-9]$/.test(c)
          ? `Digit${c}`
          : `Char${c}`;
      return ch(c, code);
    }),
  );
}

/** Total width of the widest row, in key units. */
export function rowUnits(rows: KeyDef[][]): number {
  return Math.max(...rows.map((row) => row.reduce((sum, k) => sum + k.w, 0)));
}
