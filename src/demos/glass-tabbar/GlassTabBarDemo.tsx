import { Bookmark, DraftingCompass, Search, UserRound } from "lucide-react";
import { useRef, useState } from "react";
import { GlassTabBar } from "../../components/arsh/components/glass-tabbar";

/** Plain house outline, matching the reference sample icon. */
function HouseOutline() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 10.8a1.8 1.8 0 0 1 .6-1.4l7-6a1.8 1.8 0 0 1 2.3 0l7 6a1.8 1.8 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2Z" />
    </svg>
  );
}

/** Placeholder feed rows: full width or 62%, tall or short. */
const ROWS: { tall: boolean; narrow: boolean }[] = [
  { tall: true, narrow: false },
  { tall: false, narrow: true },
  { tall: false, narrow: false },
  { tall: false, narrow: false },
  { tall: true, narrow: true },
  { tall: false, narrow: false },
  { tall: false, narrow: false },
  { tall: false, narrow: true },
  { tall: true, narrow: false },
  { tall: false, narrow: false },
  { tall: false, narrow: true },
  { tall: false, narrow: false },
  { tall: true, narrow: false },
  { tall: false, narrow: true },
];

export function GlassTabBarDemo() {
  const [tab, setTab] = useState("home");
  const scrollerRef = useRef<HTMLDivElement>(null);
  return (
    <div className="flex min-h-full w-full items-center justify-center px-6 py-8 font-sans text-foreground">
      <a href="#glass-tabbar-stage" className="sr-only focus:not-sr-only">
        Skip to feed
      </a>
      <div
        id="glass-tabbar-stage"
        className="relative h-[340px] w-[min(420px,100%)] max-[480px]:h-[320px]"
      >
        <div ref={scrollerRef} className="h-full overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div aria-hidden="true" className="flex flex-col gap-3.5 px-4 pt-[18px] pb-[120px]">
            {ROWS.map((row, index) => (
              <span
                key={index}
                className={[
                  "block shrink-0 rounded-2xl bg-surface-muted",
                  row.tall ? "h-[132px]" : "h-16",
                  row.narrow ? "w-[62%]" : "w-full",
                ].join(" ")}
              />
            ))}
          </div>
        </div>
        <GlassTabBar
          className="absolute inset-x-[2px] bottom-[22px]"
          label="Main"
          value={tab}
          onValueChange={setTab}
          scrollRef={scrollerRef}
          items={[
            { value: "home", label: "Home", icon: <HouseOutline /> },
            { value: "find", label: "Find", icon: <DraftingCompass /> },
            { value: "saved", label: "Saved", icon: <Bookmark />, badge: 3 },
            { value: "profile", label: "Profile", icon: <UserRound /> },
          ]}
          action={{ value: "search", label: "Search", icon: <Search /> }}
        />
      </div>
    </div>
  );
}
