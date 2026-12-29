import * as Popover from "@radix-ui/react-popover";
import { ArrowUp, SmilePlus } from "lucide-react";
import { useRef, useState } from "react";
import { EmojiPicker } from "../../components/arsh/components/emoji-picker";

const MESSAGES = [
  {
    author: "Jordan Reyes",
    text: "Ready to ship at 3?",
    orb: "radial-gradient(circle at 32% 28%, oklch(0.85 0.09 350), oklch(0.62 0.16 330) 55%, oklch(0.45 0.14 300))",
  },
  {
    author: "Chloe Nguyen",
    text: "Yes, the screenshots are in.",
    orb: "radial-gradient(circle at 32% 28%, oklch(0.9 0.07 60), oklch(0.75 0.11 35) 55%, oklch(0.6 0.1 160))",
  },
];

function Orb({ background }: { background: string }) {
  return (
    <span
      aria-hidden
      className="relative size-7 shrink-0 overflow-hidden rounded-full border border-border-subtle"
      style={{ background }}
    >
      <span className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_oklch(1_0_0/0.35),inset_-3px_-4px_6px_oklch(0_0_0/0.18)]" />
      <span className="absolute start-[22%] top-[12%] h-[55%] w-[16%] rounded-full bg-white/50 blur-[1px]" />
    </span>
  );
}

export function EmojiPickerDemo() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("Looks great, ship it");
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const caret = useRef<number | null>(null);

  const insert = (emoji: string) => {
    const field = fieldRef.current;
    const at = caret.current ?? value.length;
    const next = value.slice(0, at) + emoji + value.slice(at);
    caret.current = at + emoji.length;
    setValue(next);
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(caret.current, caret.current);
    });
  };

  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <section
        aria-label="Launch channel"
        className="w-[480px] max-w-full rounded-3xl border border-border-subtle bg-surface"
      >
        <ol className="flex flex-col gap-4 px-[18px] pt-[18px] pb-4">
          {MESSAGES.map((m) => (
            <li key={m.author} className="flex gap-3">
              <Orb background={m.orb} />
              <div className="min-w-0" dir="auto">
                <span className="block text-[13px] leading-[19px] font-medium text-foreground">
                  {m.author}
                </span>
                <p className="text-[13px] leading-[19px] text-secondary">
                  {m.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <form
          className="mx-3 mb-3 flex flex-col gap-2 rounded-[20px] border border-border-subtle bg-surface px-3 pt-3 pb-2"
          onSubmit={(e) => {
            e.preventDefault();
            setValue("");
            caret.current = 0;
          }}
        >
          <label htmlFor="emoji-picker-message" className="sr-only">
            Message
          </label>
          <textarea
            id="emoji-picker-message"
            ref={fieldRef}
            value={value}
            rows={2}
            onChange={(e) => setValue(e.target.value)}
            onSelect={(e) => {
              caret.current = e.currentTarget.selectionStart;
            }}
            className="h-11 resize-none bg-transparent px-1 text-[13px] leading-[22px] text-foreground outline-none"
          />
          <div className="flex items-center gap-2">
            <Popover.Root open={open} onOpenChange={setOpen}>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  aria-label="Add emoji"
                  className="flex size-[38px] items-center justify-center rounded-[14px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:bg-surface-muted data-[state=open]:bg-surface-muted data-[state=open]:text-foreground"
                >
                  <SmilePlus size={18} strokeWidth={1.5} aria-hidden />
                </button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  side="top"
                  align="start"
                  sideOffset={8}
                  collisionPadding={10}
                  className="z-50 overflow-hidden rounded-[20px] border border-border-subtle bg-surface shadow-(--shadow-floating) outline-none"
                  style={{ width: "min(352px, calc(100vw - 20px))" }}
                >
                  <EmojiPicker
                    autoFocus
                    style={{
                      width: "100%",
                      height:
                        "min(408px, var(--radix-popover-content-available-height, 408px))",
                    }}
                    onSelect={(selection, event) => {
                      insert(selection.emoji);
                      if (!event.shiftKey) setOpen(false);
                    }}
                  />
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
            <span className="text-xs text-muted" dir="auto">
              Shift picks several
            </span>
            <button
              type="submit"
              aria-label="Send message"
              className="ms-auto flex size-[38px] items-center justify-center rounded-[14px] bg-accent text-white outline-none transition-opacity hover:opacity-90 focus-visible:opacity-90 dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
            >
              <ArrowUp size={16} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
