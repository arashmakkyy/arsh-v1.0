import { useEffect, useMemo, useState } from "react";
import { DEMO_REGISTRY, type DemoKind } from "./demos/registry";

const ACCENTS = ["neutral", "violet", "blue", "green", "amber", "orange", "coral", "rose"] as const;
type Accent = (typeof ACCENTS)[number];
type Viewport = "full" | "desktop" | "tablet" | "mobile";

const VIEWPORT_WIDTHS: Record<Viewport, string> = {
  full: "w-full",
  desktop: "w-[1440px] max-w-full",
  tablet: "w-[820px] max-w-full",
  mobile: "w-[390px] max-w-full",
};

const KIND_LABELS: Record<DemoKind, string> = {
  component: "Components",
  block: "Blocks",
  screen: "Screens",
};

export default function App() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const cleanMode = params.get("clean") === "1";

  const [selectedId, setSelectedId] = useState<string>(
    () => params.get("item") ?? DEMO_REGISTRY[0]?.id ?? "",
  );
  const [dark, setDark] = useState<boolean>(() => params.get("theme") === "dark");
  const [rtl, setRtl] = useState<boolean>(() => params.get("dir") === "rtl");
  const [accent, setAccent] = useState<Accent>(() => {
    const raw = params.get("accent") as Accent | null;
    return raw && ACCENTS.includes(raw) ? raw : "neutral";
  });
  const [viewport, setViewport] = useState<Viewport>("full");

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.dataset.theme = dark ? "dark" : "light";
    root.dir = rtl ? "rtl" : "ltr";
    root.dataset.accent = accent;
  }, [dark, rtl, accent]);

  const active = DEMO_REGISTRY.find((d) => d.id === selectedId) ?? DEMO_REGISTRY[0];
  const ActiveDemo = active?.Component;

  const grouped = useMemo(() => {
    const map: Record<DemoKind, typeof DEMO_REGISTRY> = {
      component: [],
      block: [],
      screen: [],
    };
    for (const entry of DEMO_REGISTRY) {
      map[entry.kind].push(entry);
    }
    return map;
  }, []);

  return (
    <div className="flex h-dvh w-screen flex-col overflow-hidden bg-background font-sans text-foreground antialiased">
      {!cleanMode ? (
        <header className="flex flex-none flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold tracking-tight text-foreground">
              arsh
            </span>
            <select
              aria-label="Select registry item"
              value={active?.id ?? ""}
              onChange={(e) => setSelectedId(e.target.value)}
              className="rounded-control border border-border bg-background px-2.5 py-1 text-xs text-foreground"
            >
              {(["component", "block", "screen"] as const).map((kind) =>
                grouped[kind].length > 0 ? (
                  <optgroup key={kind} label={KIND_LABELS[kind]}>
                    {grouped[kind].map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} ({item.tier})
                      </option>
                    ))}
                  </optgroup>
                ) : null,
              )}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDark((v) => !v)}
              className="cursor-pointer rounded-control border border-border bg-background px-2.5 py-1 font-medium hover:bg-surface-muted"
            >
              {dark ? "Dark" : "Light"}
            </button>
            <button
              type="button"
              onClick={() => setRtl((v) => !v)}
              className="cursor-pointer rounded-control border border-border bg-background px-2.5 py-1 font-medium hover:bg-surface-muted"
            >
              {rtl ? "RTL" : "LTR"}
            </button>
            <select
              aria-label="Accent preset"
              value={accent}
              onChange={(e) => setAccent(e.target.value as Accent)}
              className="rounded-control border border-border bg-background px-2 py-1 text-xs text-foreground"
            >
              {ACCENTS.map((a) => (
                <option key={a} value={a}>
                  accent: {a}
                </option>
              ))}
            </select>
            <select
              aria-label="Viewport preset"
              value={viewport}
              onChange={(e) => setViewport(e.target.value as Viewport)}
              className="rounded-control border border-border bg-background px-2 py-1 text-xs text-foreground"
            >
              <option value="full">Full</option>
              <option value="desktop">1440px</option>
              <option value="tablet">820px</option>
              <option value="mobile">390px</option>
            </select>
          </div>
        </header>
      ) : null}

      <main className="flex min-h-0 flex-1 justify-center overflow-auto bg-background">
        <div
          className={[
            "h-full min-h-0 transition-[width] duration-150",
            VIEWPORT_WIDTHS[viewport],
            viewport !== "full" ? "my-4 h-[calc(100%-2rem)] overflow-hidden rounded-surface border border-border shadow-resting" : "",
          ].join(" ")}
        >
          {ActiveDemo ? (
            <ActiveDemo />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-secondary">
              No demo items registered yet.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
