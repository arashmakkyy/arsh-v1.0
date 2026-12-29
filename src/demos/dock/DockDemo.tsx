import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import {
  Circle,
  Hand,
  MessageCircleMore,
  MousePointer,
  NotebookPen,
  Square,
  Star,
  Triangle,
} from "lucide-react";
import { Dock, type DockItem } from "../../components/arsh/components/dock";
import { coastScene, lakeScene, orb } from "./scenes";

interface Comment {
  id: string;
  author: string;
  text: string;
  avatar: string;
  flip?: boolean;
  className: string;
}

const COMMENTS: Comment[] = [
  {
    id: "sarah",
    author: "Sarah Mitchell",
    text: "Lead the deck with this one?",
    avatar: orb("#f2a7c3", "#7c5cd6"),
    className: "start-[31%] top-[10%] @max-[640px]:start-auto @max-[640px]:end-[52%]",
  },
  {
    id: "marcus",
    author: "Marcus Reed",
    text: "Warmer grade, please",
    avatar: orb("#f7c489", "#4d7fa8"),
    flip: true,
    className: "end-[12%] top-[13%] @max-[640px]:end-[3%] @max-[640px]:top-[9%]",
  },
];

const NAMES: Record<string, string> = {
  move: "Move", hand: "Hand", rect: "Rectangle", ellipse: "Ellipse",
  triangle: "Triangle", star: "Star", text: "Text", sticky: "Sticky note", comment: "Comment",
};
const KEYS: Record<string, string> = {
  v: "move", h: "hand", r: "rect", o: "ellipse", t: "text", n: "sticky", c: "comment",
};

export function DockDemo() {
  const [tool, setTool] = useState("move");
  const [comments, setComments] = useState(COMMENTS);
  const lake = useMemo(lakeScene, []);
  const coast = useMemo(coastScene, []);

  const items: DockItem[] = [
    { id: "move", label: "Move", icon: <MousePointer size={20} />, shortcut: "V" },
    { id: "hand", label: "Hand", icon: <Hand size={20} />, shortcut: "H" },
    {
      id: "shapes",
      label: "Shapes",
      icon: <Square size={20} />,
      items: [
        { id: "rect", label: "Rectangle", icon: <Square size={20} />, shortcut: "R" },
        { id: "ellipse", label: "Ellipse", icon: <Circle size={20} />, shortcut: "O" },
        { id: "triangle", label: "Triangle", icon: <Triangle size={20} /> },
        { id: "star", label: "Star", icon: <Star size={20} /> },
      ],
    },
    {
      id: "text",
      label: "Text",
      shortcut: "T",
      icon: <span className="font-[Geist] text-[16px] font-medium leading-none tracking-tight">Aa</span>,
    },
    { id: "sticky", label: "Sticky note", icon: <NotebookPen size={20} />, shortcut: "N" },
    {
      id: "comment",
      label: "Comment",
      icon: <MessageCircleMore size={20} />,
      shortcut: "C",
      badge: comments.length,
    },
  ];
  const [order, setOrder] = useState<DockItem[]>(items);
  const liveItems = order.map((i) => (i.id === "comment" ? { ...i, badge: comments.length } : i));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const id = KEYS[e.key.toLowerCase()];
      if (id) setTool(id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div data-accent="blue" className="@container flex h-full min-h-[480px] w-full items-center justify-center bg-background p-2">
      <div className="relative h-[440px] w-[720px] max-w-full overflow-hidden rounded-3xl bg-surface shadow-[inset_0_0_0_0.5px_oklch(0%_0_0/0.16)] [background-image:radial-gradient(circle,var(--border)_1px,transparent_1px)] [background-size:22px_22px] @max-[640px]:h-[460px] @max-[640px]:rounded-none @max-[640px]:shadow-none">
        <p role="status" className="sr-only">
          {NAMES[tool]} is active. Pick a tool from the dock, or press its key.
        </p>
        <figure className="absolute start-[8%] top-[12%] w-[180px] @max-[640px]:start-[6%] @max-[640px]:top-[16%] @max-[640px]:w-[104px]">
          <img src={lake} alt="Lake Louise at sunrise" className="aspect-[4/5] w-full rounded-xl object-cover shadow-[0_10px_28px_-10px_oklch(0%_0_0/0.35)]" />
          <figcaption className="mt-2 text-[12px] text-secondary">Lake Louise, sunrise</figcaption>
        </figure>
        <figure className="absolute end-[12%] top-[16%] w-[230px] @max-[640px]:end-[5%] @max-[640px]:top-[18%] @max-[640px]:w-[132px]">
          <img src={coast} alt="Cliffs above the Pacific at dusk" className="aspect-[3/2] w-full rounded-xl object-cover shadow-[0_10px_28px_-10px_oklch(0%_0_0/0.35)]" />
          <figcaption className="mt-2 text-[12px] text-secondary">Big Sur, dusk</figcaption>
        </figure>
        <AnimatePresence>
          {comments.map((c) => (
            <motion.button
              key={c.id}
              type="button"
              aria-label={`${c.author}: ${c.text}. Resolve`}
              onClick={() => setComments((cs) => cs.filter((x) => x.id !== c.id))}
              exit={{ opacity: 0, scale: 0.85, y: -6 }}
              transition={{ type: "spring", stiffness: 440, damping: 34 }}
              className={`absolute z-[2] flex h-[30px] items-center gap-[7px] rounded-full bg-surface py-[3px] text-[12px] text-foreground shadow-[0_0_0_0.5px_oklch(0%_0_0/0.14),0_4px_12px_-4px_oklch(0%_0_0/0.16)] ${c.flip ? "flex-row-reverse ps-[11px] pe-[3px]" : "ps-[3px] pe-[11px]"} @max-[640px]:p-[3px] ${c.className}`}
            >
              <img src={c.avatar} alt="" className="size-6 rounded-full" />
              <bdi dir="ltr" className="@max-[640px]:hidden">{c.text}</bdi>
            </motion.button>
          ))}
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-[18px] z-[3] flex justify-center">
          <Dock
            items={liveItems}
            value={tool}
            onValueChange={setTool}
            onItemsChange={(next) => setOrder(next)}
            label="Board tools"
          />
        </div>
      </div>
    </div>
  );
}
