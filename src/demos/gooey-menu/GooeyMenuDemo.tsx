import { useState } from "react";
import { Camera, FileText, Mic, SquareCheckBig } from "lucide-react";
import { GooeyMenu } from "../../components/arsh/components/gooey-menu";

const ROWS = [
  { icon: SquareCheckBig, title: "Review launch", meta: "9:40" },
  { icon: FileText, title: "Standup notes", meta: "9:05" },
];

export function GooeyMenuDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background px-6 py-10 text-foreground"
    >
      <a
        href="#gooey-menu-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to demo
      </a>
      <div
        id="gooey-menu-demo"
        className="relative h-[396px] w-[440px] max-w-full rounded-3xl border border-border bg-surface p-6 max-sm:border-transparent max-sm:bg-background"
      >
        <h3 className="font-display text-sm leading-[15.4px] font-medium">
          <bdi>Today</bdi>
        </h3>
        <ul
          className="mt-3 transition-opacity duration-300"
          style={{ opacity: open ? 0.16 : 1 }}
        >
          {ROWS.map((row) => (
            <li
              key={row.title}
              className="grid h-12 grid-cols-[20px_1fr_auto] items-center gap-3 border-b border-border-subtle"
            >
              <row.icon aria-hidden="true" className="size-5 text-muted" />
              <span className="text-[13px]">
                <bdi>{row.title}</bdi>
              </span>
              <span className="text-xs text-muted">
                <bdi>{row.meta}</bdi>
              </span>
            </li>
          ))}
        </ul>
        <GooeyMenu
          className="absolute end-6 bottom-[30px]"
          open={open}
          onOpenChange={setOpen}
          items={[
            { label: "Note", icon: <FileText /> },
            { label: "Task", icon: <SquareCheckBig /> },
            { label: "Photo", icon: <Camera /> },
            { label: "Voice memo", icon: <Mic /> },
          ]}
        />
      </div>
    </div>
  );
}
