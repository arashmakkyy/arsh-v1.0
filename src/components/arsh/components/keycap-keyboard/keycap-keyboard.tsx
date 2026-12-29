import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  COMPACT_ROWS,
  LETTERS_ROWS,
  customRows,
  rowUnits,
  type KeyDef,
} from "./layout";

export interface KeycapKeyboardProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  layout?: "compact" | "letters";
  rows?: string[][];
  maxLength?: number;
  listen?: "focus" | "window";
  placeholder?: string;
  showOutput?: boolean;
  label?: string;
  className?: string;
}

import { Cap, KEYCAP_VARS } from "./cap";
import { TypedOutput } from "./output";

export function KeycapKeyboard({
  value,
  defaultValue = "",
  onValueChange,
  layout = "compact",
  rows,
  maxLength = 280,
  listen = "focus",
  placeholder = "Start typing",
  showOutput = true,
  label = "Keyboard",
  className,
}: KeycapKeyboardProps) {
  const boardRows = useMemo(
    () => (rows ? customRows(rows) : layout === "letters" ? LETTERS_ROWS : COMPACT_ROWS),
    [rows, layout],
  );
  const units = rowUnits(boardRows);
  const [inner, setInner] = useState(defaultValue);
  const text = value ?? inner;
  const textRef = useRef(text);
  textRef.current = text;
  const [shift, setShift] = useState(false);
  const [caps, setCaps] = useState(false);
  const [idle, setIdle] = useState(true);
  const capsRef = useRef(new Map<string, HTMLButtonElement>());
  const idleTimer = useRef<number | undefined>(undefined);

  const commit = useCallback(
    (next: string) => {
      const trimmed = next.slice(-maxLength);
      if (value === undefined) setInner(trimmed);
      onValueChange?.(trimmed);
      setIdle(false);
      window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => setIdle(true), 600);
    },
    [maxLength, onValueChange, value],
  );

  const setPressed = useCallback((id: string, down: boolean) => {
    const el = capsRef.current.get(id);
    if (el) el.dataset.pressed = String(down);
  }, []);

  const activate = useCallback(
    (def: KeyDef, physicalChar?: string) => {
      if (def.id === "backspace") commit(textRef.current.slice(0, -1));
      else if (def.id === "caps") setCaps((c) => !c);
      else if (def.id.startsWith("shift")) setShift((s) => !s);
      else if (physicalChar !== undefined) {
        commit(textRef.current + physicalChar);
        setShift(false);
      } else if (def.char !== undefined) {
        let c = def.char;
        if ((shift || caps) && /^[a-z]$/.test(c)) c = c.toUpperCase();
        commit(textRef.current + c);
        if (def.kind === "char") setShift(false);
      }
    },
    [caps, commit, shift],
  );

  const byCode = useMemo(() => {
    const map = new Map<string, KeyDef>();
    for (const row of boardRows)
      for (const def of row) for (const code of def.codes) map.set(code, def);
    return map;
  }, [boardRows]);

  const handleKey = useCallback(
    (e: KeyboardEvent, fromButton: boolean) => {
      if (listen === "window") {
        const t = e.target as HTMLElement | null;
        if (
          t &&
          (t.tagName === "INPUT" ||
            t.tagName === "TEXTAREA" ||
            t.tagName === "SELECT" ||
            t.isContentEditable)
        )
          return;
      }
      const def = byCode.get(e.code);
      if (e.metaKey || e.ctrlKey || e.altKey) {
        if (def && def.kind === "modifier") setPressed(def.id, true);
        return;
      }
      if (fromButton && (e.key === "Enter" || e.key === " ")) return;
      if (e.key === "Tab") {
        if (def) setPressed(def.id, true);
        return;
      }
      if (!def && e.key.length !== 1) return;
      e.preventDefault();
      if (def) setPressed(def.id, true);
      if (e.key === "Backspace") commit(textRef.current.slice(0, -1));
      else if (e.key === "Enter") commit(textRef.current + "\n");
      else if (e.key === "CapsLock") setCaps((c) => !c);
      else if (e.key.length === 1) {
        commit(textRef.current + e.key);
        setShift(false);
      }
    },
    [byCode, commit, listen, setPressed],
  );

  useEffect(() => {
    if (listen !== "window") return;
    const down = (e: KeyboardEvent) =>
      handleKey(e, (e.target as HTMLElement)?.tagName === "BUTTON");
    const up = (e: KeyboardEvent) => {
      const def = byCode.get(e.code);
      if (def) setPressed(def.id, false);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [byCode, handleKey, listen, setPressed]);

  const onRootKeyDown = (e: ReactKeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === "BUTTON" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      const id = [...capsRef.current.entries()].find(
        ([, el]) => el === target,
      )?.[0];
      const def = boardRows.flat().find((d) => d.id === id);
      if (def) {
        setPressed(def.id, true);
        activate(def);
        window.setTimeout(() => setPressed(def.id, false), 160);
      }
      return;
    }
    if (listen === "focus") handleKey(e.nativeEvent, target.tagName === "BUTTON");
  };

  const onRootKeyUp = (e: ReactKeyboardEvent) => {
    const def = byCode.get(e.code);
    if (def) setPressed(def.id, false);
  };

  const register = useCallback((id: string, el: HTMLButtonElement | null) => {
    if (el) capsRef.current.set(id, el);
    else capsRef.current.delete(id);
  }, []);

  const onPress = useCallback(
    (def: KeyDef) => {
      setPressed(def.id, true);
      activate(def);
    },
    [activate, setPressed],
  );
  const onRelease = useCallback(
    (def: KeyDef) => setPressed(def.id, false),
    [setPressed],
  );

  return (
    <div
      className={`@container w-full font-sans text-foreground ${className ?? ""}`}
      style={
        {
          ...KEYCAP_VARS,
          "--u": `min(54px, calc(100cqw / ${units + 0.14 * (units - 1) + 0.76}))`,
        } as CSSProperties
      }
      onKeyDown={onRootKeyDown}
      onKeyUp={onRootKeyUp}
    >
      <div className="grid gap-5">
        {showOutput ? (
          <TypedOutput text={text} placeholder={placeholder} idle={idle} />
        ) : null}
        <div
          role="group"
          aria-label={label}
          className="mx-auto grid w-fit gap-[calc(var(--u)*0.14)] border p-[min(16px,2.2cqw)]"
          style={{
            background: "var(--kk-board)",
            borderColor: "var(--kk-board-border)",
            borderRadius: "calc(min(16px, 2.2cqw) + max(8px, var(--u) * 0.2))",
          }}
        >
          {boardRows.map((row, i) => (
            <div
              key={i}
              className="flex justify-center gap-[calc(var(--u)*0.14)]"
            >
              {row.map((def) => (
                <Cap
                  key={def.id}
                  def={def}
                  accent={
                    def.id === "enter" ||
                    (layout === "letters" && !rows && def.id === "space")
                  }
                  upper={shift || caps}
                  register={register}
                  onPress={onPress}
                  onRelease={onRelease}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
