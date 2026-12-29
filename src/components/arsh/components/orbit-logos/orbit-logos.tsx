import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ConnectState, OrbitLogo, OrbitLogosProps } from "./types";
import { CategoryRow } from "./parts";
import { DetailCard, IdlePanel } from "./card";
import { OrbitStage } from "./stage";
import { useOrbit } from "./use-orbit";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

function idOf(logo: OrbitLogo): string {
  return logo.id ?? logo.name;
}

export function OrbitLogos(props: OrbitLogosProps) {
  const { logos, center, onSelect, onConnect, defaultSelected = null } = props;
  const { selected: selectedProp, speed = 1, paused = false } = props;
  const { allLabel = "All", label = "Integrations", className, style } = props;
  const reduced = useReducedMotion() ?? false;
  const layoutId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [inside, setInside] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [announcement, setAnnouncement] = useState("");
  const [connectState, setConnectState] = useState<ConnectState>("idle");
  const [connectedIds, setConnectedIds] = useState<ReadonlySet<string>>(
    () => new Set(logos.filter((l) => l.connected).map(idOf)),
  );
  const [internalSelected, setInternalSelected] = useState<string | null>(defaultSelected);
  const [wide, setWide] = useState(true);
  const [rtl, setRtl] = useState(false);
  const timers = useRef<number[]>([]);
  const selectedId = selectedProp !== undefined ? selectedProp : internalSelected;
  const selectedIndex = selectedId ? logos.findIndex((l) => idOf(l) === selectedId) : -1;
  const selectedLogo = selectedIndex >= 0 ? logos[selectedIndex] : undefined;

  const categories = useMemo(
    () => [...new Set(logos.map((l) => l.category).filter((c): c is string => Boolean(c)))],
    [logos],
  );

  const visibleIndexes = useMemo(
    () => logos.map((_, i) => i).filter((i) => !category || logos[i]?.category === category),
    [logos, category],
  );

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      setWide(root.clientWidth >= 760);
      setRtl(getComputedStyle(root).direction === "rtl");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    const dirObserver = new MutationObserver(measure);
    dirObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => {
      observer.disconnect();
      dirObserver.disconnect();
    };
  }, []);

  const { stageRef, chipRefs, lineRef } = useOrbit({
    count: logos.length,
    selected: selectedIndex,
    category: selectedIndex >= 0 ? null : category,
    categories: logos.map((l) => l.category),
    resting: inside || paused || category !== null || selectedIndex >= 0,
    speed,
    reduced,
    focusAngle: wide ? 0 : Math.PI / 2,
    rtl,
  });
  const select = (index: number, announce = true) => {
    const logo = logos[index];
    if (!logo) return;
    setDirection(index >= selectedIndex ? 1 : -1);
    setConnectState("idle");
    if (selectedProp === undefined) setInternalSelected(idOf(logo));
    setFocusIndex(index);
    if (announce) setAnnouncement(`${logo.name} open${logo.description ? `, ${logo.description}` : ""}`);
    onSelect?.(logo, index);
  };
  const close = (refocus = false) => {
    if (selectedProp === undefined) setInternalSelected(null);
    setConnectState("idle");
    setAnnouncement(`${label} closed`);
    onSelect?.(null, -1);
    if (refocus && selectedIndex >= 0) chipRefs.current[selectedIndex]?.focus();
  };
  const pick = (index: number) => {
    if (index === selectedIndex) close();
    else select(index);
  };
  const step = (delta: number) => {
    if (!visibleIndexes.length) return;
    const at = visibleIndexes.indexOf(selectedIndex >= 0 ? selectedIndex : focusIndex);
    const next = visibleIndexes[(at + delta + visibleIndexes.length) % visibleIndexes.length] ?? 0;
    setDirection(delta);
    select(next);
    chipRefs.current[next]?.focus({ preventScroll: true });
  };
  const onChipKey = (event: React.KeyboardEvent, index: number) => {
    const rtlKey = rtl ? -1 : 1;
    const move = (delta: number) => {
      event.preventDefault();
      const at = visibleIndexes.indexOf(index);
      const next = visibleIndexes[(at + delta + visibleIndexes.length) % visibleIndexes.length] ?? index;
      setFocusIndex(next);
      chipRefs.current[next]?.focus();
      if (selectedIndex >= 0) select(next);
    };
    if (event.key === "ArrowRight") move(rtlKey);
    else if (event.key === "ArrowLeft") move(-rtlKey);
    else if (event.key === "ArrowDown") move(1);
    else if (event.key === "ArrowUp") move(-1);
    else if (event.key === "Home") {
      event.preventDefault();
      const next = visibleIndexes[0] ?? index;
      setFocusIndex(next);
      chipRefs.current[next]?.focus();
      if (selectedIndex >= 0) select(next);
    } else if (event.key === "End") {
      event.preventDefault();
      const next = visibleIndexes[visibleIndexes.length - 1] ?? index;
      setFocusIndex(next);
      chipRefs.current[next]?.focus();
      if (selectedIndex >= 0) select(next);
    } else if (event.key === "Escape" && selectedIndex >= 0) {
      event.preventDefault();
      close(true);
    }
  };
  const chooseCategory = (next: string | null) => {
    setCategory(next);
    setAnnouncement(next ? `${next} integrations` : `${label}, all integrations`);
    const first = logos.findIndex((l) => !next || l.category === next);
    if (first >= 0) setFocusIndex(first);
  };
  const connect = () => {
    if (!selectedLogo || connectState === "connecting") return;
    const logo = selectedLogo;
    const index = selectedIndex;
    const done = () => {
      setConnectedIds((prev) => new Set(prev).add(idOf(logo)));
      setConnectState("idle");
      setAnnouncement(`${logo.name} connected`);
    };
    setConnectState("connecting");
    const result = onConnect?.(logo, index);
    if (result && typeof (result as Promise<unknown>).then === "function") {
      (result as Promise<unknown>).then(done, () => {
        setConnectState("error");
        setAnnouncement(`${logo.name} could not connect`);
      });
    } else {
      timers.current.push(window.setTimeout(done, reduced ? 60 : 900));
    }
  };
  const connectedCount = logos.filter((l) => connectedIds.has(idOf(l))).length;
  const tabbable = visibleIndexes.includes(focusIndex) ? focusIndex : (visibleIndexes[0] ?? 0);

  return (
    <div
      ref={rootRef}
      className={`@container w-full font-sans text-foreground ${className ?? ""}`}
      style={style}
      onPointerEnter={() => setInside(true)}
      onPointerLeave={() => setInside(false)}
      onFocus={() => setInside(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setInside(false);
      }}
    >
      {categories.length ? (
        <CategoryRow categories={categories} category={category} allLabel={allLabel}
          reduced={reduced} layoutId={layoutId} onChoose={chooseCategory} />
      ) : null}
      <div className="mt-10 flex flex-col items-center gap-12 @min-[760px]:flex-row @min-[760px]:justify-center @min-[760px]:gap-10">
        <OrbitStage logos={logos} label={label} center={center} selectedIndex={selectedIndex}
          category={category} connectedIds={connectedIds} tabbable={tabbable} reduced={reduced}
          stageRef={stageRef} chipRefs={chipRefs} lineRef={lineRef} onPick={pick}
          onFocus={setFocusIndex} onKey={onChipKey} />
        <div className="w-full max-w-[352px] shrink-0 @min-[760px]:w-[352px]">
          <AnimatePresence mode="wait" initial={false}>
            {selectedLogo ? (
              <motion.div
                key="card"
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 4 }}
                transition={pickTransition(reduced, motionTokens.spring.gentle)}
              >
                <DetailCard logo={selectedLogo} connected={connectedIds.has(idOf(selectedLogo))}
                  connectState={connectState} direction={direction} reduced={reduced}
                  onConnect={connect} onClose={() => close(true)} onStep={step} />
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={pickTransition(reduced, { duration: motionTokens.duration.standard })}
              >
                <IdlePanel label={label} total={logos.length} connected={connectedCount} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{announcement}</p>
      <p className="sr-only">
        <bdi dir="ltr">{`${connectedCount} of ${logos.length} connected in total`}</bdi>
      </p>
    </div>
  );
}
