import { useState } from "react";
import {
  PixelMascot,
  usePixelMascotLoop,
  type PixelMascotStatus,
} from "../../components/arsh/components/pixel-mascot";

const STATES: { status: PixelMascotStatus; label: string; caption: string }[] = [
  { status: "idle", label: "Idle", caption: "Ready when you are" },
  { status: "thinking", label: "Thinking", caption: "Thinking it through" },
  { status: "writing", label: "Writing", caption: "Writing the reply" },
  { status: "done", label: "Done", caption: "Reply ready" },
  { status: "error", label: "Error", caption: "Try again" },
];

export function PixelMascotDemo() {
  const [selected, setSelected] = useState<PixelMascotStatus | "auto">("auto");
  const loop = usePixelMascotLoop(selected === "auto");
  const shown = selected === "auto" ? loop : selected;
  const caption = STATES.find((s) => s.status === shown)?.caption ?? "";

  const button = (active: boolean) =>
    `h-11 shrink-0 sm:h-[30px] rounded-[10px] border px-3 text-[13px] font-medium leading-none transition-colors ${
      active
        ? "border-border-subtle bg-surface text-accent shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
        : "border-transparent text-muted hover:text-foreground"
    }`;

  return (
    <div data-accent="blue" className="flex min-h-full w-full items-center justify-center">
      <div className="flex w-full max-w-[744px] flex-col items-center px-4 py-6">
        <PixelMascot status={shown} size={6} name="Atlas" announce={false} />
        <span className="mt-3 h-5 text-[13px] leading-5 text-secondary">
          <bdi dir="ltr">{caption}</bdi>
        </span>
        <div
          role="radiogroup"
          aria-label="Mascot state"
          className="mt-[25px] grid w-full max-w-[342px] grid-cols-3 gap-0.5 rounded-[14px] bg-surface-muted p-[3px] sm:flex sm:w-auto sm:max-w-full sm:flex-wrap sm:items-center sm:justify-center"
        >
          <button
            type="button"
            role="radio"
            aria-checked={selected === "auto"}
            onClick={() => setSelected("auto")}
            className={button(selected === "auto")}
          >
            Auto
          </button>
          {STATES.map((s) => (
            <button
              key={s.status}
              type="button"
              role="radio"
              aria-checked={selected === s.status}
              onClick={() => setSelected(s.status)}
              className={button(selected === s.status)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
